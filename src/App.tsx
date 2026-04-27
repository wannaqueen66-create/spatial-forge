import { Suspense, lazy, useEffect, useState } from 'react'
import './App.css'
import { levels, moduleMeta } from './data/levels'
import { useProgress } from './lib/progress'
import type { CompletionResult, LevelDefinition, ModuleId, ProgressState } from './types'

const HeroScene = lazy(() =>
  import('./components/HeroScene').then((module) => ({ default: module.HeroScene })),
)
const BuildLabGame = lazy(() =>
  import('./games/BuildLabGame').then((module) => ({ default: module.BuildLabGame })),
)
const StarNavGame = lazy(() =>
  import('./games/StarNavGame').then((module) => ({ default: module.StarNavGame })),
)
const PerspectiveGame = lazy(() =>
  import('./games/PerspectiveGame').then((module) => ({ default: module.PerspectiveGame })),
)

type Route =
  | { type: 'home' }
  | { type: 'module'; moduleId: ModuleId; levelIndex: number }

const difficultyLabels = {
  starter: '入门',
  focus: '进阶',
  master: '挑战',
}

function App() {
  const [route, setRoute] = useState<Route>(parseHashRoute)
  const {
    progress,
    completeLevel,
    setLastModuleId,
    updatePreferences,
    resetProgress,
  } = useProgress()

  useEffect(() => {
    function syncRoute() {
      setRoute(parseHashRoute())
    }

    window.addEventListener('hashchange', syncRoute)
    syncRoute()

    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  function navigate(hash: string) {
    window.location.hash = hash
  }

  function openModule(moduleId: ModuleId, levelIndex?: number) {
    setLastModuleId(moduleId)
    navigate(moduleHash(moduleId, levelIndex ?? firstIncompleteLevelIndex(moduleId, progress)))
  }

  return (
    <div className={`app-shell ${progress.reducedMotion ? 'reduced-motion' : ''}`}>
      <div className="cosmic-grid" aria-hidden="true" />
      {route.type === 'home' ? (
        <HomePage
          progress={progress}
          onOpenModule={openModule}
          onReset={resetProgress}
          onToggleMotion={() =>
            updatePreferences({ reducedMotion: !progress.reducedMotion })
          }
        />
      ) : (
        <ModulePage
          route={route}
          progress={progress}
          onHome={() => navigate('#/')}
          onLevel={(moduleId, levelIndex) => openModule(moduleId, levelIndex)}
          onComplete={(level, result) => completeLevel(level, result.score)}
        />
      )}
    </div>
  )
}

function HomePage({
  progress,
  onOpenModule,
  onReset,
  onToggleMotion,
}: {
  progress: ProgressState
  onOpenModule: (moduleId: ModuleId, levelIndex?: number) => void
  onReset: () => void
  onToggleMotion: () => void
}) {
  const completedCount = levels.filter((level) =>
    progress.completedLevelIds.includes(level.id),
  ).length
  const totalCount = levels.length
  const completionPercent = Math.round((completedCount / totalCount) * 100)
  const continueTarget = getContinueTarget(progress)

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Spatial Playground / GitHub Pages Ready</p>
          <h1>Spatial Forge</h1>
          <p className="hero-lede">
            空间思维游乐场：把空间旋转、三维坐标和投影判断做成三组高可视化挑战。每一关都能拖动观察、即时反馈，并在本地保存进度。
          </p>
          <div className="hero-actions">
            <button
              className="primary-action"
              type="button"
              onClick={() => onOpenModule(continueTarget.moduleId, continueTarget.levelIndex)}
            >
              继续挑战
            </button>
            <button className="ghost-action" type="button" onClick={() => onOpenModule('build-lab', 0)}>
              从第一关开始
            </button>
          </div>
          <div className="progress-orb" aria-label={`总进度 ${completionPercent}%`}>
            <span>{completionPercent}%</span>
            <small>
              {completedCount}/{totalCount} 关完成
            </small>
          </div>
        </div>

        <div className="hero-visual" aria-label="发光空间几何体">
          <Suspense fallback={<VisualLoader />}>
            <HeroScene reducedMotion={progress.reducedMotion} />
          </Suspense>
        </div>
      </section>

      <section className="module-grid" aria-label="训练模块">
        {moduleMeta.map((module) => {
          const moduleLevels = levels.filter((level) => level.moduleId === module.id)
          const moduleCompleted = moduleLevels.filter((level) =>
            progress.completedLevelIds.includes(level.id),
          ).length

          return (
            <article className="module-card" key={module.id}>
              <div className="module-card-top">
                <span className="module-icon" style={{ background: module.gradient }}>
                  {module.icon}
                </span>
                <div>
                  <p className="eyebrow">{module.kicker}</p>
                  <h2>{module.title}</h2>
                </div>
              </div>
              <p>{module.subtitle}</p>
              <div className="module-meta">
                <span>{module.focus}</span>
                <span>
                  {moduleCompleted}/{moduleLevels.length} 已完成
                </span>
              </div>
              <div className="mini-progress">
                <span style={{ width: `${(moduleCompleted / moduleLevels.length) * 100}%` }} />
              </div>
              <button
                className="card-action"
                type="button"
                onClick={() => onOpenModule(module.id)}
              >
                进入模块
              </button>
            </article>
          )
        })}
      </section>

      <section className="control-dock" aria-label="设置">
        <button type="button" onClick={onToggleMotion}>
          {progress.reducedMotion ? '开启动态视觉' : '降低动态视觉'}
        </button>
        <button type="button" onClick={onReset}>
          清空本地进度
        </button>
      </section>
    </main>
  )
}

function ModulePage({
  route,
  progress,
  onHome,
  onLevel,
  onComplete,
}: {
  route: Extract<Route, { type: 'module' }>
  progress: ProgressState
  onHome: () => void
  onLevel: (moduleId: ModuleId, levelIndex: number) => void
  onComplete: (level: LevelDefinition, result: CompletionResult) => void
}) {
  const module = moduleMeta.find((item) => item.id === route.moduleId) ?? moduleMeta[0]
  const moduleLevels = levels.filter((level) => level.moduleId === module.id)
  const levelIndex = Math.min(route.levelIndex, moduleLevels.length - 1)
  const level = moduleLevels[levelIndex]
  const completed = progress.completedLevelIds.includes(level.id)
  const bestScore = progress.bestScores[level.id] ?? 0

  function goNext() {
    const nextIndex = levelIndex + 1
    if (nextIndex < moduleLevels.length) {
      onLevel(module.id, nextIndex)
      return
    }

    const nextModule = moduleMeta[(moduleMeta.findIndex((item) => item.id === module.id) + 1) % moduleMeta.length]
    onLevel(nextModule.id, firstIncompleteLevelIndex(nextModule.id, progress))
  }

  return (
    <main className="module-page">
      <header className="module-header">
        <button className="ghost-action compact" type="button" onClick={onHome}>
          返回首页
        </button>
        <div>
          <p className="eyebrow">{module.kicker}</p>
          <h1>{module.title}</h1>
          <p>{module.subtitle}</p>
        </div>
        <button className="primary-action compact" type="button" onClick={goNext}>
          下一关
        </button>
      </header>

      <section className="level-layout">
        <aside className="level-rail" aria-label="关卡列表">
          {moduleLevels.map((item, index) => {
            const isActive = item.id === level.id
            const isDone = progress.completedLevelIds.includes(item.id)
            const score = progress.bestScores[item.id] ?? 0

            return (
              <button
                type="button"
                className={`level-pill ${isActive ? 'is-active' : ''}`}
                key={item.id}
                onClick={() => onLevel(module.id, index)}
              >
                <span>0{index + 1}</span>
                <strong>{item.title}</strong>
                <small>
                  {difficultyLabels[item.difficulty]} {isDone ? ` / ${score} 分` : ''}
                </small>
              </button>
            )
          })}
        </aside>

        <div className="level-main">
          <div className="level-brief">
            <div>
              <p className="eyebrow">
                Level {levelIndex + 1} / {moduleLevels.length} · {difficultyLabels[level.difficulty]}
              </p>
              <h2>{level.title}</h2>
              <p>{level.successCondition}</p>
            </div>
            <div className="score-badge">
              <span>{completed ? '已通关' : '训练中'}</span>
              <strong>{bestScore || '--'}</strong>
            </div>
          </div>

          <GameRenderer
            key={level.id}
            level={level}
            bestScore={bestScore}
            onComplete={(result) => onComplete(level, result)}
          />
        </div>
      </section>
    </main>
  )
}

function GameRenderer({
  level,
  bestScore,
  onComplete,
}: {
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}) {
  if (level.moduleId === 'build-lab') {
    return (
      <Suspense fallback={<GameLoader />}>
        <BuildLabGame level={level} bestScore={bestScore} onComplete={onComplete} />
      </Suspense>
    )
  }

  if (level.moduleId === 'star-nav') {
    return (
      <Suspense fallback={<GameLoader />}>
        <StarNavGame level={level} bestScore={bestScore} onComplete={onComplete} />
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<GameLoader />}>
      <PerspectiveGame level={level} bestScore={bestScore} onComplete={onComplete} />
    </Suspense>
  )
}

function GameLoader() {
  return (
    <div className="game-loader">
      <span />
      <strong>Loading spatial module...</strong>
    </div>
  )
}

function VisualLoader() {
  return (
    <div className="visual-loader" aria-hidden="true">
      <span />
    </div>
  )
}

function parseHashRoute(): Route {
  const segments = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const maybeModule = segments[1]

  if (segments[0] === 'module' && isModuleId(maybeModule)) {
    const levelIndex = Number.parseInt(segments[3] ?? '0', 10)
    const moduleLevels = levels.filter((level) => level.moduleId === maybeModule)

    return {
      type: 'module',
      moduleId: maybeModule,
      levelIndex: Number.isFinite(levelIndex)
        ? Math.max(0, Math.min(levelIndex, moduleLevels.length - 1))
        : 0,
    }
  }

  return { type: 'home' }
}

function isModuleId(value: string | undefined): value is ModuleId {
  return moduleMeta.some((module) => module.id === value)
}

function moduleHash(moduleId: ModuleId, levelIndex: number) {
  return `#/module/${moduleId}/level/${levelIndex}`
}

function firstIncompleteLevelIndex(moduleId: ModuleId, progress: ProgressState) {
  const moduleLevels = levels.filter((level) => level.moduleId === moduleId)
  const index = moduleLevels.findIndex(
    (level) => !progress.completedLevelIds.includes(level.id),
  )

  return index === -1 ? 0 : index
}

function getContinueTarget(progress: ProgressState) {
  if (progress.lastModuleId) {
    return {
      moduleId: progress.lastModuleId,
      levelIndex: firstIncompleteLevelIndex(progress.lastModuleId, progress),
    }
  }

  const firstIncomplete = levels.find(
    (level) => !progress.completedLevelIds.includes(level.id),
  )

  return {
    moduleId: firstIncomplete?.moduleId ?? 'build-lab',
    levelIndex: firstIncomplete
      ? levels
          .filter((level) => level.moduleId === firstIncomplete.moduleId)
          .findIndex((level) => level.id === firstIncomplete.id)
      : 0,
  }
}

export default App
