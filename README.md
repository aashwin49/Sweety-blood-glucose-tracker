# Sweety — Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application that helps users log daily blood glucose readings across standard meal-time slots, review their reading history, and analyze glycemic trends through daily, month-to-date, and previous-month summary reports.

---

## Features

- **User Authentication:** Registration, login, current-user session verification, access/refresh token rotation, and logout using JWTs.
- **Password Hashing:** Passwords are salted and hashed with `bcrypt` before storage and are never returned in API responses.
- **Glucose Reading CRUD:** Create, view, edit, and delete personal blood glucose readings with strict per-user data isolation.
- **Input Validation:**
  - Valid calendar dates in `YYYY-MM-DD` format (no future dates).
  - Restricted time slots: `Morning(fasting)`, `After breakfast`, `After lunch`, and `After dinner`.
  - Whole-number glucose values between `40` and `600` mg/dl (no decimals or out-of-range values).
  - Maximum of 4 readings per user per day.
  - One reading per time slot per day (duplicate slots are rejected with HTTP `409`).
- **Daily Report:** Displays highest, lowest, average (rounded to 1 decimal place), total readings, and the slot-by-slot reading list for a selected date.
- **Month-to-Date Report:** Aggregates readings from the 1st of the selected date's month through the selected date.
- **Previous-Month Report:** Aggregates readings across the full previous calendar month, including January-to-December year transitions and leap years.
- **Monthly Trend Chart:** Interactive line chart (powered by Recharts) visualizing glucose readings across a selected month.

---

## Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts
- **Backend:** Node.js, Express 5
- **Database:** PostgreSQL (`pg` driver with parameterized SQL queries)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`

---

## Project Structure

```text
Sweety/
├── backend/
│   ├── config/
│   │   ├── db.js                  # PostgreSQL connection pool
│   │   ├── env.js                 # Startup environment variable validation
│   │   └── schema.sql             # Database table & constraint definitions
│   ├── controllers/
│   │   ├── authController.js      # Register, login, refresh, logout, getMe
│   │   ├── readingController.js   # Reading CRUD & validation rules
│   │   └── reportController.js    # Daily, month-to-date, and previous-month reports
│   ├── middleware/
│   │   └── authMiddleware.js      # Bearer JWT verification
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── readingRoutes.js
│   │   └── reportRoutes.js
│   ├── scripts/
│   │   └── seed.js                # Idempotent demo user & sample readings seeder
│   ├── .env.example               # Backend environment variable template
│   ├── app.js                     # Express app, routes, 404 & error handlers
│   ├── package.json
│   └── server.js                  # Entry point & env check
├── frontend/
│   ├── src/
│   │   ├── api/                   # Axios client with token refresh interceptor & API modules
│   │   ├── components/            # Navbar, ProtectedRoute, ReadingForm, ReadingHistoryTable,
│   │   │                          # ReportsSection (ReportsSelection.jsx), MonthlyTrendChart
│   │   ├── context/               # AuthContext & AuthProvider
│   │   ├── pages/                 # LoginPage, RegisterPage, DashboardPage
│   │   ├── utils/                 # Date formatting and time-slot helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example               # Optional frontend API base URL template
│   ├── package.json
│   └── vite.config.js             # Proxies /api to http://localhost:5001 in dev
├── docs/
│   └── screenshots/               # Application UI screenshots
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v20+ recommended)
- **npm**
- **PostgreSQL** (running locally or accessible via network)

