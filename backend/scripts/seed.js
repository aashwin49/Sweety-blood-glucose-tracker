const path = require('path');
const bcrypt = require('bcrypt');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { validateEnv } = require('../config/env');
const db = require('../config/db');

const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@sweety.com',
  password: process.env.DEMO_USER_PASSWORD || 'SweetyDemo123!',
};

const SALT_ROUNDS = 10;

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildSampleReadings() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const todayDay = now.getDate();

  const readings = [];

  // Previous month readings across multiple dates and slots
  const prevMonthTemplates = [
    { day: 4, time_slot: 'Morning(fasting)', glucose_value: 94 },
    { day: 4, time_slot: 'After breakfast', glucose_value: 136 },
    { day: 4, time_slot: 'After dinner', glucose_value: 128 },
    { day: 10, time_slot: 'Morning(fasting)', glucose_value: 99 },
    { day: 10, time_slot: 'After lunch', glucose_value: 145 },
    { day: 16, time_slot: 'Morning(fasting)', glucose_value: 91 },
    { day: 16, time_slot: 'After breakfast', glucose_value: 132 },
    { day: 16, time_slot: 'After lunch', glucose_value: 141 },
    { day: 16, time_slot: 'After dinner', glucose_value: 126 },
    { day: 22, time_slot: 'Morning(fasting)', glucose_value: 102 },
    { day: 22, time_slot: 'After dinner', glucose_value: 134 },
    { day: 27, time_slot: 'Morning(fasting)', glucose_value: 95 },
    { day: 27, time_slot: 'After lunch', glucose_value: 139 },
  ];

  for (const item of prevMonthTemplates) {
    const date = new Date(year, month - 1, item.day);
    readings.push({
      reading_date: formatLocalDate(date),
      time_slot: item.time_slot,
      glucose_value: item.glucose_value,
    });
  }

  // Earlier in the current month (only past dates within this month)
  if (todayDay >= 2) {
    const day1 = formatLocalDate(new Date(year, month, 1));
    readings.push(
      { reading_date: day1, time_slot: 'Morning(fasting)', glucose_value: 92 },
      { reading_date: day1, time_slot: 'After breakfast', glucose_value: 131 },
      { reading_date: day1, time_slot: 'After dinner', glucose_value: 122 }
    );
  }

  if (todayDay >= 3) {
    const day2 = formatLocalDate(new Date(year, month, 2));
    readings.push(
      { reading_date: day2, time_slot: 'Morning(fasting)', glucose_value: 97 },
      { reading_date: day2, time_slot: 'After lunch', glucose_value: 138 }
    );
  }

  // Today's readings (3 of 4 slots populated, leaving "After dinner" free for live entry)
  const today = formatLocalDate(now);
  readings.push(
    { reading_date: today, time_slot: 'Morning(fasting)', glucose_value: 96 },
    { reading_date: today, time_slot: 'After breakfast', glucose_value: 135 },
    { reading_date: today, time_slot: 'After lunch', glucose_value: 124 }
  );

  return readings;
}

async function seed() {
  validateEnv();

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const passwordHash = await bcrypt.hash(DEMO_USER.password, SALT_ROUNDS);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
       RETURNING id, name, email`,
      [DEMO_USER.name, DEMO_USER.email, passwordHash]
    );

    const user = userResult.rows[0];
    const sampleReadings = buildSampleReadings();
    let insertedCount = 0;

    for (const reading of sampleReadings) {
      const insertResult = await client.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot) DO NOTHING
         RETURNING id`,
        [user.id, reading.reading_date, reading.time_slot, reading.glucose_value]
      );
      if (insertResult.rows.length > 0) {
        insertedCount += 1;
      }
    }

    await client.query('COMMIT');

    console.log(`Demo user ready: ${user.name} (${user.email})`);
    console.log(
      `Seeded ${insertedCount} new readings (${sampleReadings.length - insertedCount} already existed).`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await db.pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
