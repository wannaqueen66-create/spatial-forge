import { Suspense, lazy, useEffect, useState } from 'react'
import './App.css'
import { levels, moduleMeta } from './data/levels'
import { localize, t } from './i18n'
import { useProgress } from './lib/progress'
import type {
  CompletionResult,
  Language,
  LevelDefinition,
  ModuleId,
  ProgressState,
} from './types'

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

function App() {
  const [route, setRoute] = useState<Route>(parseHashRoute)
  const {
    progress,
    completeLevel,
    setLastModuleId,
    updatePreferences,
    resetProgress,
  } = useProgress()
  const language = progress.language

  useEffect(() => {
    function syncRoute() {
      setRoute(parseHashRoute())
    }

    window.addEventListener('hashchange', syncRoute)
    syncRoute()

    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [route])

  function navigate(hash: string) {
    window.location.hash = hash
  }

  function openModule(moduleId: ModuleId, levelIndex?: number) {
    setLastModuleId(moduleId)
    navigate(moduleHash(moduleId, levelIndex ?? firstIncompleteLevelIndex(moduleId, progress)))
  }

  function toggleLanguage() {
    updatePreferences({ language: language === 'zh' ? 'en' : 'zh' })
  }

  return (
    <div
      className={`app-shell ${progress.reducedMotion ? 'reduced-motion' : ''}`}
      lang={language === 'zh' ? 'zh-CN' : 'en'}
    >
      <div className="cosmic-grid" aria-hidden="true" />
      {route.type === 'home' ? (
        <HomePage
          language={language}
          progress={progress}
          onOpenModule={openModule}
          onReset={resetProgress}
          onToggleLanguage={toggleLanguage}
          onToggleMotion={() =>
            updatePreferences({ reducedMotion: !progress.reducedMotion })
          }
        />
      ) : (
        <ModulePage
          language={language}
          route={route}
          progress={progress}
          onHome={() => navigate('#/')}
          onLevel={(moduleId, levelIndex) => openModule(moduleId, levelIndex)}
          onToggleLanguage={toggleLanguage}
          onComplete={(level, result) => completeLevel(level, result.score)}
        />
      )}
    </div>
  )
}

function HomePage({
  language,
  progress,
  onOpenModule,
  onReset,
  onToggleLanguage,
  onToggleMotion,
}: {
  language: Language
  progress: ProgressState
  onOpenModule: (moduleId: ModuleId, levelIndex?: number) => void
  onReset: () => void
  onToggleLanguage: () => void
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
          <p className="eyebrow">{t(language, 'home.eyebrow')}</p>
          <h1>{t(language, 'home.title')}</h1>
          <p className="hero-lede">{t(language, 'home.lede')}</p>
          <div className="hero-actions">
            <button
              className="primary-action"
              type="button"
              onClick={() => onOpenModule(continueTarget.moduleId, continueTarget.levelIndex)}
            >
              {t(language, 'home.continue')}
            </button>
            <button className="ghost-action" type="button" onClick={() => onOpenModule('build-lab', 0)}>
              {t(language, 'home.startFirst')}
            </button>
          </div>
          <div
            className="progress-orb"
            aria-label={t(language, 'home.totalProgress', {
              percent: completionPercent,
            })}
          >
            <span>{completionPercent}%</span>
            <small>
              {t(language, 'home.completedCount', {
                completed: completedCount,
                total: totalCount,
              })}
            </small>
          </div>
        </div>

        <div className="hero-visual" aria-label={t(language, 'home.heroVisual')}>
          <Suspense fallback={<VisualLoader />}>
            <HeroScene reducedMotion={progress.reducedMotion} />
          </Suspense>
        </div>
      </section>

      <section className="module-grid" aria-label={t(language, 'home.modules')}>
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
                  <h2>{localize(module.title, language)}</h2>
                </div>
              </div>
              <p>{localize(module.subtitle, language)}</p>
              <div className="module-meta">
                <span>{localize(module.focus, language)}</span>
                <span>
                  {t(language, 'home.moduleCompleted', {
                    completed: moduleCompleted,
                    total: moduleLevels.length,
                  })}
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
                {t(language, 'home.enterModule')}
              </button>
            </article>
          )
        })}
      </section>

      <section className="control-dock" aria-label={t(language, 'home.settings')}>
        <button type="button" onClick={onToggleLanguage}>
          {t(language, 'common.language')}
        </button>
        <button type="button" onClick={onToggleMotion}>
          {progress.reducedMotion
            ? t(language, 'home.enableMotion')
            : t(language, 'home.reduceMotion')}
        </button>
        <button type="button" onClick={onReset}>
          {t(language, 'home.resetProgress')}
        </button>
      </section>
    </main>
  )
}

