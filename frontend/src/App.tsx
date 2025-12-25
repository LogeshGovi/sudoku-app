import { useEffect } from 'react'
import ControlPanel from './components/ControlPanel'
import DigitPad from './components/DigitPad'
import SudokuGrid from './components/SudokuGrid'
import { useSudoku } from './features/sudoku/useSudoku'
import type { SudokuDigit } from './features/sudoku/types'
import './App.css'

const App = () => {
  const {
    board,
    difficulty,
    availableDifficulties,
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
    progress,
    isSolved,
    statusMessage,
    moveSelection,
    isLoading,
    error,
    refetch,
  } = useSudoku()

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '9') {
        handleDigit(Number(event.key) as SudokuDigit)
      }

      if (event.key === 'Backspace' || event.key === 'Delete') {
        clearCell()
      }

      const directionMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
        'ArrowUp': 'up',
        'ArrowDown': 'down',
        'ArrowLeft': 'left',
        'ArrowRight': 'right',
      }

      const direction = directionMap[event.key]
      if (direction) {
        event.preventDefault()
        moveSelection(direction)
      }
    }

    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [clearCell, handleDigit, moveSelection])

  const puzzleUnavailable = !board || !!error
  const padDisabled = isLoading || puzzleUnavailable

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">Sudoku studio boilerplate</p>
        <h1>Pick a difficulty and start penciling</h1>
        <p>
          Three curated grids, a tactile input pad, and classic newspaper styling so you
          can prototype Sudoku ideas without rebuilding the basics.
        </p>
      </header>

      <main className="layout">
        <section className="board-card">
          {error ? (
            <div className="board-card__placeholder board-card__placeholder--error">
              <p>{error}</p>
              <button type="button" onClick={refetch} disabled={isLoading}>
                Try again
              </button>
            </div>
          ) : !board ? (
            <div className="board-card__placeholder">
              <p>Loading puzzle...</p>
            </div>
          ) : (
            <SudokuGrid
              board={board}
              selected={selected}
              selectCell={selectCell}
              conflicts={conflicts}
              relatedKeys={relatedKeys}
              highlightValue={highlightValue}
              showMistakes={showMistakes}
            />
          )}
        </section>

        <div className="side-column">
          <ControlPanel
            title={metadata.title}
            difficulty={metadata.difficulty}
            description={metadata.description}
            author={metadata.author}
            progress={progress}
            mistakes={mistakes}
            showMistakes={showMistakes}
            toggleMistakes={toggleMistakeHelper}
            isSolved={isSolved}
            onReset={reset}
            statusMessage={statusMessage}
            difficultyLevel={difficulty}
            availableDifficulties={availableDifficulties}
            onDifficultyChange={changeDifficulty}
            isLoading={isLoading}
          />

          <DigitPad
            onDigit={handleDigit}
            onErase={clearCell}
            notesMode={notesMode}
            toggleNotes={toggleNotesMode}
            isSolved={isSolved}
            disabled={padDisabled}
          />
        </div>
      </main>
    </div>
  )
}

export default App
