# CodePulse — Personal DSA Practice Platform

A clean, self-contained DSA practice tracker with authentication, coding problem logging, difficulty/topic/status filters, topic roadmap progress tracking, daily streaks, analytics dashboard, and revision notes.

## Project Structure

```
codepulse/
├── backend/
│   ├── server.js               # Express app entrypoint
│   ├── .env.example            # Environment configuration template
│   └── src/
│       ├── config.js           # Constants & defaults
│       ├── middleware/auth.js  # JWT auth middleware
│       ├── models/index.js     # Mongoose schemas
│       ├── routes/             # auth, dashboard, problems, topics, goals, notes
│       └── services/
│           ├── store.js        # MongoDB store with automatic local JSON fallback
│           └── streakService.js
└── frontend/
    ├── index.html
    ├── vite.config.js          # Vite + React plugin + /api proxy
    └── src/
        ├── App.jsx
        ├── components/         # AuthPage, Sidebar, StatCard
        ├── lib/                # api.js, constants.js
        └── pages/              # Dashboard, ProblemsPage, TopicsPage, GoalsNotesPage
```

## Running Locally

### Quick Start (Single Command)
From the root `d:\codepulse` folder (make sure no other process is already using ports `5000` or `5173`):
```bash
npm run dev
```
This starts both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`).

### Or Run Separately
#### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
The backend runs on `http://localhost:5000`.
- By default (`USE_LOCAL_DB=true` in `backend/.env`), it uses instant local JSON persistence at `backend/data/db.json`.
- To use MongoDB Atlas instead, whitelist your IP in Atlas, set `USE_LOCAL_DB=false` in `backend/.env`, and restart the backend.

#### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:5000`.
