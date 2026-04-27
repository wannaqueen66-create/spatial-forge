export type ModuleId = 'build-lab' | 'star-nav' | 'perspective-studio'

export type Difficulty = 'starter' | 'focus' | 'master'

export type Vec3 = [number, number, number]

export type ProjectionView = 'top' | 'front' | 'right'

export type SceneConfig =
  | BuildLabSceneConfig
  | StarNavSceneConfig
  | PerspectiveSceneConfig

export interface ModuleMeta {
  id: ModuleId
  title: string
  kicker: string
  subtitle: string
  focus: string
  icon: string
  gradient: string
}

export interface LevelDefinition {
  id: string
  moduleId: ModuleId
  title: string
  difficulty: Difficulty
  objective: string
  hint: string
  sceneConfig: SceneConfig
  successCondition: string
}

export interface BuildLabSceneConfig {
  kind: 'build'
  gridSize: Vec3
  targetView: ProjectionView
  solutionBlocks: Vec3[]
}

export interface StarNavSceneConfig {
  kind: 'nav'
  bounds: Vec3
  start: Vec3
  target: Vec3
  obstacles: Vec3[]
  moveLimit: number
}

export interface PerspectiveOption {
  id: string
  view: ProjectionView
}

export interface PerspectiveSceneConfig {
  kind: 'perspective'
  blocks: Vec3[]
  correctView: ProjectionView
  options: PerspectiveOption[]
  prompt: string
}

export interface ProgressState {
  completedLevelIds: string[]
  bestScores: Record<string, number>
  lastModuleId: ModuleId | null
  soundEnabled: boolean
  reducedMotion: boolean
}

export interface CompletionResult {
  score: number
  stars: number
}
