import { Edges, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import type {
  CompletionResult,
  LevelDefinition,
  PerspectiveSceneConfig,
  ProjectionView,
} from '../types'
import {
  calculateScore,
  starsForScore,
  toScenePosition,
  vecKey,
  viewNames,
} from '../lib/geometry'
import { ProjectionCard } from '../components/ProjectionCard'
import { NebulaLights } from '../components/ScenePrimitives'

interface GameProps {
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}

type CameraPreset = ProjectionView | 'orbit'

export function PerspectiveGame({ level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as PerspectiveSceneConfig
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit')
  const [selected, setSelected] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt] = useState(() => Date.now())
  const [message, setMessage] = useState('先切换视角观察，再选择匹配的投影卡片。')
  const [result, setResult] = useState<CompletionResult | null>(null)

  function choose(optionId: string, view: ProjectionView) {
    if (result) return

    setSelected(optionId)
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (view !== config.correctView) {
      setMessage('这张投影不吻合。换一个视角再比较轮廓。')
      return
    }

    const score = calculateScore({
      attempts: nextAttempts,
      hints,
      startedAt,
    })
    const completion = { score, stars: starsForScore(score) }
    setResult(completion)
    setMessage('视角匹配成功，空间投影判断正确。')
    onComplete(completion)
  }

  function revealHint() {
    if (result) return

    setHints((value) => value + 1)
    setMessage(level.hint)
  }

  function reset() {
    setSelected(null)
    setAttempts(0)
    setHints(0)
    setCameraPreset('orbit')
    setMessage('已重置选择，重新观察结构。')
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
          <p className="eyebrow">投影判断</p>
          <h3>{config.prompt}</h3>
        </div>
        <p className="objective">{level.objective}</p>

        <div className="view-switcher">
          {(['orbit', 'top', 'front', 'right'] as CameraPreset[]).map((view) => (
            <button
              type="button"
              className={cameraPreset === view ? 'is-active' : ''}
              key={view}
              onClick={() => setCameraPreset(view)}
            >
              {view === 'orbit' ? '自由观察' : viewNames[view]}
            </button>
          ))}
        </div>

        <div className="projection-options">
          {config.options.map((option) => (
            <ProjectionCard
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

        <div className="game-status">
          <p>{message}</p>
          <div className="stat-strip">
            <span>尝试 {attempts}</span>
            <span>提示 {hints}</span>
            <span>最佳 {bestScore || '-'}</span>
          </div>
          {result ? (
            <strong>
              完成：{result.score} 分 / {'★'.repeat(result.stars)}
            </strong>
          ) : null}
        </div>

        <div className="action-row">
          <button className="ghost-action" type="button" onClick={revealHint}>
            提示
          </button>
          <button className="ghost-action" type="button" onClick={reset}>
            重试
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
