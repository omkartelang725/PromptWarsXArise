<div align="center">

# MarketMate AI

**An AI-powered marketing desk for small shops, cafés, and home businesses — powered by Google Gemini with automatic local fallback.**

[![CI](https://github.com/omkartelang725/PromptWarsXArise/actions/workflows/ci.yml/badge.svg)](https://github.com/omkartelang725/PromptWarsXArise/actions/workflows/ci.yml)
![Backend Coverage](https://img.shields.io/badge/backend%20coverage-93%25-14532D)
![Tests](https://img.shields.io/badge/tests-passing-14532D)
![Security](https://img.shields.io/badge/security-hardened-14532D)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20Flask%20%2B%20Gemini-D97706)

**[Live Demo](https://promptwarsxarise.vercel.app)** · **[Business Model](https://promptwarsxarise.vercel.app/about)** · **[Security Policy](./SECURITY.md)**

> **Demo Credentials:** `demo@marketmate.ai` / `demo123` (or click **Try Demo** on the landing page)

</div>

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Requirements-to-Implementation Mapping](#requirements-to-implementation-mapping)
- [How to Test in 2 Minutes](#how-to-test-in-2-minutes)
- [Architecture](#architecture)
- [Business Model](#business-model)
- [Tech Stack & Project Structure](#tech-stack--project-structure)
- [API Reference](#api-reference)
- [Local Setup](#local-setup)
- [Testing & Quality Checks](#testing--quality-checks)

---

## Problem Statement

Local cafés, retail stores, salons, and home businesses rely on neighborhood footfall and WhatsApp/Instagram orders, yet:
- **Agencies are too expensive:** Retainers cost ₹15,000–₹40,000/month, out of reach for single-outlet shops.
- **Generic tools don't guide decisions:** Design or scheduling apps still leave owners guessing *what to post*, *which customer groups to target*, *which discounts protect margins*, and *how to improve campaigns from real results*.

**MarketMate AI** gives any small business owner a complete 7-step marketing workspace in under five minutes.

---

## Requirements-to-Implementation Mapping

| # | Core Requirement | Feature Name | Route / Page | Implementing Files |
|---|---|---|---|---|
| 1 | Create a business profile & product/service input | **Business Profile** & **Product / Service Input** | `/profile` (`ProfilePage.jsx`) | `frontend/src/pages/ProfilePage.jsx`, `backend/routes/business.py` |
| 2 | Generate social media captions & promotional content | **AI Content Generator** | `/content` (`ContentPage.jsx`) | `frontend/src/pages/ContentPage.jsx`, `backend/routes/content.py`, `backend/services/ai_service.py` |
| 3 | Suggest marketing campaigns based on product & audience | **Campaign Planner** | `/campaigns` (`CampaignsPage.jsx`) | `frontend/src/pages/CampaignsPage.jsx`, `backend/routes/campaigns.py`, `backend/services/ai_service.py` |
| 4 | Identify potential customer groups | **Customer Segmentation** | `/customers` (`CustomersPage.jsx`) | `frontend/src/pages/CustomersPage.jsx`, `frontend/src/components/SegmentChart.jsx`, `backend/routes/segments.py` |
| 5 | Recommend promotional offers & discounts | **Offers & Discounts** | `/offers` (`OffersPage.jsx`) | `frontend/src/pages/OffersPage.jsx`, `backend/routes/offers.py`, `backend/services/ai_service.py` |
| 6 | Display basic marketing performance analytics | **Analytics Dashboard** | `/analytics` (`AnalyticsPage.jsx`) | `frontend/src/pages/AnalyticsPage.jsx`, `frontend/src/components/AnalyticsCharts.jsx`, `backend/routes/analytics.py` |
| 7 | Suggest improvements based on campaign results | **Suggested Improvements** | `/analytics` (`AnalyticsPage.jsx`) | `frontend/src/pages/AnalyticsPage.jsx`, `backend/routes/analytics.py` (`/api/analytics/insights`) |

---

## How to Test in 2 Minutes

1. Open **[https://promptwarsxarise.vercel.app](https://promptwarsxarise.vercel.app)** (or `http://localhost:5173` locally).
2. Click **Try Demo** on the landing page to auto-login as **Demo Café** (`demo@marketmate.ai` / `demo123`).
3. Step through all 7 features from the sidebar:
   - **Business Profile:** Update shop details and add/edit/delete items under **Product / Service Input**.
   - **AI Content Generator:** Select a product, channel (`WhatsApp`, `Instagram`, `Facebook`), and tone to generate 3 captions, 8 hashtags, and a promo CTA.
   - **Campaign Planner:** Choose a product, audience, and campaign type (`launch`, `festival`, `loyalty`, `clearance`) to generate and save a 7-day plan.
   - **Customer Segmentation:** Inspect buyer groups, peak hours, and best channels; click **Refresh Segments** to regenerate.
   - **Offers & Discounts:** Review BOGO, Combo, First-Order, and Loyalty deals; copy promo codes or toggle Active/Paused.
   - **Analytics Dashboard:** View Reach, Clicks, CTR, Conversions, Revenue, and interactive charts; update campaign metrics live.
   - **Suggested Improvements:** Scroll to **Suggested Improvements** on the Analytics page and click **Refresh AI Insights** for prioritized recommendations.
4. Visit **`/about`** (**Business Model**) for target customers, INR pricing, competitor comparison, and the expansion plan.

---

## Architecture

```mermaid
flowchart LR
    U[Small Business Owner] -->|React + Vite + Tailwind + Lazy Recharts| FE[Frontend SPA]
    FE -->|REST JSON + Bearer JWT| API[Flask API + Pydantic + Flask-Limiter]
    API -->|SQLAlchemy ORM| DB[(SQLite /tmp on Vercel or Local)]
    API -->|Sanitized Prompt + TTL Cache| GEM[Google Gemini API]
    GEM -.->|Timeout / Missing Key Fallback| FB[Smart Local Fallback Engine]
```

**Reliability & Security Highlights:**
- **Serverless-ready SQLite:** Uses `/tmp/marketmate.db` on Vercel (`VERCEL` env) with automatic demo re-seeding on cold starts and `GET /api/health` DB readiness checks.
- **Hardened API:** `bcrypt` password hashing, `PyJWT` HS256 tokens with expiry, Pydantic v2 schema validation, `Flask-Limiter` rate limits, strict CORS allowlist, security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`), and prompt-injection + HTML-stripping guards.
- **Fast Loading:** Route-level `React.lazy` splitting, lazy-loaded Recharts chart components, `Flask-Compress` (gzip/brotli), DB indexes, and SHA-256 TTL caching for Gemini responses.

---

## Business Model

- **Target Customers:** Cafés & neighborhood bakeries, local retail & boutiques, home chefs & cloud kitchens, and salons/clinics/fitness studios.
- **Revenue Model (INR):**
  - **Freemium (`₹0/month`):** 1 shop profile, 5 menu items, 5 AI post drafts/month, 1 active 7-day campaign.
  - **Pro Shop Plan (`₹499/month`):** Unlimited IG/FB/WhatsApp drafts, unlimited 7-day campaigns, customer segmentation, offers & discounts, live analytics, and AI improvement suggestions.
  - **Campaign Credits (`₹99/pack`):** Pay-as-you-go festival bursts for Diwali and seasonal sales.
  - **Agency Add-On (`₹2,499/month`):** Manage up to 15 local outlets with bulk templates and exports.
- **Benefits to Small Businesses:** Replaces ₹15,000–₹40,000/month agencies, builds a 7-day campaign in under 5 minutes, uses plain language with copyable promo codes, and stays functional via local fallback even if external AI calls fail.

### Competitor Comparison

| Option | Price | AI Features | Ease for Non-Technical Owners | Local-Business Fit |
|---|---|---|---|---|
| **MarketMate AI** | ₹0 – ₹499/mo | Captions + 7-day plans + segments + offers + ROI tips | 5-minute guided desk | Built for Indian shops & WhatsApp |
| **Canva** | ₹500+/mo | Design templates & text snippets | Design-heavy editor | Global design focus |
| **Buffer** | ₹500+/channel/mo | Basic post rewriter | Scheduler-focused | No local offers or segmentation |
| **Hootsuite** | ₹8,000+/mo | Social listening tools | Enterprise dashboard | Priced for large teams |
| **Hiring an Agency** | ₹15,000–₹40,000/mo | Manual turnaround | Slow weekly calls | Too costly for single outlets |

- **Expansion Plan:** Additional shop categories (kirana stores, pharmacies, coaching centers), regional language generation (Hindi, Marathi, Tamil, Kannada, Telugu, Bengali), WhatsApp Business API broadcast integration, Meta/Google local ad sync, and multi-store accounts.

---

## Tech Stack & Project Structure

- **Frontend:** React 18, Vite 5, Tailwind CSS, Recharts (lazy-loaded), Lucide Icons
- **Backend:** Python, Flask 3, SQLAlchemy, Pydantic v2, bcrypt, PyJWT, Flask-Limiter, Flask-Compress
- **AI:** Google Gemini API (`gemini-2.5-flash`) with TTL caching, retries, and deterministic local fallback

```text
PromptWarsXArise/
├── backend/
│   ├── routes/         # auth, business, content, campaigns, segments, offers, analytics
│   ├── schemas/        # Pydantic v2 request validation schemas
│   ├── services/       # Gemini API client, TTL cache, injection guards, local fallback
│   ├── tests/          # pytest integration & security test suite (91% coverage)
│   ├── app.py          # Flask app factory, CORS, security headers, health check
│   ├── config.py       # Environment-based configuration
│   ├── extensions.py   # SQLAlchemy, Flask-Limiter, Flask-Compress
│   ├── models.py       # Indexed SQLAlchemy models
│   └── seed.py         # Demo Café seed data
├── frontend/
│   ├── src/
│   │   ├── api/        # Centralized fetch client with JWT injection
│   │   ├── components/ # Layout, Sidebar, AuthModal, lazy Recharts wrappers, ErrorState
│   │   ├── context/    # AuthContext, ToastContext
│   │   ├── hooks/      # useDebounce
│   │   ├── pages/      # LandingPage, Dashboard, Profile, Content, Campaigns, Customers, Offers, Analytics, BusinessModel
│   │   ├── test/       # Vitest + React Testing Library suite
│   │   └── utils/      # Shared constants & navigation config
│   └── index.html      # SEO, Open Graph tags, and <noscript> fallback
├── .github/workflows/ci.yml
├── SECURITY.md
└── vercel.json
```

---

## API Reference

| Method & Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/health` | Public | API & database readiness check |
| `POST /api/auth/register`, `/login`, `/demo` | Public | Account registration, login, and Demo Café auto-login |
| `GET /api/auth/me` | JWT | Current user & business profile |
| `GET / PUT /api/business/profile` | JWT | Read/update Business Profile |
| `POST / PUT / DELETE /api/business/products` | JWT | Manage Product / Service Input catalog |
| `GET / POST /api/content` & `/generate` | JWT | List history & generate social captions |
| `GET / POST / PATCH / DELETE /api/campaigns` | JWT | Suggest, save, update, and delete 7-day campaigns |
| `GET / POST /api/segments` & `/generate` | JWT | Identify & list customer segments |
| `GET / POST / PATCH /api/offers` & `/generate` | JWT | Recommend & toggle promotional offers |
| `GET / PUT /api/analytics` & `/insights` | JWT | Track campaign metrics & generate Suggested Improvements |

---

## Local Setup

### 1. Environment
Copy `.env.example` to `backend/.env` and optionally set `GEMINI_API_KEY` and `FLASK_SECRET_KEY`.

### 2. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows (or: source venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
python app.py
```
Runs at `http://127.0.0.1:5000` and auto-seeds Demo Café (`demo@marketmate.ai` / `demo123`).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.

---

## Testing & Quality Checks

### Backend (`pytest` + `ruff` + `black`)
```bash
cd backend
pytest -v --cov=. --cov-report=term-missing
ruff check .
black --check .
```

### Frontend (`Vitest` + `ESLint` + `Vite Build`)
```bash
cd frontend
npm test
npm run lint
npm run build
```

See [SECURITY.md](./SECURITY.md) for full details on authentication, validation, rate limiting, and AI safety controls.
