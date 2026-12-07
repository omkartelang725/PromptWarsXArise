# MarketMate AI

Marketing workspace for local shops, cafés, and home businesses to plan campaigns, write posts, segment customers, and track ROI.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS, Recharts
- Backend: Python, Flask, SQLAlchemy, SQLite
- AI: Google Gemini API (with automatic local fallback)

## Setup

### 1. Environment
Copy `.env.example` to `backend/.env` and optionally add `GEMINI_API_KEY`.

### 2. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Runs at `http://127.0.0.1:5000` and seeds the `Demo Café` account (`demo@marketmate.ai` / `demo123`).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.
