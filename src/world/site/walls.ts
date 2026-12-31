import type { Batch } from '../../kit'
import type { P2 } from '../../types'
import { GATE, SHELLS, SOUTH_WALL_Z } from './data'

export const COPING = '#b9b5ab'
export const WALL_HEIGHT = 2.2
/** Nobody can stand on the coping, so the solid part may rise well above it. */
const SOLID_HEIGHT = 12

/** Brick boundary wall with coping and piers. */
export function brickWall(b: Batch, path: readonly P2[], height = WALL_HEIGHT): void {
  for (let i = 0; i + 1 < path.length; i++) {
    const [p, q] = [path[i], path[i + 1]], len = Math.hypot(q[0] - p[0], q[1] - p[1])
    b.at([p[0], 0, p[1]], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      b.box('brick', [len / 2, height / 2, 0], [len, height, 0.24], { omit: 'yYxX' })
      b.box('concrete', [len / 2, height + 0.05, 0], [len + 0.1, 0.1, 0.36], { color: COPING })
      const n = Math.max(1, Math.round(len / 6))
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        b.box('brick', [(len * k) / n, height / 2 + 0.05, 0], [0.42, height + 0.1, 0.42], { omit: 'yY' })
        b.box('concrete', [(len * k) / n, height + 0.17, 0], [0.54, 0.14, 0.54], { color: COPING })
      }
      b.collider([len / 2, SOLID_HEIGHT / 2 - 1, 0], [len + 0.3, SOLID_HEIGHT, 0.3])
    })
  }
}

/** Steel gate leaf between two points: uprights in a frame. Solid when shut across an opening. */
function leaf(b: Batch, p: P2, q: P2, height: number, shut: boolean): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), color = '#4a5056'
  b.at([p[0], 0, p[1]], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
    for (const y of [0.16, height * 0.52, height]) b.box('paint', [len / 2, y, 0], [len, 0.07, 0.05], { color })
    const n = Math.round(len / 0.16)
    for (let k = 0; k <= n; k++) b.box('paint', [(len * k) / n, height / 2 + 0.08, 0], [k % 14 ? 0.022 : 0.07, height - 0.1, k % 14 ? 0.022 : 0.06], { color, omit: 'yY' })
    // A row of diamonds along the middle rail, as on the real leaf.
    for (let k = 0; k < Math.floor(len / 0.6); k++) b.box('paint', [0.3 + k * 0.6, height * 0.52, 0], [0.2, 0.2, 0.03], { rot: [0, 0, Math.PI / 4], color })
    if (shut) b.collider([len / 2, SOLID_HEIGHT / 2 - 1, 0], [len, SOLID_HEIGHT, 0.2])
    else b.collider([len / 2, height / 2, 0], [len, height, 0.1])
  })
}
export function pier(b: Batch, [x, z]: P2, size: number, height: number): void {
  b.box('brick', [x, height / 2, z], [size, height, size], { omit: 'yY', collide: true })
  b.box('concrete', [x, height + 0.08, z], [size + 0.16, 0.16, size + 0.16], { color: COPING })
}
/** A gateway that stays shut: piers, two leaves, and the opening filled. */
function shutGate(b: Batch, p: P2, q: P2): void {
  pier(b, p, 0.8, 2.8)
  pier(b, q, 0.8, 2.8)
  const mid: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  leaf(b, p, mid, 2.1, true)
  leaf(b, mid, q, 2.1, true)
}

/** Wall runs, broken only at gates. */
export const WALL_RUNS: P2[][] = [
  // East side from the south, round the north, down the dividing wall and the west side to the approach road.
  [[116.93, -13.6], [114.5, 60], [113, 168], [113, 193]],
  [[117.02, -20.4], [119, -173], [-74, -173], [-74, -6], [-77, -6], [-77, 184], [-113, 190]],
  [[-113, 198], [-113, 253], [113, 253], [113, 201.2]],
  // The strip behind the dividing wall.
  [[-74, -173], [-107.5, -173], [-107.5, -6], [-77, -6]],
  // Between campus and approach road (east side starts at the guard room so Gate 2's side entry stays open).
  [[-77, SOUTH_WALL_Z], [GATE.x0 - 0.5, SOUTH_WALL_Z]],
  [[SHELLS.gateCabin.x1, SOUTH_WALL_Z], [113, SOUTH_WALL_Z]],
]
/** Shut gates fill every other break in the outer wall: east lane, south-east lane and the road to the highway. */
export const SHUT_GATES: [P2, P2][] = [[[117.02, -20.4], [116.93, -13.6]], [[113, 193], [113, 201.2]], [[-113, 190], [-113, 198]]]

export function buildWalls(b: Batch): void {
  for (const w of WALL_RUNS) brickWall(b, w)
  for (const [p, q] of SHUT_GATES) shutGate(b, p, q)
}
