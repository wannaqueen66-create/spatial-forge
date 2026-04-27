import { Edges, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { ProjectionCard } from '../components/ProjectionCard'
import { NebulaLights } from '../components/ScenePrimitives'
import { localize, t, viewLabels } from '../i18n'
import {
  calculateScore,
  makeGrid,
  sameVecSet,
  starsForScore,
  toScenePosition,
  vecKey,
} from '../lib/geometry'
import type {
  BuildLabSceneConfig,
  CompletionResult,
  Language,
  LevelDefinition,
  Vec3,
} from '../types'

interface GameProps {
  language: Language
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}

type Feedback =
  | { source: 'ui'; key: string; values?: Record<string, string | number> }
  | { source: 'hint' }

export function BuildLabGame({ language, level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as BuildLabSceneConfig
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set())
  const [history, setHistory] = useState<Set<string>[]>([])
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [feedback, setFeedback] = useState<Feedback>({
    source: 'ui',
    key: 'build.initial',
  })
  const [result, setResult] = useState<CompletionResult | null>(null)
  const grid = makeGrid(config.gridSize)
  const viewName = viewLabels[language][config.targetView]

  function toggleBlock(vec: Vec3) {
    if (result) return

    const next = new Set(selectedKeys)
    const key = vecKey(vec)
    if (next.has(key)) next.delete(key)
    else next.add(key)

    setHistory((current) => [...current, new Set(selectedKeys)])
    setSelectedKeys(next)
    setFeedback({ source: 'ui', key: 'build.initial' })
  }

  function undo() {
    if (result) return

    setHistory((current) => {
      const previous = current[current.length - 1]
      if (!previous) {
        setFeedback({ source: 'ui', key: 'build.emptyUndo' })
        return current
      }

      setSelectedKeys(new Set(previous))
      setFeedback({ source: 'ui', key: 'build.undo' })
      return current.slice(0, -1)
    })
  }

  function checkAnswer() {
    if (result) return

    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (!sameVecSet(selectedKeys, config.solutionBlocks)) {
      setFeedback({
        source: 'ui',
        key: 'build.wrong',
        values: {
          current: selectedKeys.size,
          target: config.solutionBlocks.length,
        },
      })
      return
    }

    const score = calculateScore({
      attempts: nextAttempts,
      hints,
      startedAt,
    })
    const completion = { score, stars: starsForScore(score) }
    setResult(completion)
    setFeedback({ source: 'ui', key: 'build.success' })
    onComplete(completion)
  }

  function reset() {
    setSelectedKeys(new Set())
    setHistory([])
    setAttempts(0)
    setHints(0)
    setStartedAt(Date.now())
    setFeedback({ source: 'ui', key: 'build.reset' })
    setResult(null)
  }

  function revealHint() {
    if (result) return

    setHints((current) => current + 1)
    setFeedback({ source: 'hint' })
  }

  return (
    <section className="game-card">
      <div className="game-stage">
        <Canvas camera={{ position: [4, 4, 5], fov: 45 }}>
          <NebulaLights />
          <BuildScene
            config={config}
            selectedKeys={selectedKeys}
            revealSolution={hints > 0 || Boolean(result)}
            onToggle={toggleBlock}
          />
          <OrbitControls enablePan={false} makeDefault />
        </Canvas>
      </div>

      <div className="game-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t(language, 'build.targetProjection')}</p>
          <h3>{t(language, 'build.projectionTitle', { view: viewName })}</h3>
        </div>
        <ProjectionCard
          language={language}
          blocks={config.solutionBlocks}
          view={config.targetView}
          revealViewName
          disabled
        />
        <p className="objective">{localize(level.objective, language)}</p>

        <div className="coordinate-grid" aria-label={t(language, 'build.coordPicker')}>
          {grid.map((vec) => {
            const key = vecKey(vec)
            const selected = selectedKeys.has(key)

            return (
              <button
                type="button"
                className={`coord-chip ${selected ? 'is-on' : ''}`}
                key={key}
                onClick={() => toggleBlock(vec)}
              >
                {vec.join('')}
              </button>
            )
          })}
        </div>

        <GameStatus
          language={language}
          level={level}
          feedback={feedback}
          attempts={attempts}
          hints={hints}
          bestScore={bestScore}
          result={result}
        />

        <div className="action-row">
          <button className="primary-action" type="button" onClick={checkAnswer}>
            {t(language, 'build.check')}
          </button>
          <button className="ghost-action" type="button" onClick={revealHint}>
            {t(language, 'common.hint')}
          </button>
          <button
            className="ghost-action"
            type="button"
            onClick={undo}
            disabled={history.length === 0 || Boolean(result)}
            title={history.length === 0 ? t(language, 'common.disabledUndo') : undefined}
          >
            {t(language, 'common.undo')}
          </button>
          <button className="ghost-action" type="button" onClick={reset}>
            {t(language, 'common.retry')}
          </button>
        </div>
      </div>
    </section>
  )
}

function BuildScene({
  config,
  selectedKeys,
  revealSolution,
  onToggle,
}: {
  config: BuildLabSceneConfig
  selectedKeys: Set<string>
  revealSolution: boolean
  onToggle: (vec: Vec3) => void
}) {
  const cells = makeGrid(config.gridSize)
  const solutionKeys = new Set(config.solutionBlocks.map(vecKey))

  return (
    <group>
      <gridHelper args={[4.5, 9, '#2af6ff', '#1b2b5f']} position={[0, -1.5, 0]} />
      {cells.map((vec) => {
        const key = vecKey(vec)
        const selected = selectedKeys.has(key)
        const inSolution = solutionKeys.has(key)
        const position = toScenePosition(vec, config.gridSize, 1.05)

        return (
          <mesh
            key={key}
            position={position}
            onClick={(event) => {
              event.stopPropagation()
              onToggle(vec)
            }}
          >
            <boxGeometry args={[0.86, 0.86, 0.86]} />
            <meshStandardMaterial
              color={selected ? '#56f7ff' : inSolution && revealSolution ? '#ffcc4d' : '#15325f'}
              emissive={selected ? '#18a8ff' : inSolution && revealSolution ? '#ff7a3d' : '#061531'}
              emissiveIntensity={selected ? 0.75 : inSolution && revealSolution ? 0.48 : 0.05}
              transparent
              opacity={selected ? 0.92 : inSolution && revealSolution ? 0.36 : 0.08}
              roughness={0.25}
              metalness={0.25}
            />
            <Edges color={selected ? '#dcffff' : '#2af6ff'} />
          </mesh>
        )
      })}
    </group>
  )
}

function GameStatus({
  language,
  level,
  feedback,
  attempts,
  hints,
  bestScore,
  result,
}: {
  language: Language
  level: LevelDefinition
  feedback: Feedback
  attempts: number
  hints: number
  bestScore: number
  result: CompletionResult | null
}) {
  const message =
    feedback.source === 'hint'
      ? localize(level.hint, language)
      : t(language, feedback.key, feedback.values)

  return (
    <div className="game-status">
      <p>{message}</p>
      <div className="stat-strip">
        <span>{t(language, 'common.attempts')} {attempts}</span>
        <span>{t(language, 'common.hints')} {hints}</span>
        <span>{t(language, 'common.best')} {bestScore || '-'}</span>
      </div>
      {result ? (
        <strong>
          {t(language, 'common.complete')}：{result.score} {t(language, 'common.score')} / {'★'.repeat(result.stars)}
        </strong>
      ) : null}
    </div>
  )
}
