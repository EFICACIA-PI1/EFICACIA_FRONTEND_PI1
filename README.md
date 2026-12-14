# EFICACIA — Frontend

Frontend of **EFICACIA**, an organizer for independent event planners. It is a single-page application built with React and Vite. Users create events, plan their tasks, mark them as done or postpone them, and follow the progress of each event.

- **Frontend repository:** https://github.com/EFICACIA-PI1/EFICACIA_FRONTEND_PI1
- **Backend repository:** https://github.com/EFICACIA-PI1/EFICACIA_BACKEND_PI1

## Team

| Name | Role |
|---|---|
| Santiago Gualguán | Scrum Master |
| Norman Sánchez | DevOps |
| Martín Álvarez | DevOps |
| Brandon Lasprilla | Backend developer |
| Andrés Narváez | Frontend developer |
| Luis Santiago Arenas | Documentation |

## Deployment strategy: blue-green

The whole application uses a **blue-green** deployment: the version users have now (blue) keeps serving them while the new version (green) is built and started. Traffic moves to the new version only when it is ready, and the previous version stays available to go back.

On the frontend, which is hosted on **Vercel**:

1. After a merge to `main`, the new version is built as a **separate deployment**. Production keeps serving the current version.
2. The team checks the new deployment (it loads, it talks to the API and shows the new version).
3. Production is then **moved** to the new deployment. Users never see a half-built site.
4. The previous deployment is kept. To roll back, production is moved back to it.

The backend follows the same idea with two Render services (blue and green) behind a router. See the [backend README](https://github.com/EFICACIA-PI1/EFICACIA_BACKEND_PI1#deployment-strategy-blue-green) for its details.

### Why blue-green

| Strategy | Why we chose it or not |
|---|---|
| **Blue-green** ✅ | No downtime: users stay on the current version until the new one is ready. Rollback is fast, because the previous version is still there. |
| Canary | Canary sends a small share of users to the new version and compares results. We do not have enough users to make that comparison meaningful. |
| Rolling | Rolling replaces many servers one by one. We do not run several servers that need to be replaced gradually. |

## CI/CD pipeline

The CI workflow is [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

```mermaid
flowchart LR
    PR[Pull request to main] --> CI[CI: install, build, tests]
    CI -->|fails| X[Merge blocked]
    CI -->|passes| SQ[SonarCloud analysis]
    SQ --> M[Merge to main]
    M --> G[Build new version<br/>as a separate deployment]
    G --> C{Check the<br/>new version}
    C -->|problem| K[Production stays<br/>on current version]
    C -->|ok| P[Move production<br/>to the new version]
```

| Job | What it does | If it fails |
|---|---|---|
| `ci` | `npm ci`, production build (`npm run build`) and tests with coverage (`npm run test:coverage`, Vitest). | The pull request shows a red check and cannot be merged. |
| `sonar` | Runs only after `ci` passes. Sends the code and the coverage report to SonarCloud (organization `eficacia-pi1`). | The analysis shows the problem in the pull request. |

The workflow runs on every push and pull request to `main` and `develop`.

## Features

- **Authentication:** login (`/login`), sign up (`/registro`), password recovery (`/recuperar` and `/reset-password?uid=&token=`) and logout. The token is stored in `localStorage` and sent as `Authorization: Token <token>`. A `401` from the API closes the session.
- **Profile** (`/perfil`): view and edit personal data, and change the password.
- **Today** (`/hoy`): overdue, today's and upcoming tasks, with filters by event and state kept in the URL. Alerts when a day has too many hours.
- **Events** (`/eventos`): list with a progress bar.
- **Create** (`/crear`): new event form.
- **Detail** (`/evento/:id`): create, edit, reschedule, postpone and delete tasks, with the daily hours limit.
- **Progress** (`/progreso`): overall and per-event progress.

## Stack

- React 19
- Vite 8
- React Router 7
- Tailwind CSS
- Vitest and Testing Library

## Project structure

```
src/
  components/   reusable UI (Button, Field, Modal, Icon, Layout…)
  context/      AuthContext (session) and ToastContext (notifications)
  hooks/        usePageTitle, useScrollLock
  pages/        one per route (lazy loaded)
  services/     api.js (fetch + token) and one module per resource
  utils/        dates, tasks, format, forms
```

## Requirements

- Node.js 20.19+ (CI uses Node.js 24)
- npm

## Environment variables

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API, without a trailing slash. | `http://localhost:8000/api` |

Only variables that start with `VITE_` reach the browser. In production, `VITE_API_URL` must point to the backend router URL (the fixed one, not blue or green), so the frontend does not change when the backend switches between blue and green.

## Run locally

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`. The backend must be running and allow this origin through CORS:

```bash
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173 python manage.py runserver
```

If the app says it cannot reach the server while the backend is running, check that `CORS_ALLOWED_ORIGINS` includes the exact origin. Restart `npm run dev` after changing `.env`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests once |
| `npm run test:coverage` | Run the tests with a coverage report |
| `npm run lint` | Run ESLint |
