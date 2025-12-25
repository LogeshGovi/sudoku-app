from __future__ import annotations

from typing import Dict, List, Literal

from pydantic import BaseModel, Field
from sqlite3 import Row

DifficultyLevel = Literal['easy', 'medium', 'hard']


class Puzzle(BaseModel):
    id: int
    title: str
    difficulty: DifficultyLevel
    description: str
    author: str
    puzzle: List[int] = Field(min_length=81, max_length=81)
    solution: List[int] = Field(min_length=81, max_length=81)
    clues: int

    @classmethod
    def from_row(cls, row: Row) -> 'Puzzle':
        puzzle_values = [int(value) for value in row['puzzle'].split(',')]
        solution_values = [int(value) for value in row['solution'].split(',')]
        return cls(
            id=row['id'],
            title=row['title'],
            difficulty=row['difficulty'],
            description=row['description'],
            author=row['author'],
            puzzle=puzzle_values,
            solution=solution_values,
            clues=row['clues'],
        )


class PuzzleCollection(BaseModel):
    total: int
    items: List[Puzzle]


class HealthResponse(BaseModel):
    status: str
    total: int
    byDifficulty: Dict[DifficultyLevel, int]
