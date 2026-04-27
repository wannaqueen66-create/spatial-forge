import type { LevelDefinition, ModuleMeta } from '../types'

export const moduleMeta: ModuleMeta[] = [
  {
    id: 'build-lab',
    title: {
      zh: '空间拼装实验室',
      en: 'Spatial Build Lab',
    },
    kicker: 'Build Lab',
    subtitle: {
      zh: '旋转、投影、拼装一组发光体素结构。',
      en: 'Rotate, project, and assemble glowing voxel structures.',
    },
    focus: {
      zh: '心智旋转 / 空间组合',
      en: 'Mental rotation / Spatial composition',
    },
    icon: '⬡',
    gradient: 'linear-gradient(135deg, #21f5ff, #5f7cff)',
  },
  {
    id: 'star-nav',
    title: {
      zh: '星际导航谜题',
      en: 'Star Navigation Puzzle',
    },
    kicker: 'Star Nav',
    subtitle: {
      zh: '在三维坐标中规划飞船路径，避开空间障碍。',
      en: 'Plan a ship route through 3D coordinates while avoiding obstacles.',
    },
    focus: {
      zh: '三维坐标 / 路径推理',
      en: '3D coordinates / Route reasoning',
    },
    icon: '✦',
    gradient: 'linear-gradient(135deg, #ffcc4d, #ff5e8a)',
  },
  {
    id: 'perspective-studio',
    title: {
      zh: '建筑透视工坊',
      en: 'Perspective Studio',
    },
    kicker: 'Perspective',
    subtitle: {
      zh: '切换观察角度，匹配俯视、正视与侧视投影。',
      en: 'Switch viewpoints and match top, front, and side projections.',
    },
    focus: {
      zh: '视角转换 / 投影判断',
      en: 'View switching / Projection judgment',
    },
    icon: '▣',
    gradient: 'linear-gradient(135deg, #9cff6a, #1bd6a4)',
  },
]

