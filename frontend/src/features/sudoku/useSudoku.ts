import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchRandomPuzzle } from './api'
import { difficultyLabels, defaultDifficulty, orderedDifficulties } from './puzzle'
import type {
  CellLocation,
  DifficultyLevel,
  SudokuBoard,
  SudokuDigit,
  SudokuPuzzle,
} from './types'
import {
  BOARD_SIZE,
  buildBoard,
  cloneBoard,
  countFilledCells,
  findConflicts,
  firstPlayableCell,
  getCellKey,
} from './utils'

const createStatus = (puzzle: SudokuPuzzle) =>
  `Loaded ${puzzle.title} (${difficultyLabels[puzzle.difficulty]}).`

type Direction = 'up' | 'down' | 'left' | 'right'

export const useSudoku = () => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(defaultDifficulty)
  const [board, setBoard] = useState<SudokuBoard | null>(null)
  const [activePuzzle, setActivePuzzle] = useState<SudokuPuzzle | null>(null)
  const [selected, setSelected] = useState<CellLocation | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [showMistakes, setShowMistakes] = useState(true)
  const [mistakes, setMistakes] = useState(0)
  const [lastAction, setLastAction] = useState('Loading puzzle...')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const hydrateBoard = useCallback((puzzle: SudokuPuzzle) => {
    const nextBoard = buildBoard(puzzle)
    setBoard(nextBoard)
    setSelected(firstPlayableCell(nextBoard))
    setActivePuzzle(puzzle)
  }, [])

  const loadPuzzle = useCallback(
    async (level: DifficultyLevel, message?: string) => {
      setIsLoading(true)
      setError(null)
      setDifficulty(level)
      setBoard(null)
      setSelected(null)
      setActivePuzzle(null)
      try {
        const puzzle = await fetchRandomPuzzle(level)
        hydrateBoard(puzzle)
        setMistakes(0)
        setNotesMode(false)
        setShowMistakes(true)
        setLastAction(message ?? createStatus(puzzle))
      } catch (err) {
        console.error(err)
        setBoard(null)
        setActivePuzzle(null)
        setSelected(null)
        setError('Unable to reach the puzzle service. Make sure the backend is running.')
        setLastAction('Could not load a puzzle from the API.')
      } finally {
        setIsLoading(false)
      }
    },
    [hydrateBoard],
  )

  useEffect(() => {
    void loadPuzzle(defaultDifficulty)
  }, [loadPuzzle])

  const conflicts = useMemo(() => (board ? findConflicts(board) : new Set<string>()), [board])
  const filledCells = useMemo(() => (board ? countFilledCells(board) : 0), [board])
  const isSolved = Boolean(board) && filledCells === BOARD_SIZE * BOARD_SIZE && conflicts.size === 0

  const highlightValue = useMemo(() => {
    if (!board || !selected) return null
    return board[selected.row][selected.col].value
  }, [board, selected])

  const selectCell = useCallback(
    (location: CellLocation) => {
      if (!board) return
      setSelected(location)
    },
    [board],
  )

  const toggleNotesMode = useCallback(() => {
    setNotesMode((prev) => !prev)
  }, [])

  const toggleMistakeHelper = useCallback(() => {
    setShowMistakes((prev) => !prev)
  }, [])

  const handleDigit = useCallback(
    (digit: SudokuDigit) => {
      if (!selected || !board) {
        setLastAction('Select a cell once the grid loads to place digits')
        return
      }

      let recordedAction = ''
      let recordedMistake = false

      setBoard((prevBoard) => {
        if (!prevBoard) return prevBoard
        const target = prevBoard[selected.row][selected.col]
        if (!target || target.given) return prevBoard

        if (notesMode) {
          const nextBoard = cloneBoard(prevBoard)
          const nextCell = nextBoard[selected.row][selected.col]
          const alreadyPresent = nextCell.notes.includes(digit)
          nextCell.notes = alreadyPresent
            ? nextCell.notes.filter((note) => note !== digit)
            : [...nextCell.notes, digit].sort()
          recordedAction = alreadyPresent
            ? `Cleared note ${digit}`
            : `Noted ${digit} in r${nextCell.row + 1}c${nextCell.col + 1}`
          return nextBoard
        }

        if (target.value === digit) {
          recordedAction = `r${target.row + 1}c${target.col + 1} already holds ${digit}`
          return prevBoard
        }

        const nextBoard = cloneBoard(prevBoard)
        const nextCell = nextBoard[selected.row][selected.col]
        nextCell.value = digit
        nextCell.notes = []
        recordedMistake = digit !== nextCell.solution
        recordedAction = recordedMistake
          ? `⚠️ ${digit} conflicts with the hidden solution`
          : `Placed ${digit} in r${nextCell.row + 1}c${nextCell.col + 1}`
        return nextBoard
      })

      if (recordedAction) {
        setLastAction(recordedAction)
      }
      if (recordedMistake) {
        setMistakes((prev) => prev + 1)
      }
    },
    [board, notesMode, selected],
  )

  const clearCell = useCallback(() => {
    if (!selected || !board) return

    let cleared = false

    setBoard((prevBoard) => {
      if (!prevBoard) return prevBoard
      const target = prevBoard[selected.row][selected.col]
      if (!target || target.given) return prevBoard

      if (target.value === null && target.notes.length === 0) {
        return prevBoard
      }

      const nextBoard = cloneBoard(prevBoard)
      const nextCell = nextBoard[selected.row][selected.col]
      nextCell.value = null
      nextCell.notes = []
      cleared = true
      return nextBoard
    })

    if (cleared) {
      setLastAction(
        `Cleared r${selected.row + 1}c${selected.col + 1} and removed any penciled notes`,
      )
    }
  }, [board, selected])

  const reset = useCallback(() => {
    void loadPuzzle(difficulty, 'Requested a fresh grid for this difficulty.')
  }, [difficulty, loadPuzzle])

  const moveSelection = useCallback(
    (direction: Direction) => {
      if (!selected || !board) return
      const { row, col } = selected
      const deltas: Record<Direction, CellLocation> = {
        up: { row: -1, col: 0 },
        down: { row: 1, col: 0 },
        left: { row: 0, col: -1 },
        right: { row: 0, col: 1 },
      }
      const delta = deltas[direction]
      const nextRow = (row + delta.row + BOARD_SIZE) % BOARD_SIZE
      const nextCol = (col + delta.col + BOARD_SIZE) % BOARD_SIZE
      setSelected({ row: nextRow, col: nextCol })
    },
    [board, selected],
  )

  const changeDifficulty = useCallback(
    (nextDifficulty: DifficultyLevel) => {
      if (nextDifficulty === difficulty) return
      void loadPuzzle(nextDifficulty)
    },
    [difficulty, loadPuzzle],
  )

  const metadata = activePuzzle
    ? {
        title: activePuzzle.title,
        difficulty: difficultyLabels[activePuzzle.difficulty],
        description: activePuzzle.description,
        author: activePuzzle.author,
      }
    : {
        title: 'Fetching puzzle...',
        difficulty: 'Connecting to backend',
        description: 'Start the FastAPI service to stream Sudoku grids into the UI.',
        author: 'Studio Grid',
      }

  const relatedKeys = useMemo(() => {
    if (!board || !selected) return new Set<string>()
    const next = new Set<string>()
    board[selected.row].forEach((cell) => next.add(getCellKey(cell)))
    board.forEach((row) => next.add(getCellKey(row[selected.col])))

    for (
      let row = Math.floor(selected.row / 3) * 3;
      row < Math.floor(selected.row / 3) * 3 + 3;
      row += 1
    ) {
      for (
        let col = Math.floor(selected.col / 3) * 3;
        col < Math.floor(selected.col / 3) * 3 + 3;
        col += 1
      ) {
        next.add(`${row}-${col}`)
      }
    }

    return next
  }, [board, selected])

  const statusMessage = error
    ? error
    : isSolved
      ? 'Puzzle complete — save this seed or drop in your own!'
      : isLoading
        ? 'Loading puzzle from FastAPI...'
        : lastAction

  return {
    board,
    difficulty,
    availableDifficulties: orderedDifficulties,
    changeDifficulty,
    metadata,
    selected,
    selectCell,
    notesMode,
    toggleNotesMode,
    showMistakes,
    toggleMistakeHelper,
    mistakes,
    handleDigit,
    clearCell,
    reset,
    conflicts,
    relatedKeys,
    highlightValue,
    progress: board ? filledCells / (BOARD_SIZE * BOARD_SIZE) : 0,
    isSolved,
    statusMessage,
    moveSelection,
    isLoading,
    error,
    refetch: () => void loadPuzzle(difficulty),
  }
}
