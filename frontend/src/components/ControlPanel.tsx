import clsx from 'clsx'
import type { DifficultyLevel } from '../features/sudoku/types'

type Props = {
  title: string
  difficulty: string
  description: string
  author: string
  progress: number
  mistakes: number
  showMistakes: boolean
  toggleMistakes: () => void
  isSolved: boolean
  onReset: () => void
  statusMessage: string
  difficultyLevel: DifficultyLevel
  availableDifficulties: DifficultyLevel[]
  onDifficultyChange: (level: DifficultyLevel) => void
  isLoading: boolean
}

const ControlPanel = ({
  title,
  difficulty,
  description,
  author,
  progress,
  mistakes,
  showMistakes,
  toggleMistakes,
  isSolved,
  onReset,
  statusMessage,
  difficultyLevel,
  availableDifficulties,
  onDifficultyChange,
  isLoading,
}: Props) => {
  const progressPct = Math.round(progress * 100)
  const difficultyLabels: Record<DifficultyLevel, string> = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  }

  return (
    <section className="panel">
      <header className="panel__header">
        <div>
          <p className="eyebrow">{difficulty}</p>
          <h2>{title}</h2>
        </div>
        <button type="button" className="ghost" onClick={onReset}>
          Restart
        </button>
      </header>
      <div className="panel__difficulty" role="group" aria-label="Choose difficulty">
        {availableDifficulties.map((level) => (
          <button
            key={level}
            type="button"
            className={clsx('chip', { 'chip--active': level === difficultyLevel })}
            onClick={() => onDifficultyChange(level)}
            disabled={level === difficultyLevel || isLoading}
          >
            {difficultyLabels[level]}
          </button>
        ))}
      </div>
      <p className="panel__description">{description}</p>
      <p className="panel__author">Curated by {author}</p>

      <div className="progress">
        <div className="progress__meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct}>
          <span className="progress__fill" style={{ width: `${progressPct}%` }} />
        </div>
        <span className="progress__label">{progressPct}% filled</span>
      </div>

      <dl className="stats">
        <div>
          <dt>Status</dt>
          <dd>{isSolved ? 'Solved' : 'In progress'}</dd>
        </div>
        <div>
          <dt>Mistakes</dt>
          <dd>{mistakes}</dd>
        </div>
        <div>
          <dt>Helper</dt>
          <dd>{showMistakes ? 'Conflicts on' : 'Conflicts hidden'}</dd>
        </div>
      </dl>

      <div className="panel__actions">
        <button type="button" onClick={toggleMistakes}>
          {showMistakes ? 'Hide conflicts' : 'Show conflicts'}
        </button>
      </div>

      <p className="panel__status" role="status">
        {statusMessage}
      </p>
    </section>
  )
}

export default ControlPanel
