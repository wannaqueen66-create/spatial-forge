import type { ProjectionView, Vec3 } from '../types'

export const viewNames: Record<ProjectionView, string> = {
  top: '俯视',
  front: '正视',
  right: '右视',
}

export function vecKey(vec: Vec3) {
  return vec.join(',')
}

export function sameVecSet(left: Iterable<string>, right: Iterable<Vec3>) {
  const leftSet = new Set(left)
  const rightKeys = Array.from(right).map(vecKey)

  return (
    leftSet.size === rightKeys.length &&
    rightKeys.every((key) => leftSet.has(key))
  )
}

export function containsVec(list: Vec3[], candidate: Vec3) {
  const key = vecKey(candidate)
  return list.some((vec) => vecKey(vec) === key)
}

export function addVec(left: Vec3, right: Vec3): Vec3 {
  return [left[0] + right[0], left[1] + right[1], left[2] + right[2]]
}

export function inBounds(vec: Vec3, bounds: Vec3) {
  return (
    vec[0] >= 0 &&
    vec[1] >= 0 &&
    vec[2] >= 0 &&
    vec[0] < bounds[0] &&
    vec[1] < bounds[1] &&
    vec[2] < bounds[2]
  )
}

export function toScenePosition(vec: Vec3, size: Vec3, scale = 1): Vec3 {
  return [
    (vec[0] - (size[0] - 1) / 2) * scale,
    (vec[1] - (size[1] - 1) / 2) * scale,
    (vec[2] - (size[2] - 1) / 2) * scale,
  ]
}

export function makeGrid(size: Vec3) {
  const cells: Vec3[] = []

  for (let y = 0; y < size[1]; y += 1) {
    for (let z = 0; z < size[2]; z += 1) {
      for (let x = 0; x < size[0]; x += 1) {
        cells.push([x, y, z])
      }
    }
  }

  return cells
}

export function projectBlocks(blocks: Vec3[], view: ProjectionView) {
  const cells = blocks.map(([x, y, z]) => {
    if (view === 'top') return [x, z] as [number, number]
    if (view === 'front') return [x, y] as [number, number]
    return [z, y] as [number, number]
  })
  const unique = Array.from(new Set(cells.map((cell) => cell.join(',')))).map(
    (key) => key.split(',').map(Number) as [number, number],
  )
  const xs = unique.map(([x]) => x)
  const ys = unique.map(([, y]) => y)
  const minX = Math.min(...xs, 0)
  const minY = Math.min(...ys, 0)
  const maxX = Math.max(...xs, 0)
  const maxY = Math.max(...ys, 0)

  return {
    cells: unique.map(([x, y]) => [x - minX, y - minY] as [number, number]),
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  }
}

export function calculateScore({
  attempts,
  hints,
  moves = 0,
  moveLimit = 0,
  startedAt,
}: {
  attempts: number
  hints: number
  moves?: number
  moveLimit?: number
  startedAt: number
}) {
  const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000)
  const moveBonus = moveLimit > 0 ? Math.max(0, moveLimit - moves) * 18 : 0
  const raw = 1000 + moveBonus - attempts * 55 - hints * 120 - elapsedSeconds * 3

  return Math.max(120, Math.min(1000, raw))
}

export function starsForScore(score: number) {
  if (score >= 860) return 3
  if (score >= 640) return 2
  return 1
}
