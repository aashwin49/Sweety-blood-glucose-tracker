const db = require('../config/db');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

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

function getValidatedDate(req, res) {
  const { date } = req.query;
  if (!date || typeof date !== 'string' || !isValidCalendarDate(date)) {
    res.status(400).json({
      error: 'Please provide a valid date query parameter in YYYY-MM-DD format.',
    });
    return null;
  }
  return date;
}

function getMonthToDateRange(dateStr) {
  const [year, month] = dateStr.split('-');
  return {
    startDate: `${year}-${month}-01`,
    endDate: dateStr,
  };
}

function getPreviousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 2, 1));
  const end = new Date(Date.UTC(year, month - 1, 0));

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

async function fetchSummaryStats(userId, startDate, endDate) {
  const result = await db.query(
    `SELECT
       COUNT(*)::int AS total_readings,
       MAX(glucose_value) AS highest,
       MIN(glucose_value) AS lowest,
       ROUND(AVG(glucose_value), 1) AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3`,
    [userId, startDate, endDate]
  );

  const row = result.rows[0];
  return {
    totalReadings: row.total_readings,
    highest: row.highest !== null ? Number(row.highest) : null,
    lowest: row.lowest !== null ? Number(row.lowest) : null,
    average: row.average !== null ? Number(row.average) : null,
  };
}

async function getDailyReport(req, res, next) {
  const date = getValidatedDate(req, res);
  if (!date) return;

  try {
    const [summary, readingsResult] = await Promise.all([
      fetchSummaryStats(req.user.userId, date, date),
      db.query(
        `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot, glucose_value
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY
           CASE time_slot
             WHEN 'Morning(fasting)' THEN 1
             WHEN 'After breakfast' THEN 2
             WHEN 'After lunch' THEN 3
             WHEN 'After dinner' THEN 4
           END ASC,
           id ASC`,
        [req.user.userId, date]
      ),
    ]);

    return res.status(200).json({
      date,
      range: { startDate: date, endDate: date },
      summary,
      readings: readingsResult.rows,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMonthToDateReport(req, res, next) {
  const date = getValidatedDate(req, res);
  if (!date) return;

  try {
    const range = getMonthToDateRange(date);
    const summary = await fetchSummaryStats(
      req.user.userId,
      range.startDate,
      range.endDate
    );

    return res.status(200).json({
      date,
      range,
      summary,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMonthlyReport(req, res, next) {
  const date = getValidatedDate(req, res);
  if (!date) return;

  try {
    const range = getPreviousMonthRange(date);
    const summary = await fetchSummaryStats(
      req.user.userId,
      range.startDate,
      range.endDate
    );

    return res.status(200).json({
      date,
      range,
      summary,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
};