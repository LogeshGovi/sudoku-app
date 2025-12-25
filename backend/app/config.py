import os
from pathlib import Path
from typing import List


class Settings:
    """Runtime configuration shared by the FastAPI app and seeding scripts."""

    def __init__(self) -> None:
        backend_dir = Path(__file__).resolve().parents[1]
        project_root = backend_dir.parent
        self.backend_dir = backend_dir
        self.project_root = project_root
        self.db_path = Path(os.getenv('PUZZLES_DB_PATH', project_root / 'database' / 'puzzles.db'))
        self.schema_path = Path(
            os.getenv('PUZZLES_SCHEMA_PATH', project_root / 'database' / 'schema.sql')
        )
        self.puzzles_per_level = int(os.getenv('PUZZLES_PER_LEVEL', '20'))
        self.allowed_origins = self._parse_origins(
            os.getenv('CORS_ALLOW_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')
        )

    @staticmethod
    def _parse_origins(value: str) -> List[str]:
        return [origin.strip() for origin in value.split(',') if origin.strip()]


settings = Settings()
