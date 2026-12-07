# PromptWarsXArise
PromptWars X Arise and shine

---

# MarketMate AI — Smart Marketing Assistant for Small Businesses

MarketMate AI helps cafés, retail shops, salons, and home businesses plan, launch, and optimize complete local marketing campaigns in minutes—without hiring an agency.

---

## Project Structure

```
PromptWars/
├── .env.example
├── README.md
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── models.py
│   ├── seed.py
│   ├── requirements.txt
│   ├── routes/
│   │   ├── auth.py
│   │   ├── business.py
│   │   ├── content.py
│   │   ├── campaigns.py
│   │   ├── segments.py
│   │   ├── offers.py
│   │   └── analytics.py
│   └── services/
│       └── ai_service.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── api/client.js
        ├── context/
        ├── components/
        └── pages/
```

---

## Environment Variables (`backend/.env`)

Copy `.env.example` to `backend/.env`:

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (optional; smart local fallbacks activate automatically if missing or unreachable) | `""` |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |
| `FLASK_SECRET_KEY` | Secret key for signed auth tokens | `marketmate-hackathon-secret-2026` |
| `DATABASE_URL` | SQLAlchemy database URI | `sqlite:///marketmate.db` |

---

## Setup & Run Steps

### 1. Backend (Flask + SQLite)
```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
python app.py
```
Backend runs at `http://127.0.0.1:5000`. SQLite (`marketmate.db`) is created and seeded automatically with the **Demo Café** account (`demo@marketmate.ai` / `demo123`) on first startup.

### 2. Frontend (React + Vite + Tailwind + Recharts)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## 3-Minute Hackathon Demo Script

1. **0:00–0:30 — Problem & Dashboard (`Dashboard`)**
   - Open `http://localhost:5173`. Show the pre-seeded **Demo Café** (Indiranagar, Bengaluru) command center with real KPIs (Reach, Clicks, Conversions, Revenue).
   - Point out the pain point: small cafés and home businesses can't afford ₹25,000/month marketing agencies.
2. **0:30–1:00 — Business Profile & AI Content (`Profile` → `Content`)**
   - Quickly show **Profile** with products (`Hazelnut Cold Brew`, `Weekend Brunch Box`) and brand tone.
   - Switch to **Content**, pick *Hazelnut Cold Brew*, *Instagram*, *Warm & Friendly*, click **Generate Content** -> show 3 captions, hashtags, promo text, and hit **Copy** / **Regenerate**.
3. **1:00–1:40 — 7-Day Campaign, Segments & Offers (`Campaigns` → `Customers` → `Offers`)**
   - In **Campaigns**, pick *Weekend Brunch Box* + *Festival / Seasonal* -> click **Suggest Plan** -> show the 7-day channel-by-channel schedule and click **Save Campaign**.
   - Open **Customers** to show the AI segmentation cards + Pie Chart.
   - Open **Offers** to show BOGO, Combo, First-Order, and Loyalty promo codes with expected lift.
4. **1:40–2:30 — Live Analytics & AI Coach (`Analytics`)**
   - Show Line, Bar, and Pie charts + KPI cards.
   - Update a campaign's numbers (e.g., boost Revenue/Clicks) and click **Save Updated Metrics** to show charts recalculating live.
   - Click **Generate Fresh AI Insights** to show the **What Worked / What Didn't** summary and 4 prioritized recommendations.
5. **2:30–3:00 — Business Model & Ask (`Business Model`)**
   - Open **Business Model** for the judges: ₹0 Freemium → ₹499/mo Pro → ₹99 credits → ₹2,499/mo Agency tier, Competitor Comparison Table vs Canva/Buffer/Hootsuite/Agencies, and the 5-phase Roadmap (Regional Languages + WhatsApp Business API).

