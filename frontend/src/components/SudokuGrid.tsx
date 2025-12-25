import clsx from 'clsx'
import type { CellLocation, SudokuBoard, SudokuDigit } from '../features/sudoku/types'
import { getCellKey } from '../features/sudoku/utils'

const noteDigits: SudokuDigit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9]

type Props = {
  board: SudokuBoard
  selected: CellLocation | null
  selectCell: (location: CellLocation) => void
  conflicts: Set<string>
  relatedKeys: Set<string>
  highlightValue: number | null
  showMistakes: boolean
}

const SudokuGrid = ({
  board,
  selected,
  selectCell,
  conflicts,
  relatedKeys,
  highlightValue,
  showMistakes,
}: Props) => {
  const renderCell = (cell: SudokuBoard[number][number]) => {
    const key = getCellKey(cell)
    const isSelected = selected?.row === cell.row && selected?.col === cell.col
    const isConflict = showMistakes && conflicts.has(key)
    const isRelated = relatedKeys.has(key)
    const isHighlightMatch =
      highlightValue !== null && cell.value === highlightValue && !isSelected
    const notes = new Set(cell.notes)

    return (
      <button
        key={key}
        type="button"
        className={clsx('cell', {
          'cell--given': cell.given,
          'cell--selected': isSelected,
          'cell--related': isRelated,
          'cell--conflict': isConflict,
          'cell--match': isHighlightMatch,
        })}
        aria-pressed={isSelected}
        onClick={() => selectCell({ row: cell.row, col: cell.col })}
      >
        {cell.value ? (
          <span className="cell__value">{cell.value}</span>
        ) : cell.notes.length ? (
          <span className="cell__notes" aria-hidden="true">
            {noteDigits.map((digit) => (
              <span
                key={`${key}-note-${digit}`}
                className={clsx('cell__note', {
                  'cell__note--active': notes.has(digit),
                })}
              >
                {notes.has(digit) ? digit : ''}
              </span>
            ))}
          </span>
        ) : null}
      </button>
    )
  }

  return (
    <div className="sudoku-grid" role="grid" aria-label="Sudoku board">
      {[0, 1, 2].map((boxRow) => (
        <div className="sudoku-grid__row" key={`box-row-${boxRow}`}>
          {[0, 1, 2].map((boxCol) => {
            const cells: SudokuBoard[number][number][] = []
            for (let r = 0; r < 3; r += 1) {
              for (let c = 0; c < 3; c += 1) {
                const rowIndex = boxRow * 3 + r
                const colIndex = boxCol * 3 + c
                cells.push(board[rowIndex][colIndex])
              }
            }

            return (
              <div className="sudoku-box" key={`box-${boxRow}-${boxCol}`}>
                {cells.map((cell) => renderCell(cell))}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default SudokuGrid