function ModulePage({
  language,
  route,
  progress,
  onHome,
  onLevel,
  onToggleLanguage,
  onComplete,
}: {
  language: Language
  route: Extract<Route, { type: 'module' }>
  progress: ProgressState
  onHome: () => void
  onLevel: (moduleId: ModuleId, levelIndex: number) => void
  onToggleLanguage: () => void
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
          {t(language, 'module.backHome')}
        </button>
        <div>
          <p className="eyebrow">{module.kicker}</p>
          <h1>{localize(module.title, language)}</h1>
          <p>{localize(module.subtitle, language)}</p>
        </div>
        <div className="module-header-actions">
          <button className="ghost-action compact" type="button" onClick={onToggleLanguage}>
            {t(language, 'common.language')}
          </button>
          <button className="primary-action compact" type="button" onClick={goNext}>
            {t(language, 'module.nextLevel')}
          </button>
        </div>
      </header>

      <section className="level-layout">
        <aside className="level-rail" aria-label={t(language, 'module.levelList')}>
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
                <strong>{localize(item.title, language)}</strong>
                <small>
                  {t(language, `difficulty.${item.difficulty}`)}
                  {isDone ? ` / ${score} ${t(language, 'common.score')}` : ''}
                </small>
              </button>
            )
          })}
        </aside>

        <div className="level-main">
          <div className="level-brief">
            <div>
              <p className="eyebrow">
                {t(language, 'module.levelCount', {
                  current: levelIndex + 1,
                  total: moduleLevels.length,
                })}
                {' · '}
                {t(language, `difficulty.${level.difficulty}`)}
              </p>
              <h2>{localize(level.title, language)}</h2>
              <p>{localize(level.successCondition, language)}</p>
            </div>
            <div className="score-badge">
              <span>{completed ? t(language, 'common.done') : t(language, 'common.training')}</span>
              <strong>{bestScore || '--'}</strong>
            </div>
          </div>

          <GameRenderer
            key={level.id}
            language={language}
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
  language,
  level,
  bestScore,
  onComplete,
}: {
  language: Language
  level: LevelDefinition
  bestScore: number
  onComplete: (result: CompletionResult) => void
}) {
  if (level.moduleId === 'build-lab') {
    return (
      <Suspense fallback={<GameLoader language={language} />}>
        <BuildLabGame
          language={language}
          level={level}
          bestScore={bestScore}
          onComplete={onComplete}
        />
      </Suspense>
    )
  }

  if (level.moduleId === 'star-nav') {
    return (
      <Suspense fallback={<GameLoader language={language} />}>
        <StarNavGame
          language={language}
          level={level}
          bestScore={bestScore}
          onComplete={onComplete}
        />
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<GameLoader language={language} />}>
      <PerspectiveGame
        language={language}
        level={level}
        bestScore={bestScore}
        onComplete={onComplete}
      />
    </Suspense>
  )
}

function GameLoader({ language }: { language: Language }) {
  return (
    <div className="game-loader">
      <span />
      <strong>{t(language, 'common.loadingModule')}</strong>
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
