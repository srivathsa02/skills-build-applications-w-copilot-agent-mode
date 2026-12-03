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

- Presentation tier decision:
- Logic tier decision:
- Data tier decision:
- Activity tracking approach:
- Team management approach:
- Leaderboard approach:
- Workout suggestions approach:

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`

## Architecture summary

OctoFit Tracker is a three-tier application with responsibility boundaries:

- **Presentation tier:** React 19, Vite, React Router, Bootstrap, and a shared API client under `octofit-tracker/frontend/src`. It renders the activities, teams, leaderboard, and workout-suggestion capabilities.
- **Logic tier:** Express and TypeScript routes/services under `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier:** Mongoose models and seed data under `octofit-tracker/backend/src/models` and `octofit-tracker/backend/src/scripts/seed.ts` persist to MongoDB on port `27017`.

The browser uses relative `/api` paths, while Vite proxies them to `http://localhost:8000`. Authentication is intentionally out of scope.

## Baseline test status

The baseline contract test run shows the starter implementation is incomplete:

- **Data tier:** 4 of 5 tests fail. Required validation is missing for User, Team, Activity, and Workout fields; the seed and idempotency test passes.
- **API tier:** 4 of 4 tests fail. Activities and teams are not implemented, the leaderboard is empty, and workout suggestions omit required reasons.
- **Presentation tier:** 15 of 15 tests fail. Routes still show the pending implementation state and do not provide loading, data, empty, or accessible error states.
- **Not yet run:** backend build and frontend build baseline commands.

## Implementation plan

1. Complete Mongoose schemas and required-field validation for users, teams, activities, and workouts.
2. Implement idempotent seed relationships for representative users, teams, activities, and workouts.
3. Implement the Express teams and activities routes, including deliberate `4xx` responses for invalid or missing references.
4. Add leaderboard point aggregation and ordered rankings.
5. Add workout-suggestion matching and explanatory reasons.
6. Implement the shared frontend API client and route loading, populated, empty, and error states.
7. Render all four capabilities and then verify the data tests, API tests, frontend tests, and both builds in that order.
