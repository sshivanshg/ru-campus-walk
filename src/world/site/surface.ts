import { court, type Batch, type BoxCollider } from '../../kit'
import { POOL } from '../buildings'
import { BASKETBALL, COURT_RECTS, COURT_TREADS, COURT_Y, FOOTBALL, GATE_PLATFORM_RECTS, GATE_PLATFORM_Y, POOL_PIT, TENNIS, type Rect } from './data'
import { BASKETBALL_MARGIN, TENNIS_MARGIN, siteLayers } from './layers'
import { partition, type Border, type Cell } from './partition'

let cached: { cells: Cell[]; borders: Border[] } | undefined
/** The finished ground, cut once per visit. */
export const siteGround = () => (cached ??= partition(siteLayers()))

const slab = (r: Rect, top: number, bottom: number): BoxCollider => ({ p: [(r.x0 + r.x1) / 2, (top + bottom) / 2, (r.z0 + r.z1) / 2], h: [(r.x1 - r.x0) / 2, (top - bottom) / 2, (r.z1 - r.z0) / 2] })
const TILE = 40
/** One rectangle of ground as blocks of at most `TILE` metres that meet edge to edge. */
function tiles({ x0, x1, z0, z1 }: Rect, bottom: number): BoxCollider[] {
  const nx = Math.ceil((x1 - x0) / TILE), nz = Math.ceil((z1 - z0) / TILE), w = (x1 - x0) / nx, d = (z1 - z0) / nz
  return Array.from({ length: nx * nz }, (_, i) => {
    const x = x0 + (i % nx) * w, z = z0 + Math.floor(i / nx) * d
    return slab({ x0: x, x1: x + w, z0: z, z1: z + d }, 0, bottom)
  })
}
/**
 * Solid ground a little past the outer wall, which nobody can cross, with a hole for the swimming pool and a floor of its own as deep as the pool's
 * builders asked for. The blocks must not overlap: with several tops at one height the physics reports slopes that are not there, and a scooter
 * loses speed and hops on a flat road.
 */
export function groundColliders(): BoxCollider[] {
  const { x0, x1, z0, z1 } = POOL_PIT, W = -150, E = 150, N = -210, S = 290, pit = POOL.pit, deep = pit - 1.4
  return [
    ...tiles({ x0: W, x1: E, z0: N, z1: z0 }, deep), ...tiles({ x0: W, x1: E, z0: z1, z1: S }, deep),
    ...tiles({ x0: W, x1: x0, z0, z1 }, deep), ...tiles({ x0: x1, x1: E, z0, z1 }, deep),
    slab({ x0: x0 - 1, x1: x1 + 1, z0: z0 - 1, z1: z1 + 1 }, pit, deep),
    ...Object.values(COURT_RECTS).map((r) => slab(r, COURT_Y, -1)),
    ...COURT_TREADS.map((t) => slab(t, t.y, -1)),
    ...GATE_PLATFORM_RECTS.map((r) => slab(r, GATE_PLATFORM_Y, -1)),
  ]
}

/** Kerbs where paving meets planting, and the small riser round the raised court. */
export function buildEdges(b: Batch, borders: readonly Border[]): void {
  for (const { a, b: c, left, right } of borders) {
    const kinds = [left.kind, right.kind], len = Math.hypot(c[0] - a[0], c[1] - a[1])
    if (kinds.includes('far') || kinds.includes('none') || len < 0.02) continue
    const yl = left.y ?? 0, yr = right.y ?? 0, ry = Math.atan2(a[1] - c[1], c[0] - a[0])
    if (Math.abs(yl - yr) > 0.01) {
      const top = Math.max(yl, yr)
      const [p, q] = yl > yr ? [a, c] : [c, a]
      // Face the lower side: borders in z run south with `left` to the west, borders in x run east with `left` to the north.
      const flip = Math.abs(c[1] - a[1]) > 1e-6 ? [q, p] : [p, q]
      const [u, v] = flip
      b.quad('concrete', [[u[0], 0, u[1]], [v[0], 0, v[1]], [v[0], top, v[1]], [u[0], top, u[1]]], { color: '#a9aba9' })
      continue
    }
    if (left.kind === right.kind || left.flush || right.flush) continue
    b.box('concrete', [(a[0] + c[0]) / 2, 0.03, (a[1] + c[1]) / 2], [len + 0.1, 0.14, 0.15], { rot: [0, ry, 0], color: '#d3cec4', omit: len < 1.5 ? 'yxX' : 'y' })
  }
}

/** Basketball, tennis and football surfaces with their lines. */
export function buildCourts(b: Batch): void {
  for (const [x, z] of BASKETBALL) court(b, 'basketball', [x, 0, z], Math.PI / 2, { margin: BASKETBALL_MARGIN })
  for (const [x, z] of TENNIS) court(b, 'tennis', [x, 0, z], Math.PI / 2, { margin: TENNIS_MARGIN, inner: '#5f9478' })
  // The ground leaves an 85 x 54 m hole, so 2.5 and 2 m of run-off.
  court(b, 'football', [FOOTBALL[0], 0, FOOTBALL[1]], 0, { margin: [2.5, 2], inner: '#dcf0b4', outer: '#e2eec0' })
}
