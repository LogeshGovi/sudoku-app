import type {
  CellLocation,
  SudokuBoard,
  SudokuCell,
  SudokuDigit,
  SudokuPuzzle,
} from './types'

export const BOARD_SIZE = 9
export const BOX_SIZE = 3

export const buildBoard = (puzzle: SudokuPuzzle): SudokuBoard => {
  const board: SudokuBoard = []

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const rowCells: SudokuCell[] = []

    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const index = row * BOARD_SIZE + col
      const puzzleValue = puzzle.puzzle[index]
      const solutionValue = puzzle.solution[index]

      if (!solutionValue) {
        throw new Error('Solution must provide all values for the board')
      }

      rowCells.push({
        row,
        col,
        value: puzzleValue === 0 ? null : (puzzleValue as SudokuDigit),
        given: puzzleValue !== 0,
        solution: solutionValue as SudokuDigit,
        notes: [],
      })
    }

    board.push(rowCells)
  }

  return board
}

export const cloneBoard = (board: SudokuBoard): SudokuBoard =>
  board.map((row) => row.map((cell) => ({ ...cell, notes: [...cell.notes] })))

export const getCellKey = (cell: CellLocation | SudokuCell): string =>
  `${cell.row}-${cell.col}`

export const areSameLocation = (a: CellLocation | null, b: CellLocation | null) =>
  !!a && !!b && a.row === b.row && a.col === b.col

export const areInSameBox = (a: CellLocation, b: CellLocation) =>
  Math.floor(a.row / BOX_SIZE) === Math.floor(b.row / BOX_SIZE) &&
  Math.floor(a.col / BOX_SIZE) === Math.floor(b.col / BOX_SIZE)

export const countFilledCells = (board: SudokuBoard) =>
  board.reduce((total, row) => total + row.filter((cell) => cell.value !== null).length, 0)

const addConflicts = (cells: SudokuCell[], conflicts: Set<string>) => {
  const seen = new Map<SudokuDigit, SudokuCell[]>()

  cells.forEach((cell) => {
    if (!cell.value) return
    const list = seen.get(cell.value) ?? []
    list.push(cell)
    seen.set(cell.value, list)
  })

  seen.forEach((entries) => {
    if (entries.length > 1) {
      entries.forEach((cell) => conflicts.add(getCellKey(cell)))
    }
  })
}

export const findConflicts = (board: SudokuBoard) => {
  const conflicts = new Set<string>()

  // rows
  board.forEach((row) => addConflicts(row, conflicts))

  // columns
  for (let col = 0; col < BOARD_SIZE; col += 1) {
    const columnCells = board.map((row) => row[col])
    addConflicts(columnCells, conflicts)
  }

  // boxes
  for (let boxRow = 0; boxRow < BOARD_SIZE; boxRow += BOX_SIZE) {
    for (let boxCol = 0; boxCol < BOARD_SIZE; boxCol += BOX_SIZE) {
      const boxCells: SudokuCell[] = []
      for (let row = boxRow; row < boxRow + BOX_SIZE; row += 1) {
        for (let col = boxCol; col < boxCol + BOX_SIZE; col += 1) {
          boxCells.push(board[row][col])
        }
      }
      addConflicts(boxCells, conflicts)
    }
  }

  return conflicts
}

export const firstPlayableCell = (board: SudokuBoard): CellLocation | null => {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.given) {
        return { row: cell.row, col: cell.col }
      }
    }
  }
  return null
}
