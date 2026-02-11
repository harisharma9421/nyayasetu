## NyayaSetu Backend API Specification

Base URL: `/api`

All responses follow:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

Errors follow:

```json
{
  "success": false,
  "message": "Error summary",
  "errors": []
}
```

### Auth

- **POST** `/api/auth/register`
  - Body: `{ name, email, password, location? }`
  - Response: JWT + user.

- **POST** `/api/auth/login`
  - Body: `{ email, password }`
  - Response: JWT + user.

- **POST** `/api/auth/anonymous`
  - Creates an anonymous user and returns a short‑lived JWT.

- **GET** `/api/auth/me`
  - Auth: Bearer token
  - Returns current user profile.

### Civic Issue Navigator

- **POST** `/api/issues/navigate`
  - Auth: optional
  - Body:
    - `description` (string, required)
    - `location?` (city, state, district, pincode)
  - Response `data`:
    - `issueId`
    - `category`
    - `applicableLaw`
    - `responsibleAuthority`
    - `safeActions[]`
    - `fearScore { numeric, label }`
    - `timeline[]`
    - `impactIfIgnored { legal, social, civic }`
    - `evidenceChecklist`.

- **GET** `/api/issues/:id`
  - Fetch full issue with populated law, authority, and evidence checklist references.

- **GET** `/api/issues/:id/timeline`
  - Case timeline simulator.

- **GET** `/api/issues/:id/impact`
  - "What if I do nothing?" impact.

- **GET** `/api/issues/:id/evidence`
  - Dynamic evidence checklist for an issue.

### Laws

- **GET** `/api/laws`
  - Query: `q?`, `jurisdiction?`, `stateCode?`
  - Returns simplified law list.

- **GET** `/api/laws/:id`
  - Query: `mode?` = `simple | legal | both`
  - Toggles between simplified and legal text.

### Authorities

- **POST** `/api/authorities/map`
  - Body: `{ issueCategory, location? }`
  - Returns best‑fit authority + estimated response time.

- **GET** `/api/authorities`
  - Query: `type?`, `state?`, `city?`

- **GET** `/api/authorities/:id`
  - Authority detail.

### Evidence Checklist

Exposed via:

- `GET /api/issues/:id/evidence`
  - Returns one or more evidence checklists for that issue category.

### Civic Awareness Quiz

- **GET** `/api/quizzes/random`
  - Query: `limit?` (max 20)
  - Returns randomized questions (without correct answers).

- **POST** `/api/quizzes/submit`
  - Body:
    - `answers: [{ questionId, selectedIndex }]`
  - Response:
    - `score`, `total`, `percentage`, `detailed[]`.

### Analytics

- **GET** `/api/analytics/overview`
  - Auth: JWT (for now, any authenticated user; recommended to restrict to admin in frontend)
  - Query: `since?` (ISO date)
  - Returns total events and counts per action.

- **GET** `/api/analytics/events`
  - Auth: JWT
  - Query: `limit?`
  - Returns recent activity log entries.

