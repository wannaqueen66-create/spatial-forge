import { Edges, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import type { BuildLabSceneConfig, CompletionResult, LevelDefinition, Vec3 } from '../types'
import {
  calculateScore,
  makeGrid,
  sameVecSet,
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

export function BuildLabGame({ level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as BuildLabSceneConfig
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set())
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt] = useState(() => Date.now())
  const [message, setMessage] = useState('点亮坐标芯片，或直接点击 3D 网格中的体素。')
  const [result, setResult] = useState<CompletionResult | null>(null)

  function toggleBlock(vec: Vec3) {
    if (result) return

    setSelectedKeys((current) => {
      const next = new Set(current)
      const key = vecKey(vec)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function checkAnswer() {
    if (result) return

    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (!sameVecSet(selectedKeys, config.solutionBlocks)) {
      const targetCount = config.solutionBlocks.length
      setMessage(`还没有吻合。当前点亮 ${selectedKeys.size} 个体素，目标需要 ${targetCount} 个。`)
      return
    }

    const score = calculateScore({
      attempts: nextAttempts,
      hints,
      startedAt,
    })
    const completion = { score, stars: starsForScore(score) }
    setResult(completion)
    setMessage('结构锁定成功，投影与空间体素完全匹配。')
    onComplete(completion)
  }

  function reset() {
    setSelectedKeys(new Set())
    setAttempts(0)
    setHints(0)
    setMessage('已重置结构，从底层轮廓重新判断。')
    setResult(null)
  }

  function revealHint() {
    if (result) return

    setHints((current) => current + 1)
    setMessage(level.hint)
  }

  const grid = makeGrid(config.gridSize)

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
          <p className="eyebrow">目标投影</p>
          <h3>{viewNames[config.targetView]}轮廓</h3>
        </div>
        <ProjectionCard
          blocks={config.solutionBlocks}
          view={config.targetView}
          revealViewName
          disabled
        />
        <p className="objective">{level.objective}</p>

        <div className="coordinate-grid" aria-label="体素坐标选择">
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
          message={message}
          attempts={attempts}
          hints={hints}
          bestScore={bestScore}
          result={result}
        />

        <div className="action-row">
          <button className="primary-action" type="button" onClick={checkAnswer}>
            校准结构
          </button>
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
  message,
  attempts,
  hints,
  bestScore,
  result,
}: {
  message: string
  attempts: number
  hints: number
  bestScore: number
  result: CompletionResult | null
}) {
  return (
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
  )
}
