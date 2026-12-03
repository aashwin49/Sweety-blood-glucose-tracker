const db = require('../config/db');

const ALLOWED_SLOTS = [
  'Morning(fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parsePositiveInt(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr) {
  if (!DATE_REGEX.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateReadingInput({ reading_date, time_slot, glucose_value }) {
  if (!reading_date || typeof reading_date !== 'string' || !isValidCalendarDate(reading_date)) {
    return { error: 'Please enter a valid date in YYYY-MM-DD format.' };
  }

  if (reading_date > getTodayLocalDate()) {
    return { error: 'Date cannot be in the future.' };
  }

  if (!time_slot || !ALLOWED_SLOTS.includes(time_slot)) {
    return {
      error: `Time slot must be one of: ${ALLOWED_SLOTS.join(', ')}.`,
    };
  }

  if (
    glucose_value === undefined ||
    glucose_value === null ||
    (typeof glucose_value !== 'number' && typeof glucose_value !== 'string') ||
    String(glucose_value).trim() === ''
  ) {
    return { error: 'Please enter a glucose value.' };
  }

  if (typeof glucose_value === 'string' && !/^\d+$/.test(glucose_value.trim())) {
    return { error: 'Value must be a whole number between 40 and 600 mg/dl.' };
  }

  const parsedValue = Number(glucose_value);
  if (!Number.isInteger(parsedValue) || parsedValue < 40 || parsedValue > 600) {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return {
    data: {
      reading_date,
      time_slot,
      glucose_value: parsedValue,
    },
  };
}

function duplicateSlotMessage(slot) {
  const article = slot.startsWith('A') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

async function createReading(req, res, next) {
  const { data, error } = validateReadingInput(req.body || {});
  if (error) {
    return res.status(400).json({ error });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Serialize writes for this user to avoid race conditions on the 4/day limit
    const userLock = await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [
      req.user.userId,
    ]);

    if (userLock.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'User account not found.' });
    }

    const existingResult = await client.query(
      `SELECT id, time_slot
       FROM readings
       WHERE user_id = $1 AND reading_date = $2`,
      [req.user.userId, data.reading_date]
    );

    const dayReadings = existingResult.rows;

    if (dayReadings.length >= 4) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'You can add only 4 readings per day.',
      });
    }

    if (dayReadings.some((row) => row.time_slot === data.time_slot)) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: duplicateSlotMessage(data.time_slot),
      });
    }

    const insertResult = await client.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                 time_slot, glucose_value, created_at, updated_at`,
      [req.user.userId, data.reading_date, data.time_slot, data.glucose_value]
    );

    await client.query('COMMIT');
    return res.status(201).json({
      message: 'Reading added successfully.',
      reading: insertResult.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({
        error: duplicateSlotMessage(data.time_slot),
      });
    }
    if (err.code === '23514') {
      return res.status(400).json({
        error: 'Reading date cannot be in the future or violates valid limits.',
      });
    }
    return next(err);
  } finally {
    client.release();
  }
}

async function getReadings(req, res, next) {
  try {
    const result = await db.query(
      `SELECT id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
              time_slot, glucose_value, created_at, updated_at
       FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC,
         CASE time_slot
           WHEN 'Morning(fasting)' THEN 1
           WHEN 'After breakfast' THEN 2
           WHEN 'After lunch' THEN 3
           WHEN 'After dinner' THEN 4
         END ASC,
         id DESC`,
      [req.user.userId]
    );

    return res.status(200).json({ readings: result.rows });
  } catch (err) {
    return next(err);
  }
}

async function getReadingById(req, res, next) {
  try {
    const readingId = parsePositiveInt(req.params.id);
    if (!readingId) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const result = await db.query(
      `SELECT id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
              time_slot, glucose_value, created_at, updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [readingId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    return res.status(200).json({ reading: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function updateReading(req, res, next) {
  const readingId = parsePositiveInt(req.params.id);
  if (!readingId) {
    return res.status(400).json({ error: 'Invalid reading ID.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [
      req.user.userId,
    ]);

    const currentResult = await client.query(
      `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
              time_slot, glucose_value
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [readingId, req.user.userId]
    );

    if (currentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const current = currentResult.rows[0];
    const body = req.body || {};

    const candidate = {
      reading_date: body.reading_date !== undefined ? body.reading_date : current.reading_date,
      time_slot: body.time_slot !== undefined ? body.time_slot : current.time_slot,
      glucose_value: body.glucose_value !== undefined ? body.glucose_value : current.glucose_value,
    };

    const { data, error } = validateReadingInput(candidate);
    if (error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error });
    }

    const targetReadingsResult = await client.query(
      `SELECT id, time_slot
       FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
      [req.user.userId, data.reading_date, readingId]
    );

    const otherDayReadings = targetReadingsResult.rows;

    if (otherDayReadings.length >= 4) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'You can add only 4 readings per day.',
      });
    }

    if (otherDayReadings.some((row) => row.time_slot === data.time_slot)) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: duplicateSlotMessage(data.time_slot),
      });
    }

    const updateResult = await client.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           glucose_value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                 time_slot, glucose_value, created_at, updated_at`,
      [data.reading_date, data.time_slot, data.glucose_value, readingId, req.user.userId]
    );

    await client.query('COMMIT');
    return res.status(200).json({
      message: 'Reading updated successfully.',
      reading: updateResult.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You already have a reading for this slot and date.' });
    }
    if (err.code === '23514') {
      return res.status(400).json({
        error: 'Reading date cannot be in the future or violates valid limits.',
      });
    }
    return next(err);
  } finally {
    client.release();
  }
}

async function deleteReading(req, res, next) {
  try {
    const readingId = parsePositiveInt(req.params.id);
    if (!readingId) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const result = await db.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [readingId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    return res.status(200).json({ message: 'Reading deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
};