---

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/aashwin49/Sweety-blood-glucose-tracker.git
   cd Sweety-blood-glucose-tracker
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Create the PostgreSQL database and apply the schema** (see [Database Setup](#database-setup) below).

5. **Configure environment variables:**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` with your PostgreSQL credentials and strong random secrets for `JWT_SECRET` and `JWT_REFRESH_SECRET`.
   The backend validates required environment variables (`DB_HOST`, `DB_USER`, `DB_NAME`, `JWT_SECRET`, `JWT_REFRESH_SECRET`) at startup and exits with a clear error if any are missing.

   *(Optional)* In local development, Vite proxies `/api` requests to `http://localhost:5001`. If you deploy or serve the frontend separately from the backend, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

6. **Run the backend** (from `backend/`):
   ```bash
   npm run dev
   ```

7. **Run the frontend** (from `frontend/` in a second terminal):
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Database Setup

Create a PostgreSQL database (for example, `sweety`) and initialize the tables using [backend/config/schema.sql](backend/config/schema.sql):

```bash
createdb sweety
psql -d sweety -f backend/config/schema.sql
```

This creates three tables:
- `users`: User accounts with unique email and bcrypt `password_hash`.
- `readings`: Glucose entries linked to `users(id)` with `ON DELETE CASCADE`, `CHECK (reading_date <= CURRENT_DATE)`, `CHECK (time_slot IN (...))`, `CHECK (glucose_value BETWEEN 40 AND 600)`, and `UNIQUE (user_id, reading_date, time_slot)`.
- `refresh_tokens`: Hashed (`SHA-256`) refresh tokens with expiration timestamps.

---

## Running the Application

- **Backend development server** (from `backend/`):
  ```bash
  npm run dev
  ```
  (Or `npm start` for production mode without nodemon.)

- **Frontend development server** (from `frontend/`):
  ```bash
  npm run dev
  ```

- **Seed script** (from `backend/`):
  ```bash
  npm run seed
  ```
  Creates/updates the demo account and idempotently inserts sample readings across today, earlier in the current month, and the previous month without creating duplicates on repeated runs.

- **Frontend lint & production build** (from `frontend/`):
  ```bash
  npm run lint
  npm run build
  ```

> **Testing Note:** All authentication, validation, cross-user isolation, and report calculations were verified via functional API checks against a separate `sweety_test` database and end-to-end browser testing.

---

## API Endpoints

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <accessToken>`.

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return access + refresh tokens |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token and issue a new token pair |
| `POST` | `/api/auth/logout` | Public | Revoke the provided `refreshToken` |
| `GET` | `/api/auth/me` | Protected | Return the authenticated user's profile |

### Readings
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/readings` | Protected | Create a reading (`reading_date`, `time_slot`, `glucose_value`) |
| `GET` | `/api/readings` | Protected | List all readings belonging to the authenticated user |
| `GET` | `/api/readings/:id` | Protected | Fetch a single reading owned by the authenticated user |
| `PUT` | `/api/readings/:id` | Protected | Update a reading owned by the authenticated user |
| `DELETE` | `/api/readings/:id` | Protected | Delete a reading owned by the authenticated user |

### Reports
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports/daily?date=YYYY-MM-DD` | Protected | Daily summary stats and slot-ordered readings |
| `GET` | `/api/reports/month-to-date?date=YYYY-MM-DD` | Protected | Summary stats from the 1st of the month through `date` |
| `GET` | `/api/reports/monthly?date=YYYY-MM-DD` | Protected | Summary stats for the full calendar month preceding `date` |

---

## Demo Credentials

Run `npm run seed` inside `backend/` to create the demo account and sample data:

- **Name:** `Demo User`
- **Email:** `demo@sweety.com`
- **Password:** `SweetyDemo123!`

---

## Demo Video

- [Watch the Sweety Promo Video (MP4, 20s)](docs/demo/sweety-promo.mp4)

---

## Screenshots

### Login Page
![Login Page](docs/screenshots/login-page.png)

### Dashboard & Reading History
![Dashboard and Reading History](docs/screenshots/dashboard-readings.png)

### Daily Report
![Daily Report](docs/screenshots/daily-report.png)

### Month-to-Date Report
![Month-to-Date Report](docs/screenshots/month-to-date-report.png)

### Previous-Month Report & Monthly Trend Chart
![Previous-Month Report and Monthly Trend Chart](docs/screenshots/monthly-reports-and-chart.png)

---


## Notes

### Assumptions
- **Local Calendar Dates:** Reading dates (`YYYY-MM-DD`) and "today" future-date checks assume the user, Node server, and PostgreSQL `CURRENT_DATE` operate in the same local calendar day.
- **Whole-Number Readings:** Per specification, glucose values are validated as integers (`40–600` mg/dl) rather than decimals or mmol/L units.


### What I Would Improve With More Time
- Pagination on `GET /api/readings` (`?page=1&limit=20`).
- Docker: a `docker-compose.yml` that starts PostgreSQL (and the app).
- Frontend tests with React Testing Library for the reading form.
- Caching report results in Redis, cleared when a reading changes.
- Background job with BullMQ, e.g. a daily reminder log for users with fewer than 4 readings.
- Doctor role: a doctor account that can view reports of patients assigned to them.
