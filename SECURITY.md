# Security Policy — MarketMate AI

## Implemented Security Controls

1. **Password Hashing (`backend/routes/auth_utils.py`)**
   - Passwords are hashed using `bcrypt` (cost factor 12) and never stored or logged in plaintext.

2. **Authentication & Authorization (`backend/routes/auth_utils.py`)**
   - Stateless `HS256` JSON Web Tokens (`PyJWT`) with `sub`, `iat`, and `exp` claims (7-day default expiry, configurable via `JWT_EXPIRY_SECONDS`).
   - All non-public API endpoints require `@require_auth` and scope every database query by `business_id = g.current_business.id` to prevent Insecure Direct Object Reference (IDOR) / cross-tenant access.

3. **Input Validation & Parameterized Queries (`backend/schemas/__init__.py`, `backend/models.py`)**
   - All JSON request bodies are validated server-side with Pydantic v2 schemas (strict types, length limits, numeric bounds, allowed enums, and control-character stripping).
   - Database queries use SQLAlchemy ORM parameterized queries exclusively (no raw SQL string interpolation).

4. **Rate Limiting (`backend/extensions.py`, `backend/routes/*.py`)**
   - `Flask-Limiter` enforces per-IP rate limits globally (`200/min`) and stricter limits on authentication (`/api/auth/register` `15/min`, `/api/auth/login` `20/min`, `/api/auth/demo` `30/min`) and AI generation endpoints (`20–30/min`).

5. **CORS & Security Headers (`backend/app.py`, `backend/config.py`)**
   - Strict CORS allowlist via `CORS_ORIGINS` (wildcard `*` is explicitly rejected).
   - Security headers attached to every response: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security` over HTTPS.

6. **AI Safety & Prompt Injection Guards (`backend/services/ai_service.py`)**
   - Gemini API key is loaded strictly from server environment variables (`GEMINI_API_KEY`) and never exposed to the frontend.
   - User-supplied inputs are sanitized, stripped of common prompt-injection phrases, length-capped, and wrapped in `<business_data>` delimiters.
   - AI outputs are treated as untrusted: HTML/script tags are stripped server-side, and React escapes all rendered text without `dangerouslySetInnerHTML`.

7. **Error Handling & Dependency Audits**
   - Centralized Flask error handlers return generic JSON error messages to clients while logging full details server-side.
   - Dependencies are audited with `pip-audit` and `npm audit`.
