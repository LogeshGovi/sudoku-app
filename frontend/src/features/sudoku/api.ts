import type { DifficultyLevel, SudokuPuzzle } from './types'

const normalizeBaseUrl = (value: string) => value.replace(/\/$/, '')

const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_URL ?? '/api')

interface PuzzleResponse extends SudokuPuzzle {}

const buildUrl = (path: string, params: Record<string, string>) => {
  const search = new URLSearchParams(params)
  return `${API_BASE_URL}${path}?${search.toString()}`
}

export const fetchRandomPuzzle = async (difficulty: DifficultyLevel): Promise<SudokuPuzzle> => {
  const url = buildUrl('/puzzles/random', { difficulty })
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Failed to load a ${difficulty} puzzle`)
  }

  const payload = (await response.json()) as PuzzleResponse
  return payload
}
