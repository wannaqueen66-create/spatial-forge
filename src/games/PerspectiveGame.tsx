import { Edges, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { ProjectionCard } from '../components/ProjectionCard'
import { NebulaLights } from '../components/ScenePrimitives'
import { localize, t, viewLabels } from '../i18n'
import {
  calculateScore,
  starsForScore,
  toScenePosition,
  vecKey,
} from '../lib/geometry'
import type {
  CompletionResult,
  Language,
  LevelDefinition,
  PerspectiveSceneConfig,
  ProjectionView,
} from '../types'

interface GameProps {
  language: Language
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}

type CameraPreset = ProjectionView | 'orbit'

type Feedback =
  | { source: 'ui'; key: string; values?: Record<string, string | number> }
  | { source: 'hint' }

interface PerspectiveSnapshot {
  cameraPreset: CameraPreset
  selected: string | null
  attempts: number
  feedback: Feedback
}

export function PerspectiveGame({ language, level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as PerspectiveSceneConfig
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit')
  const [selected, setSelected] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [feedback, setFeedback] = useState<Feedback>({
    source: 'ui',
    key: 'perspective.initial',
  })
  const [history, setHistory] = useState<PerspectiveSnapshot[]>([])
  const [result, setResult] = useState<CompletionResult | null>(null)

  function snapshot(): PerspectiveSnapshot {
    return {
      cameraPreset,
      selected,
      attempts,
      feedback,
    }
  }

  function changeView(view: CameraPreset) {
    if (result || view === cameraPreset) return

    setHistory((current) => [...current, snapshot()])
    setCameraPreset(view)
    setFeedback({ source: 'ui', key: 'perspective.initial' })
  }

  function choose(optionId: string, view: ProjectionView) {
    if (result) return

    setHistory((current) => [...current, snapshot()])
    setSelected(optionId)
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (view !== config.correctView) {
      setFeedback({ source: 'ui', key: 'perspective.wrong' })
      return
    }

    const score = calculateScore({
      attempts: nextAttempts,
      hints,
      startedAt,
    })
    const completion = { score, stars: starsForScore(score) }
    setResult(completion)
    setFeedback({ source: 'ui', key: 'perspective.success' })
    onComplete(completion)
  }

  function undo() {
    if (result) return

    setHistory((current) => {
      const previous = current[current.length - 1]
      if (!previous) {
        setFeedback({ source: 'ui', key: 'perspective.emptyUndo' })
        return current
      }

      setCameraPreset(previous.cameraPreset)
      setSelected(previous.selected)
      setAttempts(previous.attempts)
      setFeedback({ source: 'ui', key: 'perspective.undo' })
      return current.slice(0, -1)
    })
  }

  function revealHint() {
    if (result) return

    setHints((value) => value + 1)
    setFeedback({ source: 'hint' })
  }

  function reset() {
    setSelected(null)
    setAttempts(0)
    setHints(0)
    setHistory([])
    setStartedAt(Date.now())
    setCameraPreset('orbit')
    setFeedback({ source: 'ui', key: 'perspective.reset' })
    setResult(null)
  }

  return (
    <section className="game-card">
      <div className="game-stage">
        <Canvas camera={{ position: [4.8, 3.4, 5.4], fov: 45 }}>
          <NebulaLights />
          <PerspectiveScene config={config} preset={cameraPreset} />
          <OrbitControls enablePan={false} makeDefault />
        </Canvas>
      </div>

      <div className="game-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t(language, 'perspective.title')}</p>
          <h3>{localize(config.prompt, language)}</h3>
        </div>
        <p className="objective">{localize(level.objective, language)}</p>

        <div className="view-switcher">
          {(['orbit', 'top', 'front', 'right'] as CameraPreset[]).map((view) => (
            <button
              type="button"
              className={cameraPreset === view ? 'is-active' : ''}
              key={view}
              onClick={() => changeView(view)}
            >
              {view === 'orbit' ? t(language, 'perspective.freeOrbit') : viewLabels[language][view]}
            </button>
          ))}
        </div>

        <div className="projection-options">
          {config.options.map((option) => (
            <ProjectionCard
              language={language}
              key={option.id}
              blocks={config.blocks}
              view={option.view}
              label={option.id}
              selected={selected === option.id}
              disabled={Boolean(result)}
              onClick={() => choose(option.id, option.view)}
            />
          ))}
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

function PerspectiveScene({
  config,
  preset,
}: {
  config: PerspectiveSceneConfig
  preset: CameraPreset
}) {
  return (
    <group>
      <PerspectiveCameraRig preset={preset} />
      <gridHelper args={[5.5, 11, '#9cff6a', '#243f45']} position={[0, -1.3, 0]} />
      {config.blocks.map((block, index) => (
        <mesh key={`${vecKey(block)}-${index}`} position={toScenePosition(block, [4, 4, 4], 1.02)}>
          <boxGeometry args={[0.86, 0.86, 0.86]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? '#9cff6a' : '#51f6ff'}
            emissive={index % 2 === 0 ? '#37d87d' : '#1599ff'}
            emissiveIntensity={0.42}
            roughness={0.28}
            metalness={0.22}
          />
          <Edges color="#effff2" />
        </mesh>
      ))}
    </group>
  )
}

function PerspectiveCameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree()

  useEffect(() => {
    if (preset === 'top') camera.position.set(0, 7, 0.01)
    if (preset === 'front') camera.position.set(0, 1.6, 7)
    if (preset === 'right') camera.position.set(7, 1.6, 0)
    if (preset === 'orbit') camera.position.set(4.8, 3.4, 5.4)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, preset])

  return null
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
