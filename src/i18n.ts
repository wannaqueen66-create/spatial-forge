import type { Language, LocalizedText, ProjectionView } from './types'

type Dictionary = Record<string, unknown>

export const defaultLanguage: Language = 'zh'

export const viewLabels: Record<Language, Record<ProjectionView, string>> = {
  zh: {
    top: '俯视',
    front: '正视',
    right: '右视',
  },
  en: {
    top: 'Top',
    front: 'Front',
    right: 'Right',
  },
}

export const messages = {
  zh: {
    difficulty: {
      starter: '入门',
      focus: '进阶',
      master: '挑战',
    },
    common: {
      language: 'English',
      loadingModule: '正在加载空间模块...',
      undo: '撤回上一步',
      hint: '提示',
      retry: '重试',
      best: '最佳',
      attempts: '尝试',
      hints: '提示',
      complete: '完成',
      score: '分',
      done: '已通关',
      training: '训练中',
      disabledUndo: '暂无可撤回步骤',
    },
    home: {
      eyebrow: 'Spatial Playground / GitHub Pages Ready',
      title: 'Spatial Forge',
      lede:
        '空间思维游乐场：把空间旋转、三维坐标和投影判断做成三组高可视化挑战。每一关都能拖动观察、即时反馈，并在本地保存进度。',
      continue: '继续挑战',
      startFirst: '从第一关开始',
      totalProgress: '总进度 {percent}%',
      completedCount: '{completed}/{total} 关完成',
      modules: '训练模块',
      moduleCompleted: '{completed}/{total} 已完成',
      enterModule: '进入模块',
      settings: '设置',
      reduceMotion: '降低动态视觉',
      enableMotion: '开启动态视觉',
      resetProgress: '清空本地进度',
      heroVisual: '发光空间几何体',
    },
    module: {
      backHome: '返回首页',
      nextLevel: '下一关',
      levelList: '关卡列表',
      levelCount: 'Level {current} / {total}',
    },
    build: {
      initial: '点亮坐标芯片，或直接点击 3D 网格中的体素。',
      targetProjection: '目标投影',
      projectionTitle: '{view}轮廓',
      coordPicker: '体素坐标选择',
      check: '校准结构',
      wrong:
        '还没有吻合。当前点亮 {current} 个体素，目标需要 {target} 个。',
      success: '结构锁定成功，投影与空间体素完全匹配。',
      reset: '已重置结构，从底层轮廓重新判断。',
      undo: '已撤回上一次体素操作。',
      emptyUndo: '还没有可撤回的体素操作。',
    },
    nav: {
      initial: '输入三维移动指令，规划一条不碰障碍的航线。',
      coordinate: '飞船坐标',
      target: '目标 ({target})',
      fuel: '燃料 {fuel}',
      obstacles: '障碍 {count}',
      steps: '步数',
      resetRoute: '重置航线',
      outOfBounds: '越界了。这个方向会飞出训练空间。',
      hitObstacle: '碰到碎星障碍，换一条路径。',
      noFuel: '燃料用尽，重置航线后重新规划。',
      current: '当前坐标：({coord})',
      success: '跃迁成功，航线命中目标坐标。',
      reset: '航线已清空，重新判断坐标方向。',
      undo: '已撤回上一段航线。',
      emptyUndo: '航线还在起点，暂无可撤回步骤。',
      moveEast: '+X 东',
      moveWest: '-X 西',
      moveUp: '+Y 升',
      moveDown: '-Y 降',
      moveDeep: '+Z 深',
      moveNear: '-Z 近',
    },
    perspective: {
      initial: '先切换视角观察，再选择匹配的投影卡片。',
      title: '投影判断',
      freeOrbit: '自由观察',
      wrong: '这张投影不吻合。换一个视角再比较轮廓。',
      success: '视角匹配成功，空间投影判断正确。',
      reset: '已重置选择，重新观察结构。',
      undo: '已撤回上一次观察或选择。',
      emptyUndo: '暂无可撤回的观察或选择。',
    },
    projection: {
      option: '{label} 投影卡片',
      reference: '{view}投影参考',
    },
  },
  en: {
    difficulty: {
      starter: 'Starter',
      focus: 'Focus',
      master: 'Master',
    },
    common: {
      language: '中文',
      loadingModule: 'Loading spatial module...',
      undo: 'Undo',
      hint: 'Hint',
      retry: 'Retry',
      best: 'Best',
      attempts: 'Attempts',
      hints: 'Hints',
      complete: 'Complete',
      score: 'pts',
      done: 'Cleared',
      training: 'Training',
      disabledUndo: 'Nothing to undo',
    },
    home: {
      eyebrow: 'Spatial Playground / GitHub Pages Ready',
      title: 'Spatial Forge',
      lede:
        'A 3D playground for spatial reasoning: rotate structures, navigate coordinates, and match projections through visual interactive challenges. Every level supports live feedback and local progress.',
      continue: 'Continue',
      startFirst: 'Start from Level 1',
      totalProgress: 'Total progress {percent}%',
      completedCount: '{completed}/{total} levels complete',
      modules: 'Training modules',
      moduleCompleted: '{completed}/{total} complete',
      enterModule: 'Enter module',
      settings: 'Settings',
      reduceMotion: 'Reduce motion',
      enableMotion: 'Enable motion',
      resetProgress: 'Clear local progress',
      heroVisual: 'Glowing spatial geometry',
    },
    module: {
      backHome: 'Home',
      nextLevel: 'Next level',
      levelList: 'Level list',
      levelCount: 'Level {current} / {total}',
    },
    build: {
      initial: 'Light coordinate chips, or click voxels directly in the 3D grid.',
      targetProjection: 'Target projection',
      projectionTitle: '{view} outline',
      coordPicker: 'Voxel coordinate picker',
      check: 'Check structure',
      wrong:
        'Not aligned yet. You selected {current} voxels; the target needs {target}.',
      success: 'Structure locked. The projection and voxel layout match.',
      reset: 'Structure reset. Start again from the base outline.',
      undo: 'Undid the last voxel action.',
      emptyUndo: 'No voxel action to undo yet.',
    },
    nav: {
      initial: 'Enter 3D movement commands and plan a route that avoids obstacles.',
      coordinate: 'Ship coordinate',
      target: 'Target ({target})',
      fuel: 'Fuel {fuel}',
      obstacles: 'Obstacles {count}',
      steps: 'Steps',
      resetRoute: 'Reset route',
      outOfBounds: 'Out of bounds. That direction leaves the training space.',
      hitObstacle: 'You hit a debris obstacle. Choose another path.',
      noFuel: 'Fuel exhausted. Reset the route and plan again.',
      current: 'Current coordinate: ({coord})',
      success: 'Jump complete. The route hit the target coordinate.',
      reset: 'Route cleared. Re-evaluate the coordinate directions.',
      undo: 'Undid the last route segment.',
      emptyUndo: 'The route is still at the start. Nothing to undo.',
      moveEast: '+X East',
      moveWest: '-X West',
      moveUp: '+Y Up',
      moveDown: '-Y Down',
      moveDeep: '+Z Deep',
      moveNear: '-Z Near',
    },
    perspective: {
      initial: 'Switch viewpoints first, then choose the matching projection card.',
      title: 'Projection match',
      freeOrbit: 'Free orbit',
      wrong: 'That projection does not match. Change view and compare again.',
      success: 'View matched. The spatial projection is correct.',
      reset: 'Selection reset. Observe the structure again.',
      undo: 'Undid the last view or choice.',
      emptyUndo: 'No view or choice to undo yet.',
    },
    projection: {
      option: '{label} projection card',
      reference: '{view} projection reference',
    },
  },
} as const

export function t(
  language: Language,
  key: string,
  values: Record<string, string | number> = {},
) {
  const dictionary = messages[language] as Dictionary
  const value = key.split('.').reduce<unknown>((current, part) => {
    if (current && typeof current === 'object' && part in current) {
      return (current as Dictionary)[part]
    }

    return undefined
  }, dictionary)

  const template = typeof value === 'string' ? value : key

  return Object.entries(values).reduce(
    (text, [name, replacement]) =>
      text.replaceAll(`{${name}}`, String(replacement)),
    template,
  )
}

export function localize(text: LocalizedText, language: Language) {
  return text[language] ?? text[defaultLanguage]
}
