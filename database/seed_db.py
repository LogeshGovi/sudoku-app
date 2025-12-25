#!/usr/bin/env python3
"""Utility script to (re)seed the SQLite puzzle catalog."""

from __future__ import annotations

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_PATH = PROJECT_ROOT / 'backend'
if str(BACKEND_PATH) not in sys.path:
    sys.path.insert(0, str(BACKEND_PATH))

from app.database import get_connection, initialize_database  # noqa: E402
from app.seed import ensure_minimum_puzzles  # noqa: E402


def main() -> None:
    initialize_database()
    with get_connection() as connection:
        inserted = ensure_minimum_puzzles(connection)
        print(f'Puzzle inventory ready. Inserted {inserted} new rows.')


if __name__ == '__main__':
    main()
