#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
DB_SEED_SCRIPT="$ROOT_DIR/database/seed_db.py"

log() {
  printf '>>> %s\n' "$*"
}

error() {
  printf '!!! %s\n' "$*" >&2
  exit 1
}

PYTHON_BIN="${PYTHON_BIN:-}"
if [[ -z "$PYTHON_BIN" ]]; then
  if [[ -x "$BACKEND_DIR/.venv/bin/python" ]]; then
    PYTHON_BIN="$BACKEND_DIR/.venv/bin/python"
  elif command -v python3 >/dev/null 2>&1; then
    PYTHON_BIN="python3"
  elif command -v python >/dev/null 2>&1; then
    PYTHON_BIN="python"
  else
    error "Python 3 is required but was not found."
  fi
fi

if [[ ! -x "$PYTHON_BIN" && "$PYTHON_BIN" != python* ]]; then
  error "Configured PYTHON_BIN ($PYTHON_BIN) is not executable."
fi

NPM_BIN="${NPM_BIN:-npm}"
if ! command -v "$NPM_BIN" >/dev/null 2>&1; then
  error "npm is required but was not found."
fi

UVICORN_HOST="${UVICORN_HOST:-127.0.0.1}"
UVICORN_PORT="${UVICORN_PORT:-8000}"
VITE_PORT="${VITE_PORT:-5173}"

ensure_database() {
  log "Ensuring SQLite database exists at ${DB_SEED_SCRIPT}" 
  "$PYTHON_BIN" "$DB_SEED_SCRIPT"
}

start_backend() {
  log "Starting FastAPI (http://${UVICORN_HOST}:${UVICORN_PORT})"
  (cd "$ROOT_DIR" && "$PYTHON_BIN" -m uvicorn app.main:app --app-dir backend --host "$UVICORN_HOST" --port "$UVICORN_PORT" --reload) &
  BACKEND_PID=$!
}

start_frontend() {
  log "Starting Vite dev server (http://localhost:${VITE_PORT})"
  (cd "$FRONTEND_DIR" && VITE_PORT="$VITE_PORT" "$NPM_BIN" run dev) &
  FRONTEND_PID=$!
}

shutdown() {
  log "Stopping dev servers..."
  for pid in ${BACKEND_PID:-} ${FRONTEND_PID:-}; do
    if [[ -n "$pid" ]] && kill -0 "$pid" >/dev/null 2>&1; then
      kill "$pid" >/dev/null 2>&1 || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}

trap shutdown EXIT INT TERM

ensure_database
start_backend
start_frontend

log "Backend and frontend are running. Press Ctrl+C to stop both."
wait
