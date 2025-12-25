# syntax=docker/dockerfile:1
FROM python:3.11-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY backend/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY backend /app/backend
COPY database /app/database

EXPOSE 8000
ENV UVICORN_HOST=0.0.0.0 \
    UVICORN_PORT=8000

CMD ["sh", "-c", "python database/seed_db.py && uvicorn app.main:app --app-dir backend --host ${UVICORN_HOST:-0.0.0.0} --port ${UVICORN_PORT:-8000}"]
