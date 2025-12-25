import type { DifficultyLevel } from './types'

export const orderedDifficulties: DifficultyLevel[] = ['easy', 'medium', 'hard']
export const defaultDifficulty: DifficultyLevel = 'easy'

export const difficultyLabels: Record<DifficultyLevel, string> = {
  easy: 'Easy · Morning warm-up',
  medium: 'Medium · Structured flow',
  hard: 'Hard · Pencil at the ready',
}
