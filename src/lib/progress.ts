import { useEffect, useState } from 'react'
import { defaultLanguage } from '../i18n'
import type { LevelDefinition, ModuleId, ProgressState } from '../types'

const storageKey = 'spatial-playground-progress-v1'

const defaultProgress: ProgressState = {
  completedLevelIds: [],
  bestScores: {},
  lastModuleId: null,
  soundEnabled: true,
  reducedMotion: false,
  language: defaultLanguage,
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return defaultProgress

    return {
      ...defaultProgress,
      ...JSON.parse(raw),
    }
  } catch {
    return defaultProgress
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(progress))
  }, [progress])

  function completeLevel(level: LevelDefinition, score: number) {
    setProgress((current) => ({
      ...current,
      completedLevelIds: Array.from(
        new Set([...current.completedLevelIds, level.id]),
      ),
      bestScores: {
        ...current.bestScores,
        [level.id]: Math.max(current.bestScores[level.id] ?? 0, score),
      },
      lastModuleId: level.moduleId,
    }))
  }

  function setLastModuleId(moduleId: ModuleId) {
    setProgress((current) => ({
      ...current,
      lastModuleId: moduleId,
    }))
  }

  function updatePreferences(patch: Partial<ProgressState>) {
    setProgress((current) => ({
      ...current,
      ...patch,
    }))
  }

  function resetProgress() {
    setProgress(defaultProgress)
  }

  return {
    progress,
    completeLevel,
    setLastModuleId,
    updatePreferences,
    resetProgress,
  }
}
