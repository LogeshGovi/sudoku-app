export type SudokuDigit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type SudokuValue = SudokuDigit | null
export type DifficultyLevel = 'easy' | 'medium' | 'hard'

export interface CellLocation {
  row: number
  col: number
}

export interface SudokuCell {
  row: number
  col: number
  value: SudokuValue
  given: boolean
  solution: SudokuDigit
  notes: SudokuDigit[]
}

export type SudokuBoard = SudokuCell[][]

export interface SudokuPuzzle {
  id: number
  title: string
  difficulty: DifficultyLevel
  description: string
  author: string
  puzzle: number[]
  solution: number[]
  clues: number
}
