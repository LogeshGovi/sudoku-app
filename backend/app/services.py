from __future__ import annotations

from sqlite3 import Connection
from typing import Dict, List, Optional, Sequence, Tuple

from .schemas import DifficultyLevel, Puzzle

DIFFICULTIES: Tuple[DifficultyLevel, DifficultyLevel, DifficultyLevel] = (
    'easy',
    'medium',
    'hard',
)


def _deserialize_rows(rows: Sequence) -> List[Puzzle]:
    return [Puzzle.from_row(row) for row in rows]


def fetch_counts(connection: Connection) -> Dict[DifficultyLevel, int]:
    counts: Dict[DifficultyLevel, int] = {level: 0 for level in DIFFICULTIES}
    query = 'SELECT difficulty, COUNT(*) AS total FROM puzzles GROUP BY difficulty'
    for row in connection.execute(query):
        difficulty = row['difficulty']
        total = row['total']
        if difficulty in counts:
            counts[difficulty] = total
    return counts


def fetch_total(connection: Connection, difficulty: Optional[DifficultyLevel] = None) -> int:
    if difficulty:
        row = connection.execute(
            'SELECT COUNT(*) AS total FROM puzzles WHERE difficulty = ?', (difficulty,)
        ).fetchone()
    else:
        row = connection.execute('SELECT COUNT(*) AS total FROM puzzles').fetchone()
    return int(row['total']) if row else 0


def fetch_random_puzzle(
    connection: Connection, difficulty: DifficultyLevel
) -> Optional[Puzzle]:
    row = connection.execute(
        'SELECT * FROM puzzles WHERE difficulty = ? ORDER BY RANDOM() LIMIT 1', (difficulty,)
    ).fetchone()
    if not row:
        return None
    return Puzzle.from_row(row)


def fetch_puzzles(
    connection: Connection,
    *,
    difficulty: Optional[DifficultyLevel],
    limit: int,
    offset: int,
) -> Tuple[int, List[Puzzle]]:
    params: List[object] = []
    where_clause = ''
    if difficulty:
        where_clause = 'WHERE difficulty = ?'
        params.append(difficulty)

    query = f'SELECT * FROM puzzles {where_clause} ORDER BY id LIMIT ? OFFSET ?'
    params.extend([limit, offset])
    rows = connection.execute(query, params).fetchall()
    items = _deserialize_rows(rows)
    total = fetch_total(connection, difficulty)
    return total, items


def fetch_puzzle_by_id(connection: Connection, puzzle_id: int) -> Optional[Puzzle]:
    row = connection.execute('SELECT * FROM puzzles WHERE id = ?', (puzzle_id,)).fetchone()
    if not row:
        return None
    return Puzzle.from_row(row)
