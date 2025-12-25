from __future__ import annotations

from sqlite3 import Connection

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import get_connection, get_db, initialize_database
from .schemas import DifficultyLevel, HealthResponse, Puzzle, PuzzleCollection
from .seed import ensure_minimum_puzzles
from .services import fetch_counts, fetch_puzzle_by_id, fetch_puzzles, fetch_random_puzzle

app = FastAPI(title='Sudoku Puzzle Service', version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins or ['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.on_event('startup')
def startup() -> None:
    initialize_database()
    with get_connection() as connection:
        ensure_minimum_puzzles(connection)


@app.get('/health', response_model=HealthResponse)
def health(connection: Connection = Depends(get_db)) -> HealthResponse:
    counts = fetch_counts(connection)
    total = sum(counts.values())
    return HealthResponse(status='ok', total=total, byDifficulty=counts)


@app.get('/puzzles/random', response_model=Puzzle)
def random_puzzle(
    difficulty: DifficultyLevel = Query('easy', description='Desired difficulty'),
    connection: Connection = Depends(get_db),
) -> Puzzle:
    puzzle = fetch_random_puzzle(connection, difficulty)
    if not puzzle:
        raise HTTPException(status_code=404, detail='No puzzle available for that difficulty yet.')
    return puzzle


@app.get('/puzzles', response_model=PuzzleCollection)
def list_puzzles(
    difficulty: DifficultyLevel | None = Query(
        None,
        description='Filter by difficulty. Omit for the entire catalog.',
    ),
    limit: int = Query(9, ge=1, le=50, description='How many puzzles to return'),
    offset: int = Query(0, ge=0, description='How many puzzles to skip'),
    connection: Connection = Depends(get_db),
) -> PuzzleCollection:
    total, items = fetch_puzzles(connection, difficulty=difficulty, limit=limit, offset=offset)
    return PuzzleCollection(total=total, items=items)


@app.get('/puzzles/{puzzle_id}', response_model=Puzzle)
def get_puzzle(puzzle_id: int, connection: Connection = Depends(get_db)) -> Puzzle:
    puzzle = fetch_puzzle_by_id(connection, puzzle_id)
    if not puzzle:
        raise HTTPException(status_code=404, detail='Puzzle not found')
    return puzzle
