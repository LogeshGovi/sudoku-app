# Sudoku Studio

> A full-stack Sudoku playground: FastAPI + SQLite serve a catalog of puzzles while a React/Vite front-end renders the grid with notebook-style interactions.

## Monorepo layout

```
frontend/    # React 19 + Vite client
backend/     # FastAPI service and seeding utilities
database/    # SQLite schema + helper scripts
```

## Requirements

- Node.js 18+
- Python 3.11+

## Backend (FastAPI + SQLite)

- Dependencies live in `backend/requirements.txt`.
- Configuration defaults can be overridden with environment variables:
  - `PUZZLES_DB_PATH` – path to the SQLite file (defaults to `database/puzzles.db`).
  - `PUZZLES_SCHEMA_PATH` – schema file (defaults to `database/schema.sql`).
  - `PUZZLES_PER_LEVEL` – number of puzzles per difficulty to maintain (defaults to `20`).
  - `CORS_ALLOW_ORIGINS` – comma-separated list of allowed origins for the API.
- Start the API (after creating a virtual environment and installing requirements):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

On startup the service ensures the SQLite schema exists and auto-generates at least 20 easy, medium, and hard puzzles using procedural transforms.

### Database helpers

- `database/schema.sql` defines the `puzzles` table plus indexes.
- `database/seed_db.py` bootstraps the SQLite file from the command line:

```bash
python database/seed_db.py
```

The script is idempotent—run it whenever you need to recreate the database file.

## Frontend (React + Vite)

- All client code now lives in `frontend/`.
- Copy `.env.example` to `.env` and set `VITE_API_URL` to your FastAPI host (defaults to `http://localhost:8000`). When unset, the UI proxies `/api` requests to the backend during `npm run dev`.
- Install and run:

```bash
cd frontend
npm install
npm run dev
```

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite with the API proxy |
| `npm run build` | Type-check then bundle the client |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint via the flat config |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run test` | Execute Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run format` | Format with Prettier |

## Feature highlights

- FastAPI endpoint `/puzzles/random?difficulty=easy|medium|hard` streams puzzles directly into the grid.
- SQLite catalog guarantees ≥20 puzzles per difficulty with metadata, puzzles, and solutions stored as comma-delimited strings.
- React hook (`useSudoku`) fetches puzzles asynchronously, tracks loading/error state, supports notes, conflict highlighting, keyboard navigation, and difficulty switching.
- Vitest suite mocks the API to validate state updates without reaching the backend.

## Development workflow

Use the convenience script if you already installed both environments:

```bash
./scripts/dev.sh
```

The script seeds the SQLite database (idempotent), launches FastAPI on `http://127.0.0.1:8000`, and starts Vite on `http://localhost:5173`, wiring the proxy automatically. Press `Ctrl+C` to stop both services; the trap handler takes care of shutting down cleanly. You can override a few knobs:

- `PYTHON_BIN` – absolute path to Python if you prefer a specific interpreter (defaults to `backend/.venv/bin/python`, then `python3`).
- `NPM_BIN` – alternate npm binary (defaults to `npm`).
- `UVICORN_HOST` / `UVICORN_PORT` – FastAPI bind address.
- `VITE_PORT` – forwarded to `npm run dev`.

Manual flow (mirrors what the script does under the hood):

1. `python database/seed_db.py` – ensure the SQLite file exists.
2. Start the backend: `uvicorn app.main:app --reload --app-dir backend`.
3. Start the frontend: `cd frontend && npm run dev`.
4. Visit the Vite URL (default `http://localhost:5173`).

## Docker

Run both services in containers without installing local toolchains:

```bash
docker compose up --build
```

- Backend: `http://localhost:8000` (FastAPI + SQLite). The compose file mounts `backend/` and `database/`, so code edits reload automatically and `database/puzzles.db` persists. The container seeds on startup; remove the volume with `docker compose down -v` to wipe the catalog.
- Frontend: `http://localhost:5173` (static Vite build served via Nginx). The build arg `VITE_API_URL` defaults to `http://localhost:8000`; override it with `docker compose build frontend --build-arg VITE_API_URL=http://your-host:port` if you expose the API elsewhere.
- Backend environment overrides come via compose: update `PUZZLES_DB_PATH`, `CORS_ALLOW_ORIGINS`, or add additional variables in `docker-compose.yml` as needed.

Once the stack is healthy, open the frontend URL. All API requests target the published backend port on the host, so no extra proxy configuration is necessary.

## Testing

- Frontend: `cd frontend && npm run test` (Vitest + Testing Library).
- Backend: FastAPI is framework-tested; add pytest suites under `backend/` if needed.

The README, `.env` templates, and helper scripts should keep the three tiers in sync—update them whenever you add new services or configuration flags.
