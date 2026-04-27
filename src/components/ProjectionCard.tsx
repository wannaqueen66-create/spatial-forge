import { t, viewLabels } from '../i18n'
import { projectBlocks } from '../lib/geometry'
import type { Language, ProjectionView, Vec3 } from '../types'

interface ProjectionCardProps {
  language: Language
  blocks: Vec3[]
  view: ProjectionView
  label?: string
  selected?: boolean
  disabled?: boolean
  revealViewName?: boolean
  onClick?: () => void
}

export function ProjectionCard({
  language,
  blocks,
  view,
  label,
  selected = false,
  disabled = false,
  revealViewName = false,
  onClick,
}: ProjectionCardProps) {
  const projection = projectBlocks(blocks, view)
  const cellSize = 22
  const padding = 8
  const width = projection.width * cellSize + padding * 2
  const height = projection.height * cellSize + padding * 2
  const viewName = viewLabels[language][view]
  const buttonLabel = label
    ? t(language, 'projection.option', { label })
    : t(language, 'projection.reference', { view: viewName })

  return (
    <button
      type="button"
      className={`projection-card ${selected ? 'is-selected' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={buttonLabel}
    >
      <span className="projection-label">
        {label}
        {revealViewName ? ` ${viewName}` : ''}
      </span>
      <svg
        className="projection-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-hidden="true"
      >
        <rect className="projection-frame" x="1" y="1" width={width - 2} height={height - 2} rx="12" />
        {projection.cells.map(([x, y]) => (
          <rect
            className="projection-cell"
            key={`${x}-${y}`}
            x={padding + x * cellSize}
            y={padding + (projection.height - y - 1) * cellSize}
            width={cellSize - 3}
            height={cellSize - 3}
            rx="5"
          />
        ))}
      </svg>
    </button>
  )
}