export const levels: LevelDefinition[] = [
  {
    id: 'build-01',
    moduleId: 'build-lab',
    title: { zh: '三块 L 形', en: 'Three-Block L' },
    difficulty: 'starter',
    objective: {
      zh: '在网格中点亮 3 个体素，拼出目标投影对应的 L 形结构。',
      en: 'Light 3 voxels in the grid to build the L shape shown by the target projection.',
    },
    hint: {
      zh: '先从底层两个相邻方块开始，再向上补一个转角。',
      en: 'Start with two adjacent blocks on the base, then add one block upward at the corner.',
    },
    successCondition: {
      zh: '选中的体素坐标必须和目标结构完全一致。',
      en: 'The selected voxel coordinates must exactly match the target structure.',
    },
    sceneConfig: {
      kind: 'build',
      gridSize: [3, 3, 3],
      targetView: 'front',
      solutionBlocks: [
        [0, 0, 1],
        [1, 0, 1],
        [0, 1, 1],
      ],
    },
  },
  {
    id: 'build-02',
    moduleId: 'build-lab',
    title: { zh: '阶梯斜坡', en: 'Stepped Ramp' },
    difficulty: 'starter',
    objective: {
      zh: '用 4 个体素做出从左到右升高的空间阶梯。',
      en: 'Use 4 voxels to create a spatial stair that rises from left to right.',
    },
    hint: {
      zh: '正视图像阶梯，俯视图只有一条短折线。',
      en: 'The front view looks like stairs; the top view is only a short bent line.',
    },
    successCondition: {
      zh: '体素必须形成连续上升的阶梯。',
      en: 'The voxels must form a continuous rising stair.',
    },
    sceneConfig: {
      kind: 'build',
      gridSize: [3, 3, 3],
      targetView: 'front',
      solutionBlocks: [
        [0, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [2, 1, 1],
      ],
    },
  },
  {
    id: 'build-03',
    moduleId: 'build-lab',
    title: { zh: '悬臂平台', en: 'Cantilever Platform' },
    difficulty: 'focus',
    objective: {
      zh: '拼出一个底座加悬臂的平台，理解支撑与伸出关系。',
      en: 'Build a platform with a base and cantilever to reason about support and overhang.',
    },
    hint: {
      zh: '底座在中间，悬臂向右侧伸出，最高处不是中心。',
      en: 'The base sits in the middle, the overhang extends right, and the highest point is off-center.',
    },
    successCondition: {
      zh: '5 个体素的支撑、转角和悬臂位置全部正确。',
      en: 'All 5 support, corner, and overhang voxels must be in the correct positions.',
    },
    sceneConfig: {
      kind: 'build',
      gridSize: [3, 3, 3],
      targetView: 'right',
      solutionBlocks: [
        [1, 0, 0],
        [1, 0, 1],
        [1, 1, 1],
        [2, 1, 1],
        [2, 1, 2],
      ],
    },
  },
  {
    id: 'build-04',
    moduleId: 'build-lab',
    title: { zh: '双层拐角', en: 'Two-Level Corner' },
    difficulty: 'focus',
    objective: {
      zh: '在两个高度层里拼出互相错开的拐角结构。',
      en: 'Build offset corner structures across two height layers.',
    },
    hint: {
      zh: '底层像短 L，上层在 L 的端点继续转向。',
      en: 'The base layer is a short L; the upper layer turns again at the end of that L.',
    },
    successCondition: {
      zh: '6 个体素需要同时满足俯视和正视关系。',
      en: 'The 6 voxels must satisfy both top-view and front-view relationships.',
    },
    sceneConfig: {
      kind: 'build',
      gridSize: [3, 3, 3],
      targetView: 'top',
      solutionBlocks: [
        [0, 0, 0],
        [1, 0, 0],
        [1, 0, 1],
        [1, 1, 1],
        [2, 1, 1],
        [2, 1, 2],
      ],
    },
  },
  {
    id: 'build-05',
    moduleId: 'build-lab',
    title: { zh: '空间闪电', en: 'Spatial Lightning' },
    difficulty: 'master',
    objective: {
      zh: '拼出跨越三层的闪电形结构，考验多角度想象。',
      en: 'Build a lightning-shaped structure across three layers to test multi-view imagination.',
    },
    hint: {
      zh: '从左前方出发，每升一层就向另一个方向折一次。',
      en: 'Start from the front-left, and bend in a new direction whenever you rise a layer.',
    },
    successCondition: {
      zh: '7 个体素必须组成连续、错层的折线。',
      en: 'The 7 voxels must form a continuous bent line across offset layers.',
    },
    sceneConfig: {
      kind: 'build',
      gridSize: [3, 3, 3],
      targetView: 'top',
      solutionBlocks: [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0],
        [1, 1, 1],
        [2, 1, 1],
        [2, 2, 1],
        [2, 2, 2],
      ],
    },
  },
  {
    id: 'nav-01',
    moduleId: 'star-nav',
    title: { zh: '第一段跃迁', en: 'First Jump' },
    difficulty: 'starter',
    objective: {
      zh: '用三维方向按钮把飞船送到蓝色目标点。',
      en: 'Use 3D direction commands to send the ship to the blue target.',
    },
    hint: {
      zh: '先沿 X 轴前进，再沿 Z 轴靠近目标。',
      en: 'Move along the X axis first, then adjust along the Z axis.',
    },
    successCondition: {
      zh: '飞船到达目标坐标，且不碰到障碍。',
      en: 'The ship must reach the target coordinate without hitting obstacles.',
    },
    sceneConfig: {
      kind: 'nav',
      bounds: [4, 3, 4],
      start: [0, 0, 0],
      target: [3, 0, 2],
      obstacles: [
        [1, 0, 1],
        [2, 0, 1],
      ],
      moveLimit: 7,
    },
  },
  {
    id: 'nav-02',
    moduleId: 'star-nav',
    title: { zh: '绕开碎星带', en: 'Debris Belt Detour' },
    difficulty: 'starter',
    objective: {
      zh: '绕过中间的碎星障碍，在步数内抵达目标。',
      en: 'Route around the central debris obstacles and reach the target within the move limit.',
    },
    hint: {
      zh: '不要从中央穿过，沿边缘走会更稳定。',
      en: 'Do not cut through the center. Traveling along the edge is safer.',
    },
    successCondition: {
      zh: '路径不能进入任意障碍坐标。',
      en: 'The route must never enter an obstacle coordinate.',
    },
    sceneConfig: {
      kind: 'nav',
      bounds: [4, 3, 4],
      start: [0, 0, 3],
      target: [3, 0, 0],
      obstacles: [
        [1, 0, 2],
        [2, 0, 2],
        [2, 0, 1],
      ],
      moveLimit: 8,
    },
  },
  {
    id: 'nav-03',
    moduleId: 'star-nav',
    title: { zh: '垂直升轨', en: 'Vertical Orbit' },
    difficulty: 'focus',
    objective: {
      zh: '目标在上层空间，路径需要包含垂直移动。',
      en: 'The target is on an upper layer, so the route must include vertical movement.',
    },
    hint: {
      zh: '先升到第二层，再横向移动，最后调整深度。',
      en: 'Rise to the second layer first, move sideways, then adjust depth.',
    },
    successCondition: {
      zh: '最终坐标与目标完全一致。',
      en: 'The final coordinate must exactly match the target.',
    },
    sceneConfig: {
      kind: 'nav',
      bounds: [4, 3, 4],
      start: [0, 0, 0],
      target: [3, 2, 3],
      obstacles: [
        [1, 0, 0],
        [1, 1, 1],
        [2, 1, 2],
        [3, 1, 2],
      ],
      moveLimit: 10,
    },
  },
  {
    id: 'nav-04',
    moduleId: 'star-nav',
    title: { zh: '折返航线', en: 'Return Route' },
    difficulty: 'focus',
    objective: {
      zh: '在上下层之间折返，穿过唯一安全通道。',
      en: 'Move between layers and pass through the only safe corridor.',
    },
    hint: {
      zh: '中间层是通道，不要一直贴着底层走。',
      en: 'The middle layer is the corridor. Do not stay on the bottom layer the whole time.',
    },
    successCondition: {
      zh: '不超出燃料限制并到达目标。',
      en: 'Reach the target without exceeding the fuel limit.',
    },
    sceneConfig: {
      kind: 'nav',
      bounds: [5, 3, 4],
      start: [0, 0, 1],
      target: [4, 1, 3],
      obstacles: [
        [1, 0, 1],
        [2, 0, 1],
        [2, 1, 2],
        [3, 0, 2],
        [3, 1, 1],
      ],
      moveLimit: 11,
    },
  },
  {
    id: 'nav-05',
    moduleId: 'star-nav',
    title: { zh: '三维迷航', en: '3D Deep Route' },
    difficulty: 'master',
    objective: {
      zh: '综合使用 X/Y/Z 三个方向，在复杂障碍中规划最短航线。',
      en: 'Use all X/Y/Z directions to plan a route through complex obstacles.',
    },
    hint: {
      zh: '先把高度切到上层，避开底层密集障碍后再下降。',
      en: 'Move up first, avoid the dense bottom obstacles, then descend.',
    },
    successCondition: {
      zh: '路径合法、步数不超过限制、最终命中目标。',
      en: 'The route must be legal, stay within the move limit, and end on the target.',
    },
    sceneConfig: {
      kind: 'nav',
      bounds: [5, 3, 5],
      start: [0, 0, 0],
      target: [4, 0, 4],
      obstacles: [
        [1, 0, 0],
        [1, 0, 1],
        [2, 0, 1],
        [2, 1, 2],
        [3, 1, 2],
        [3, 0, 3],
        [4, 1, 3],
      ],
      moveLimit: 13,
    },
  },
  {
    id: 'perspective-01',
    moduleId: 'perspective-studio',
    title: { zh: '识别俯视图', en: 'Find the Top View' },
    difficulty: 'starter',
    objective: {
      zh: '观察 3D 积木建筑，选出从上方看到的轮廓。',
      en: 'Observe the 3D block structure and choose the outline seen from above.',
    },
    hint: {
      zh: '俯视图只关心 X 和 Z 的占位，不显示高度。',
      en: 'The top view only cares about X and Z occupancy; it does not show height.',
    },
    successCondition: {
      zh: '选择与目标视角一致的投影卡片。',
      en: 'Choose the projection card that matches the target viewpoint.',
    },
    sceneConfig: {
      kind: 'perspective',
      prompt: {
        zh: '哪张卡片是从顶部俯视看到的轮廓？',
        en: 'Which card shows the outline from the top?',
      },
      correctView: 'top',
      options: [
        { id: 'A', view: 'front' },
        { id: 'B', view: 'top' },
        { id: 'C', view: 'right' },
      ],
      blocks: [
        [0, 0, 0],
        [1, 0, 0],
        [1, 0, 1],
        [1, 1, 1],
      ],
    },
  },
  {
    id: 'perspective-02',
    moduleId: 'perspective-studio',
    title: { zh: '正面轮廓', en: 'Front Outline' },
    difficulty: 'starter',
    objective: {
      zh: '匹配建筑从正面观察时的高度轮廓。',
      en: 'Match the height outline seen from the front.',
    },
    hint: {
      zh: '正视图会压缩深度，只留下横向位置和高度。',
      en: 'The front view compresses depth and keeps only horizontal position and height.',
    },
    successCondition: {
      zh: '选中正确正视投影。',
      en: 'Select the correct front projection.',
    },
    sceneConfig: {
      kind: 'perspective',
      prompt: {
        zh: '从正面看，哪个轮廓是正确的？',
        en: 'Viewed from the front, which outline is correct?',
      },
      correctView: 'front',
      options: [
        { id: 'A', view: 'right' },
        { id: 'B', view: 'front' },
        { id: 'C', view: 'top' },
      ],
      blocks: [
        [0, 0, 0],
        [0, 1, 0],
        [1, 0, 0],
        [2, 0, 1],
        [2, 1, 1],
      ],
    },
  },
  {
    id: 'perspective-03',
    moduleId: 'perspective-studio',
    title: { zh: '右侧遮挡', en: 'Right-Side Overlap' },
    difficulty: 'focus',
    objective: {
      zh: '判断右侧视角下哪些高度会重叠。',
      en: 'Judge which heights overlap when viewed from the right side.',
    },
    hint: {
      zh: '右视图会把 X 方向压扁，观察 Z 和高度。',
      en: 'The right view flattens the X direction, so compare Z and height.',
    },
    successCondition: {
      zh: '选择右侧投影对应的卡片。',
      en: 'Choose the card that matches the right-side projection.',
    },
    sceneConfig: {
      kind: 'perspective',
      prompt: {
        zh: '从右侧观察，正确的投影是哪一张？',
        en: 'Viewed from the right side, which projection is correct?',
      },
      correctView: 'right',
      options: [
        { id: 'A', view: 'top' },
        { id: 'B', view: 'right' },
        { id: 'C', view: 'front' },
      ],
      blocks: [
        [0, 0, 0],
        [1, 0, 0],
        [2, 0, 0],
        [2, 1, 0],
        [1, 0, 1],
        [1, 1, 1],
        [0, 0, 2],
      ],
    },
  },
  {
    id: 'perspective-04',
    moduleId: 'perspective-studio',
    title: { zh: '错层塔群', en: 'Offset Towers' },
    difficulty: 'focus',
    objective: {
      zh: '在多组不同高度的塔之间找到目标投影。',
      en: 'Find the target projection among towers with different heights.',
    },
    hint: {
      zh: '先切到目标方向，再忽略被压缩的那个坐标轴。',
      en: 'Switch to the target direction first, then ignore the compressed axis.',
    },
    successCondition: {
      zh: '正确匹配目标投影卡。',
      en: 'Correctly match the target projection card.',
    },
    sceneConfig: {
      kind: 'perspective',
      prompt: {
        zh: '这组错层塔的俯视轮廓是哪一张？',
        en: 'Which card is the top outline of these offset towers?',
      },
      correctView: 'top',
      options: [
        { id: 'A', view: 'top' },
        { id: 'B', view: 'right' },
        { id: 'C', view: 'front' },
      ],
      blocks: [
        [0, 0, 0],
        [0, 1, 0],
        [1, 0, 1],
        [2, 0, 1],
        [2, 1, 1],
        [2, 2, 1],
        [1, 0, 2],
      ],
    },
  },
  {
    id: 'perspective-05',
    moduleId: 'perspective-studio',
    title: { zh: '终局透视', en: 'Final Perspective' },
    difficulty: 'master',
    objective: {
      zh: '综合使用视角切换和轮廓推理，识别复杂结构的目标投影。',
      en: 'Use viewpoint switching and outline reasoning to identify a complex structure projection.',
    },
    hint: {
      zh: '把结构拆成左、中、右三段，再比较每段最高位置。',
      en: 'Break the structure into left, middle, and right parts, then compare each part height.',
    },
    successCondition: {
      zh: '在三张候选投影中选中正确答案。',
      en: 'Select the correct answer from the three projection candidates.',
    },
    sceneConfig: {
      kind: 'perspective',
      prompt: {
        zh: '从正面观察，这个结构的轮廓是哪一张？',
        en: 'Viewed from the front, which card matches this structure?',
      },
      correctView: 'front',
      options: [
        { id: 'A', view: 'right' },
        { id: 'B', view: 'top' },
        { id: 'C', view: 'front' },
      ],
      blocks: [
        [0, 0, 0],
        [0, 1, 0],
        [1, 0, 0],
        [1, 0, 1],
        [1, 1, 1],
        [2, 0, 1],
        [2, 1, 1],
        [2, 2, 1],
        [3, 0, 2],
        [3, 1, 2],
      ],
    },
  },
]
