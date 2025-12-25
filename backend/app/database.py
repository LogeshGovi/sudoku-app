from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

from .config import settings


def _ensure_parent_dir() -> None:
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)


def _read_schema() -> str:
    schema_path: Path = settings.schema_path
    if not schema_path.exists():
        raise RuntimeError(
            f'Schema file not found at {schema_path}. Did you run the repository setup?'
        )
    return schema_path.read_text(encoding='utf-8')


def initialize_database() -> None:
    """Create the puzzles table if it does not exist."""
    _ensure_parent_dir()
    schema_sql = _read_schema()
    with sqlite3.connect(settings.db_path) as connection:
        connection.executescript(schema_sql)
        connection.commit()


def create_connection() -> sqlite3.Connection:
    _ensure_parent_dir()
    connection = sqlite3.connect(settings.db_path)
    connection.row_factory = sqlite3.Row
    return connection


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    connection = create_connection()
    try:
        yield connection
    finally:
        connection.close()


def get_db() -> Iterator[sqlite3.Connection]:
    connection = create_connection()
    try:
        yield connection
    finally:
        connection.close()
