from __future__ import annotations

import random
from typing import Dict, List

from sqlite3 import Connection

from .config import settings
from .services import DIFFICULTIES, fetch_counts
from .schemas import DifficultyLevel

DIFFICULTY_RULES: Dict[DifficultyLevel, Dict[str, object]] = {
    'easy': {
        'clues': 40,
        'title_prefix': 'Morning Warmup',
        'description': 'Singles, crosshatching, and light penciling.',
    },
    'medium': {
        'clues': 32,
        'title_prefix': 'Midday Focus',
        'description': 'Expect pairs, pointing sets, and a few box-line reductions.',
    },
    'hard': {
        'clues': 26,
        'title_prefix': 'Late Edition Challenge',
        'description': 'Sparse clues invite advanced strategies—X-Wings, coloring, and careful notes.',
    },
}


def _pattern(row: int, col: int) -> int:
    return (3 * (row % 3) + row // 3 + col) % 9


def _shuffled(rng: random.Random, values: List[int]) -> List[int]:
    clone = list(values)
    rng.shuffle(clone)
    return clone


def build_solution(seed: int) -> List[int]:
    rng = random.Random(seed)
    base = list(range(3))
    rows = [g * 3 + r for g in _shuffled(rng, base) for r in _shuffled(rng, base)]
    cols = [g * 3 + c for g in _shuffled(rng, base) for c in _shuffled(rng, base)]
    nums = _shuffled(rng, list(range(1, 10)))
    board = [[nums[_pattern(r, c)] for c in cols] for r in rows]
    return [value for row in board for value in row]


def carve_puzzle(solution: List[int], clues: int, rng: random.Random) -> List[int]:
    puzzle = solution.copy()
    blanks = max(0, min(81, 81 - clues))
    indices = rng.sample(range(81), blanks)
    for index in indices:
        puzzle[index] = 0
    return puzzle


def _serialize(values: List[int]) -> str:
    return ','.join(str(value) for value in values)


def ensure_minimum_puzzles(connection: Connection, target_per_level: int | None = None) -> int:
    """Guarantee that the SQLite store holds N puzzles per difficulty."""
    target = target_per_level or settings.puzzles_per_level
    counts = fetch_counts(connection)
    rng = random.Random(20241225)
    inserted = 0

    for difficulty in DIFFICULTIES:
        rules = DIFFICULTY_RULES[difficulty]
        existing = counts.get(difficulty, 0)
        missing = max(target - existing, 0)
        for index in range(missing):
            seed = rng.randrange(1, 10**9)
            solution = build_solution(seed)
            puzzle = carve_puzzle(solution, int(rules['clues']), rng)
            title = f"{rules['title_prefix']} {existing + index + 1:02d}"
            description = rules['description']
            connection.execute(
                (
                    'INSERT INTO puzzles (title, difficulty, description, author, puzzle, solution, clues) '
                    'VALUES (?, ?, ?, ?, ?, ?, ?)'  # keep params readable
                ),
                (
                    title,
                    difficulty,
                    description,
                    'Studio Generator',
                    _serialize(puzzle),
                    _serialize(solution),
                    int(rules['clues']),
                ),
            )
            inserted += 1
        counts[difficulty] = existing + missing

    if inserted:
        connection.commit()
    return inserted


if __name__ == '__main__':
    from .database import get_connection, initialize_database

    initialize_database()
    with get_connection() as conn:
        added = ensure_minimum_puzzles(conn)
        print(f'Ensured puzzle inventory. Added {added} new records.')
