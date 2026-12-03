# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React views in route components and use a shared API client for relative `/api` requests, loading states, empty states, and accessible errors.
- Logic tier decision: Add thin Express route handlers over Mongoose models and focused service or helper logic, validating IDs and references before database writes.
- Data tier decision: Use Mongoose schemas with required fields and validation, and preserve the starter seed data while making seeding idempotent.
- Activity tracking approach: POST activities with existing user and team IDs, compute positive points from minutes, set the occurrence date, and expose create/list endpoints.
- Team management approach: POST teams with a name and mascot plus an optional members array, requiring a name and returning 400 for missing names.
- Leaderboard approach: Aggregate activity points by team, sort descending, and assign a 1-based rank to each team entry.
- Workout suggestions approach: Match the user by email, infer their focus from their fitness goal or recent activity type, and add a reason linked to that evidence.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Baseline: 4 of 5 fail; missing required Mongoose validation for User, Team, Activity, and Workout. The seed and idempotency test passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Baseline: 4 of 4 fail; activity and team routes are incomplete, leaderboard data is empty, and workout suggestion reasons are missing.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Baseline: 15 of 15 fail; routes remain in the pending state and do not implement loading, data, empty, or accessible error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Not yet run; intended to verify TypeScript and route/service compilation after implementation.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Not yet run; intended to verify React/TypeScript compilation and the Vite production bundle after implementation.

Implementation order: data tier and seed fixtures; activity and team API routes; leaderboard and workout suggestions; shared frontend API client and route states; full contract tests and builds.
