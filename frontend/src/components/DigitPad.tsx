import clsx from 'clsx'
import type { SudokuDigit } from '../features/sudoku/types'

const digits: SudokuDigit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9]

type Props = {
  onDigit: (digit: SudokuDigit) => void
  onErase: () => void
  notesMode: boolean
  toggleNotes: () => void
  isSolved: boolean
  disabled?: boolean
}

const DigitPad = ({ onDigit, onErase, notesMode, toggleNotes, isSolved, disabled = false }: Props) => {
  const padDisabled = isSolved || disabled
  return (
    <section className="pad" aria-label="Digit pad">
      <header className="pad__header">
        <p className="eyebrow">Input</p>
        <span>{notesMode ? 'Notes mode' : 'Normal mode'}</span>
      </header>
      <div className="pad__digits">
        {digits.map((digit) => (
          <button
            key={`digit-${digit}`}
            type="button"
            onClick={() => onDigit(digit)}
            disabled={padDisabled}
          >
            {digit}
          </button>
        ))}
      </div>
      <div className="pad__actions">
        <button type="button" className="ghost" onClick={onErase} disabled={padDisabled}>
          Erase cell
        </button>
        <button
          type="button"
          className={clsx('ghost', { 'ghost--active': notesMode })}
          onClick={toggleNotes}
          disabled={padDisabled}
        >
          {notesMode ? 'Disable notes' : 'Enable notes'}
        </button>
      </div>
    </section>
  )
}

export default DigitPad
