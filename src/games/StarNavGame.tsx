import { Line, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import type { CompletionResult, LevelDefinition, StarNavSceneConfig, Vec3 } from '../types'
import {
  addVec,
  calculateScore,
  containsVec,
  inBounds,
  starsForScore,
  toScenePosition,
  vecKey,
} from '../lib/geometry'
import { NebulaLights } from '../components/ScenePrimitives'

interface GameProps {
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}

const moves: { label: string; delta: Vec3 }[] = [
  { label: '+X 东', delta: [1, 0, 0] },
  { label: '-X 西', delta: [-1, 0, 0] },
  { label: '+Y 升', delta: [0, 1, 0] },
  { label: '-Y 降', delta: [0, -1, 0] },
  { label: '+Z 深', delta: [0, 0, 1] },
  { label: '-Z 近', delta: [0, 0, -1] },
]

export function StarNavGame({ level, bestScore, onComplete }: GameProps) {
  const config = level.sceneConfig as StarNavSceneConfig
  const [path, setPath] = useState<Vec3[]>([config.start])
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [startedAt] = useState(() => Date.now())
  const [message, setMessage] = useState('输入三维移动指令，规划一条不碰障碍的航线。')
  const [result, setResult] = useState<CompletionResult | null>(null)
  const current = path[path.length - 1]

  function command(delta: Vec3) {
    if (result) return

    const next = addVec(current, delta)
    if (!inBounds(next, config.bounds)) {
      setAttempts((value) => value + 1)
      setMessage('越界了。这个方向会飞出训练空间。')
      return
    }

    if (containsVec(config.obstacles, next)) {
      setAttempts((value) => value + 1)
      setMessage('碰到碎星障碍，换一条路径。')
      return
    }

    if (path.length - 1 >= config.moveLimit) {
      setAttempts((value) => value + 1)
      setMessage('燃料用尽，重置航线后重新规划。')
      return
    }

    const nextPath = [...path, next]
    setPath(nextPath)
    setMessage(`当前坐标：(${next.join(', ')})`)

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
      setMessage('跃迁成功，航线命中目标坐标。')
      onComplete(completion)
    }
  }

  function reset() {
    setPath([config.start])
    setAttempts(0)
    setHints(0)
    setMessage('航线已清空，重新判断坐标方向。')
    setResult(null)
  }

  function revealHint() {
    if (result) return

    setHints((value) => value + 1)
    setMessage(level.hint)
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
          <p className="eyebrow">飞船坐标</p>
          <h3>({current.join(', ')})</h3>
        </div>
        <p className="objective">{level.objective}</p>

        <div className="nav-readout">
          <span>目标 ({config.target.join(', ')})</span>
          <span>燃料 {Math.max(0, config.moveLimit - (path.length - 1))}</span>
          <span>障碍 {config.obstacles.length}</span>
        </div>

        <div className="move-grid">
          {moves.map((move) => (
            <button
              type="button"
              className="move-button"
              key={move.label}
              onClick={() => command(move.delta)}
            >
              {move.label}
            </button>
          ))}
        </div>

        <div className="game-status">
          <p>{message}</p>
          <div className="stat-strip">
            <span>步数 {path.length - 1}</span>
            <span>尝试 {attempts}</span>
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
            重置航线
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
