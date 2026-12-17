# PulseTrack — Personal Fitness Management Web Application

PulseTrack is a full-stack, responsive Personal Fitness Management Web Application built with React, Vite, Tailwind CSS, Recharts, Lucide React, Express.js, Firebase Authentication, and Cloud Firestore.

## Features

- **User Authentication & Isolation**: Registration, Login, Forgot Password, and per-user data isolation using Firebase Authentication & Cloud Firestore (with automatic local-storage offline/sandbox fallback when Firebase environment variables are not yet supplied).
- **Main Dashboard**:
  - Time-aware greeting (`Good Morning / Good Afternoon / Good Evening`), current date, and daily motivational quote.
  - 4 Summary Cards: Steps Taken, Calories Burned, Workout Duration, and Active Workouts with progress bars and customizable daily goals.
  - Weekly Activity Bar Chart (Monday–Sunday) with metric switcher (`Steps`, `Calories`, `Duration`).
  - Recent Activities table showing the latest 5 sessions.
- **Manual Activity Logging**: Add workouts and activities with category, date, start time, duration, calories burned, optional steps, optional distance, and notes, with validation and duplicate-submission protection.
- **Steps Tracker**: Manual daily step entry (`Add` or `Set` mode), circular goal progress indicator, remaining steps calculation, and daily/weekly step history.
- **Workout History**: Filter workouts by category or date, edit records, delete records, and view workout totals.
- **Calories Tracking**: Daily, weekly, and monthly calorie totals summed directly from saved activity records, daily goal progress bar, and weekly calorie chart.
- **Progress & Analytics**: Daily, Weekly, and Monthly interactive Bar Charts, Line Charts, Circular Progress Indicators, and summary cards.
- **Profile & Settings**: Dark/Light theme toggle (Dark default), customizable step/calorie/workout goals, notification preferences, CSV export, and logout.
- **Sample Demo Preview**: Realistic Monday–Sunday sample data clearly labeled and strictly separated from real user records.

## Folder Structure

```text
fitness-tracker/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── charts/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── firestore.rules
├── .env.example
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

Open two terminals (or install sequentially):

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password** sign-in provider.
3. Enable **Cloud Firestore** database.
4. Copy `firestore.rules` into your Firestore Rules tab (or deploy with `firebase deploy --only firestore:rules`).
5. Register a Web App in Firebase Project Settings and copy your config values.
6. Copy `.env.example` to `frontend/.env` and fill in your Firebase keys:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> **Note:** If Firebase environment variables are left blank or placeholder values, the app runs smoothly in **Local Storage Mode** so you can register, log in, and test all features immediately offline.

### 3. Run Locally

Start the Express backend:
```bash
cd backend
npm run dev
```

Start the React + Vite frontend:
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Deploy to GitHub Pages

This repository includes `.github/workflows/deploy.yml` configured for GitHub Pages (`HashRouter` + dynamic repository base path):

1. Open your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. (Optional) Add your `VITE_FIREBASE_*` keys under **Settings → Secrets and variables → Actions** if you want Firebase Cloud Sync on the live Pages site; otherwise it runs in Local Storage Mode automatically.
4. Push to `main` — the workflow builds `frontend/dist` and deploys to `https://<username>.github.io/<repo-name>/` (e.g. `https://silambammonish2007-creator.github.io/CodeAlpha_fittrack/`).
