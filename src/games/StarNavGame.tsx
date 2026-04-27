import { Line, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { NebulaLights } from '../components/ScenePrimitives'
import { localize, t } from '../i18n'
import {
  addVec,
  calculateScore,
  containsVec,
  inBounds,
  starsForScore,
  toScenePosition,
  vecKey,
} from '../lib/geometry'
import type {
  CompletionResult,
  Language,
  LevelDefinition,
  StarNavSceneConfig,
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

const moveDefinitions: { key: string; delta: Vec3 }[] = [
  { key: 'nav.moveEast', delta: [1, 0, 0] },
  { key: 'nav.moveWest', delta: [-1, 0, 0] },
  { key: 'nav.moveUp', delta: [0, 1, 0] },
  { key: 'nav.moveDown', delta: [0, -1, 0] },
  { key: 'nav.moveDeep', delta: [0, 0, 1] },
  { key: 'nav.moveNear', delta: [0, 0, -1] },
]

export function StarNavGame({ language, level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as StarNavSceneConfig
  const [path, setPath] = useState<Vec3[]>([config.start])
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [feedback, setFeedback] = useState<Feedback>({
    source: 'ui',
    key: 'nav.initial',
  })
  const [result, setResult] = useState<CompletionResult | null>(null)
  const current = path[path.length - 1]

  function command(delta: Vec3) {
    if (result) return

    const next = addVec(current, delta)
    if (!inBounds(next, config.bounds)) {
      setAttempts((value) => value + 1)
      setFeedback({ source: 'ui', key: 'nav.outOfBounds' })
      return
    }

    if (containsVec(config.obstacles, next)) {
      setAttempts((value) => value + 1)
      setFeedback({ source: 'ui', key: 'nav.hitObstacle' })
      return
    }

    if (path.length - 1 >= config.moveLimit) {
      setAttempts((value) => value + 1)
      setFeedback({ source: 'ui', key: 'nav.noFuel' })
      return
    }

    const nextPath = [...path, next]
    setPath(nextPath)
    setFeedback({
      source: 'ui',
      key: 'nav.current',
      values: { coord: next.join(', ') },
    })

    if (vecKey(next) === vecKey(config.target)) {
      const nextAttempts = attempts + 1
      setAttempts(nextAttempts)
      const score = calculateScore({
        attempts: nextAttempts,
        hints,
        moves: nextPath.length - 1,
        moveLimit: config.moveLimit,
        startedAt,
      })
      const completion = { score, stars: starsForScore(score) }
      setResult(completion)
      setFeedback({ source: 'ui', key: 'nav.success' })
      onComplete(completion)
    }
  }

  function undo() {
    if (result) return

    if (path.length <= 1) {
      setFeedback({ source: 'ui', key: 'nav.emptyUndo' })
      return
    }

    const nextPath = path.slice(0, -1)
    const restored = nextPath[nextPath.length - 1]
    setPath(nextPath)
    setFeedback({
      source: 'ui',
      key: 'nav.current',
      values: { coord: restored.join(', ') },
    })
  }

  function reset() {
    setPath([config.start])
    setAttempts(0)
    setHints(0)
    setStartedAt(Date.now())
    setFeedback({ source: 'ui', key: 'nav.reset' })
    setResult(null)
  }

  function revealHint() {
    if (result) return

    setHints((value) => value + 1)
    setFeedback({ source: 'hint' })
  }

  return (
    <section className="game-card">
      <div className="game-stage">
        <Canvas camera={{ position: [5, 4, 6], fov: 48 }}>
          <NebulaLights />
          <StarNavScene config={config} path={path} />
          <OrbitControls enablePan={false} makeDefault />
        </Canvas>
      </div>

      <div className="game-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t(language, 'nav.coordinate')}</p>
          <h3>({current.join(', ')})</h3>
        </div>
        <p className="objective">{localize(level.objective, language)}</p>

        <div className="nav-readout">
          <span>{t(language, 'nav.target', { target: config.target.join(', ') })}</span>
          <span>{t(language, 'nav.fuel', { fuel: Math.max(0, config.moveLimit - (path.length - 1)) })}</span>
          <span>{t(language, 'nav.obstacles', { count: config.obstacles.length })}</span>
        </div>

        <div className="move-grid">
          {moveDefinitions.map((move) => (
            <button
              type="button"
              className="move-button"
              key={move.key}
              onClick={() => command(move.delta)}
            >
              {t(language, move.key)}
            </button>
          ))}
        </div>

        <GameStatus
          language={language}
          level={level}
          feedback={feedback}
          steps={path.length - 1}
          attempts={attempts}
          bestScore={bestScore}
          result={result}
        />

        <div className="action-row">
          <button className="ghost-action" type="button" onClick={revealHint}>
            {t(language, 'common.hint')}
          </button>
          <button
            className="ghost-action"
            type="button"
            onClick={undo}
            disabled={path.length <= 1 || Boolean(result)}
            title={path.length <= 1 ? t(language, 'common.disabledUndo') : undefined}
          >
            {t(language, 'common.undo')}
          </button>
          <button className="ghost-action" type="button" onClick={reset}>
            {t(language, 'nav.resetRoute')}
          </button>
        </div>
      </div>
    </section>
  )
}

function StarNavScene({
  config,
  path,
}: {
  config: StarNavSceneConfig
  path: Vec3[]
}) {
  const current = path[path.length - 1]
  const pathPoints = path.map((point) => toScenePosition(point, config.bounds, 1.05))

  return (
    <group>
      <gridHelper args={[5.5, 11, '#ffd166', '#273563']} position={[0, -1.6, 0]} />
      {config.obstacles.map((obstacle) => (
        <mesh key={vecKey(obstacle)} position={toScenePosition(obstacle, config.bounds, 1.05)}>
          <dodecahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial
            color="#ff5e8a"
            emissive="#ff3366"
            emissiveIntensity={0.7}
            roughness={0.3}
            metalness={0.25}
          />
        </mesh>
      ))}
      <mesh position={toScenePosition(config.start, config.bounds, 1.05)}>
        <sphereGeometry args={[0.22, 18, 18]} />
        <meshStandardMaterial color="#ffffff" emissive="#99f7ff" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={toScenePosition(config.target, config.bounds, 1.05)}>
        <torusKnotGeometry args={[0.27, 0.08, 70, 8]} />
        <meshStandardMaterial color="#51f6ff" emissive="#21c8ff" emissiveIntensity={0.9} />
      </mesh>
      <Line points={pathPoints} color="#ffe08a" lineWidth={4} transparent opacity={0.85} />
      <mesh position={toScenePosition(current, config.bounds, 1.05)} rotation={[0.7, 0.2, -0.6]}>
        <coneGeometry args={[0.26, 0.72, 4]} />
        <meshStandardMaterial color="#ffcc4d" emissive="#ff8b3d" emissiveIntensity={0.75} />
      </mesh>
    </group>
  )
}

function GameStatus({
  language,
  level,
  feedback,
  steps,
  attempts,
  bestScore,
  result,
}: {
  language: Language
  level: LevelDefinition
  feedback: Feedback
  steps: number
  attempts: number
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
        <span>{t(language, 'nav.steps')} {steps}</span>
        <span>{t(language, 'common.attempts')} {attempts}</span>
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
