## NyayaSetu Backend

Production‑grade Node.js + Express + MongoDB backend for the NyayaSetu civic‑tech web application.

### Tech Stack

- **Runtime**: Node.js (ES modules)
- **Framework**: Express.js
- **Database**: MongoDB via Mongoose
- **Auth**: JWT (registered + anonymous users)
- **Validation**: Joi
- **Security**: Helmet, CORS, rate‑limiting, mongo‑sanitize, xss‑clean, hpp

### Project Structure

Key folders:

- `src/app.js` – Express app configuration, middleware, routes
- `src/server.js` – Startup + DB connection
- `src/config` – `env`, `db`, `seed` scripts
- `src/models` – Mongoose models (User, CivicIssue, Law, Authority, EvidenceChecklist, QuizQuestion, ActivityLog)
- `src/services` – Core domain services (civic decision engine, fear score, authority mapping, timeline simulator)
- `src/controllers` – Request handlers
- `src/routes` – Route definitions and validation
- `src/middlewares` – Auth, validation, error handling
- `src/utils` – API response and error helpers
- `src/docs/api-spec.md` – High‑level API specification

### Setup

1. **Install dependencies**

```bash
cd backend
npm install
```

2. **Configure environment**

Copy `.env.example` to `.env` and adjust values:

```bash
cp .env.example .env
```

Important keys:

- `MONGODB_URI` – MongoDB connection string
- `JWT_SECRET` – strong secret string for signing JWTs
- `CORS_ORIGIN` – URL of `nyayasetu-frontend`

3. **Seed sample data**

```bash
npm run seed
```

This inserts sample laws, authorities, evidence checklists, and quiz questions for local development and Postman testing.

4. **Run the server**

```bash
npm run dev
```

Server starts on `http://localhost:4000` by default. Health check at `GET /health`.

### API Overview

All API endpoints are under the `/api` prefix and use a consistent response shape:

- **Success**

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

- **Error**

```json
{
  "success": false,
  "message": "Error summary",
  "errors": []
}
```

Main capability areas:

- **Auth** – register, login, anonymous session, `GET /api/auth/me`
- **Civic Issue Navigator** – `POST /api/issues/navigate` returns:
  - Issue category
  - Applicable law
  - Responsible authority
  - Safe action guidance
  - Fear score
  - Case timeline
  - "What if I do nothing?" impact
  - Evidence checklist
- **Laws** – list + toggle simple vs legal language
- **Authorities** – issue → authority mapping + response time estimation
- **Evidence Checklist** – dynamic checklist per issue
- **Quiz** – random civic awareness questions + scoring
- **Analytics** – basic activity log analytics (designed to be extended)

See `src/docs/api-spec.md` for detailed endpoint descriptions.

### Integration Notes (Frontend)

- Configure the frontend to target the backend base URL (e.g. `http://localhost:4000/api`).
- Use **JWT** in the `Authorization: Bearer <token>` header for protected endpoints.
- Anonymous usage:
  - Call `POST /api/auth/anonymous` to obtain a lightweight JWT when the user wants guidance without full registration.
- All CORS settings are controlled via `CORS_ORIGIN` in `.env`.

### Extensibility / Future AI & Smart City Integrations

- The **civic decision**, **fear score**, **authority mapping**, and **timeline simulator** are implemented as isolated services in `src/services`.
- They are intentionally rule‑based and deterministic today, but you can swap their internal logic with:
  - LLM calls
  - External Smart City registries / authority directories
  - ML classifiers for issue categorization
- Controllers rely only on the service interfaces, not on implementation details.

### Security & Production Considerations

- Do **not** commit your real `.env` to version control.
- Use a strong `JWT_SECRET` and consider shorter expiry for anonymous sessions in production.
- Run MongoDB with authentication and proper backups.
- Behind a reverse proxy (NGINX, API gateway), keep `app.set("trust proxy", 1);` enabled for correct IP / rate‑limit behaviour.

