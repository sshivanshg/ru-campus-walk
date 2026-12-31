import { rng } from '../../kit'
import type { P2 } from '../../types'
import {
  BASKETBALL, BOUNDARY, COURTS_PAD, COURT_RECTS, COURT_STEPS, COURT_Y, COURT_TREADS, COVERED_RECTS, FLAG_COURT, FOOTBALL, FOUNTAIN_ARC, GATE, GATE_PLATFORM_RECTS, GATE_PLATFORM_Y, ISLAND, OUTER_ROADS, PARKING,
  POOL_PIT, PRACTICE, RAMP, ROADS, SAND, SHELLS, SOUTH_WALL_Z, TENNIS, VOLLEY_SAND, poly, rect, type Rect,
} from './data'
import { rails, ribbon, smooth, type Layer } from './partition'

type Tint = Layer['color']
const GREY: Tint = [0.92, 1.08, 1.13] // cools the pink block paving down to the grey of the approach road and paths
const RED: Tint = [0.98, 0.62, 0.55]
const LAWN: Tint = [0.76, 1.06, 0.6]
const ROUGH: Tint = [1.05, 0.98, 0.8]
const SOIL: Tint = '#a08a72'
const PLANTED: Tint = '#8f7a62'

const soft = (area: Rect | readonly P2[], mat: string, color?: Tint): Layer => ({ poly: 'x0' in area ? poly(area) : area, mat, color, kind: 'soft' })
const hard = (area: Rect | readonly P2[], mat: string, o: Partial<Layer> = {}): Layer => ({ poly: 'x0' in area ? poly(area) : area, mat, kind: 'hard', ...o })
const road = ({ width, path }: { width: number; path: P2[] }, color?: Tint, o: Partial<Layer> = {}) => ribbon(smooth(path), width, { mat: 'road', color, kind: 'hard', ...o })
/** Where the paving texture has its grey cross-band, in metres along each 6 m. */
const BAND = { period: 6, from: 5.42, to: 5.98 }
/** Grey road whose cross-bands are red, with a red line along each side. */
function redBanded({ width, path }: { width: number; path: P2[] }): Layer[] {
  const p = smooth(path), out = ribbon(p, width, { mat: 'road', color: GREY, kind: 'hard' }), { left, right } = rails(p, width - 0.9), red = { mat: 'road', color: RED, kind: 'hard', flush: true } as const
  // Shifted half a period, the red strips show plain blocks and hide the grey band underneath.
  for (const side of [left, right]) out.push(...ribbon(side, 0.3, red))
  let gone = 0
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, h = width / 2, from = gone
    const at = (t: number, s: number): P2 => [a[0] + dx * t - dz * s, a[1] + dz * t + dx * s]
    for (let v = Math.floor(gone / BAND.period) * BAND.period; v < gone + len; v += BAND.period) {
      const t0 = Math.max(0, v + BAND.from - gone), t1 = Math.min(len, v + BAND.to - gone)
      if (t1 - t0 < 0.05) continue
      out.push({ ...red, poly: [at(t0, -h), at(t1, -h), at(t1, h), at(t0, h)], uv: (x, z) => [(x - a[0]) * -dz + (z - a[1]) * dx + h, from + 3 + (x - a[0]) * dx + (z - a[1]) * dz] })
    }
    gone += len
  }
  return out
}
/** Dark stripes of the approach paving run east-west here. */
const crossways = (x: number, z: number) => [z, x] as const

export const DRIVE = smooth(ROADS.mainDrive.path)
const driveRails = rails(DRIVE, ROADS.mainDrive.width)
/** x of the drive's west or east edge at a given z. */
export function driveEdge(z: number, side: 'w' | 'e'): number {
  const r = side === 'w' ? driveRails.left : driveRails.right
  for (let i = 0; i + 1 < r.length; i++) {
    const [a, b] = [r[i], r[i + 1]]
    if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])
  }
  return r[z > 0 ? 0 : r.length - 1][0]
}

/** The striped V between the drive and the canopy. The first list is its north edge, the second its south edge. */
export const FORECOURT_N = smooth([[46, 84], [43.6, 88.6], [40.6, 94.8], [36.6, 102], [32.2, 109.2], [29.5, 111.6]], 2)
export const FORECOURT_S = smooth([[29.5, 123.4], [32.2, 125.8], [36.4, 131.6], [39.8, 137], [42.4, 141.4], [44, 146.2]], 2)
export const ISLAND_EDGE = smooth(ISLAND, 3, true)
export const FOUNTAIN_EDGE = smooth(FOUNTAIN_ARC, 1)

export const PARKING_STRIPS = [rect(47.5, 97, 219.3, 220.7), rect(47.5, 97, 236.3, 237.7)]
export const MEDIANS = [rect(-60, 34, 191.6, 193.4), rect(51.5, 89, 192.6, 194.4)]

/** Surface sizes that fit the mapped courts; the red pad runs on around them. */
export const BASKETBALL_MARGIN: [number, number] = [0.9, 1.1]
export const TENNIS_MARGIN: [number, number] = [3, 1.6]
const around = ([x, z]: P2, along: number, across: number): Rect => rect(x - across / 2, x + across / 2, z - along / 2, z + along / 2)

function fields(): Layer[] {
  const r = rng(29), out: Layer[] = []
  const greens: Tint[] = [[0.8, 0.95, 0.72], [0.9, 1, 0.75], [1, 1.02, 0.78], [0.72, 0.9, 0.7], [1.1, 1.02, 0.7]]
  const parcels = (x0: number, x1: number, z0: number, z1: number) => {
    for (let x = x0; x < x1;) {
      const w = 70 + r() * 60
      for (let z = z0; z < z1;) {
        const d = 60 + r() * 70
        out.push({ poly: poly(rect(x, Math.min(x + w, x1) - 1.8, z, Math.min(z + d, z1) - 1.8)), mat: 'wheat', color: greens[Math.floor(r() * greens.length)], kind: 'far' })
        z += d
      }
      x += w
    }
  }
  parcels(129, 640, -640, 640)
  parcels(-110, 108, 262, 640)
  out.push({ poly: poly(rect(-108, -79.4, 20, 183)), mat: 'wheat', color: greens[1], kind: 'far' })
  return out
}

/** Everything underfoot, lowest priority first. */
export function siteLayers(): Layer[] {
  const out: Layer[] = [
    { poly: poly(rect(-1500, 1500, -1500, 1500)), mat: 'grass', color: [1.02, 0.98, 0.72], kind: 'far' },
    ...fields(),
    ...OUTER_ROADS.flatMap((r) => ribbon(r.path, r.width + 4, { mat: 'earth', color: '#cdbd9e', kind: 'far' })),
    ...OUTER_ROADS.flatMap((r) => ribbon(r.path, r.width, { mat: 'asphalt', kind: 'far' })),
    { poly: BOUNDARY, mat: 'grass', kind: 'soft' },
    // Lawns and bare ground.
    soft(rect(-35, 50, -17, 71), 'grass', LAWN),
    soft(rect(20, 50, 77, 158), 'grass', LAWN),
    soft(rect(56, 111, 60, 166), 'grass', [0.98, 1.02, 0.72]),
    // Trodden earth: the new tower's site and the strip along its hoarding.
    soft([[49, 155.8], [49, 86], [51.4, 79.6], [71.4, 79.6], [71.4, 155.8]], 'earth', '#c9b794'),
    soft(rect(-40, 36, 203, 250), 'grass', LAWN),
    soft(rect(-36, 48, -90, -28), 'grass', ROUGH),
    soft(rect(48, 51, -164, -102), 'grass', ROUGH),
    soft(smooth([[-20, -78], [8, -82], [22, -66], [12, -50], [-16, -48], [-28, -62]], 3, true), 'earth', '#d8c9a8'),
    soft(smooth(SAND, 2, true), 'earth', '#ecd9ae'),
    soft(smooth(poly(VOLLEY_SAND), 2, true), 'earth', '#ecd9ae'),
    soft(smooth([[-16, -8], [-6, -9.6], [6, -8.6], [7.6, -3], [6, 2], [-5, 2.6], [-15, 1.6]], 2, true), 'earth', '#dcc9a2'),
    soft(rect(-105, -81, -138, -64), 'earth'),
    soft(rect(-80, -52, 204, 250), 'earth'),
    soft(PRACTICE, 'earth', '#dcbda8'),
    // Keep continuous campus grass right up to Gate 2's left pillar and main path; run the south-wall soil bed outside the gate zone.
    soft(rect(-77, GATE.x0 - 1.1, 168.1, 169.6), 'earth', SOIL),
    soft(rect(SHELLS.gateCabin.x1, 113, 168.1, 169.6), 'earth', SOIL),
    soft(rect(-76.8, -74.6, -5.8, 167.8), 'earth', SOIL),
    // Lanes and paths.
    ...road(ROADS.annexLane, GREY),
    ...road(ROADS.northLane), ...road(ROADS.westService),
    ...road(ROADS.oldFront, GREY), ...road(ROADS.newFront, GREY), ...road(ROADS.avenueN), ...road(ROADS.linkN), ...road(ROADS.linkM), ...road(ROADS.linkS),
    ...road(ROADS.linkDoor), ...road(ROADS.podiumNorth), ...road(ROADS.crossLawn), ...road(ROADS.crossMid), ...road(ROADS.crossN, GREY), ...road(ROADS.avenue),
    ...road(ROADS.southService),
  ]
  // Where the hostels' doorsteps meet their paths.
  out.push(hard(rect(-57, -42, -25, -22), 'road', { color: GREY }), hard(rect(-49, -43, -137, -125.5), 'road', { color: GREY }), hard(rect(-43.5, -40, -66, -55), 'road', { color: GREY }), hard(rect(-35, -33, 5, 66), 'road', { color: GREY }),
    // R1's own door and the way through under it, both on the west road; the dining hall's south door.
    hard(rect(-64.8, -56.5, 47.4, 52.6), 'road', { color: GREY }), hard(rect(-64.8, -56.5, -5, -1), 'road', { color: GREY }), hard(rect(-43.4, -37.8, 66, 71), 'road', { color: GREY }),
    // From the drive to the gaps in the court fence.
    hard(rect(56, 59.2, 33.2, 36.4), 'road'), hard(rect(56, 59.2, 8.6, 11.8), 'road'),
    // Foot of the court's ramp and steps, through the hedge to the north path.
    hard(rect(-32, COURT_STEPS.x1, 73, 87), 'court'))
  // In front of Learners Arena.
  out.push(hard(rect(55.5, 64.3, -57, -24), 'court'), hard(rect(64.3, 74.6, -57, -55), 'court'))
  out.push(...road(ROADS.mainDriveN), ...road(ROADS.eastLink))
  out.push(hard([...FORECOURT_N, ...FORECOURT_S, [47, 146.2], [47, 84]], 'approach', { uv: crossways }))
  out.push(hard(rect(17.9, 29.6, 110.6, 123.1), 'concrete', { color: '#8d9194' }))
  out.push(...ribbon(DRIVE, ROADS.mainDrive.width, { mat: 'road', kind: 'hard' }))
  // Outside the main gate: grey blocks with red cross-bands and edge lines.
  // The first piece fills the crossing between the two carriageways.
  out.push(hard([[34.5, 184.6], [51, 184.6], [51, 194], [47, 200.4], [34.5, 200.4]], 'road', { color: GREY }), ...road(ROADS.approachW, GREY), ...road(ROADS.approachE, GREY))
  out.push(...redBanded(ROADS.approachS), ...redBanded(ROADS.approachN), ...redBanded({ width: 5.2, path: [[46, 197], [98.5, 197]] }), ...redBanded(ROADS.gateLink))
  // Car park.
  out.push(hard(PARKING, 'road', { color: GREY }), ...road(ROADS.parkingLoop, GREY), hard(rect(42.5, 99, 209, 214), 'road', { color: [0.78, 0.86, 0.88] }), hard(rect(42.5, 99, 225.7, 230.5), 'road', { color: [0.78, 0.86, 0.88] }))
  for (const s of PARKING_STRIPS) out.push(soft(s, 'earth', PLANTED))
  for (const m of MEDIANS) out.push(soft(m, 'earth', PLANTED))
  // Fountain bed, then the striped entry between it and the gate.
  out.push(soft(FOUNTAIN_EDGE, 'earth', PLANTED))
  const patchEast = driveRails.right.filter(([, z]) => z > 142.6 && z < 167.9).reverse()
  out.push(hard([[28.5, 167.2], [28.5, 160.2], [30.5, 158], [42.2, 142.8], [44, 142.5], [driveEdge(142.5, 'e'), 142.5], ...patchEast, [GATE.x1, SOUTH_WALL_Z], [GATE.x0, SOUTH_WALL_Z], [GATE.x0, 167.2]], 'approach', { uv: crossways, flush: true }))
  // Gate 2 side entry, stone path, and guard room sit on a raised +0.16 m black-and-white striped stone platform (aligned flush at x = 50.0 with the main path & pillars);
  // the 9.5 m x 7.0 m curtain plaza north of the guard room stays at ground level (0.00 m), flush with the street (no grass strip).
  out.push(
    hard(rect(50.0, SHELLS.gateCabin.x1, 155.6, 162.6), 'approach', { uv: crossways }),
    ...GATE_PLATFORM_RECTS.map((r) => hard(r, 'approach', { uv: crossways, y: GATE_PLATFORM_Y })),
  )
  out.push(soft(ISLAND_EDGE, 'earth', '#b79c7c'))
  // Raised court between the blocks.
  for (const r of COVERED_RECTS) out.push(hard(r, 'court', { y: -0.2 }))
  for (const r of Object.values(COURT_RECTS)) out.push(hard(r, 'court', { y: COURT_Y }))
  for (const t of COURT_TREADS) out.push(hard(t, 'court', { y: t.y }))
  // The ramp is drawn with the court's own stonework.
  out.push({ poly: poly(RAMP), mat: '', kind: 'none' })
  const [cx, cz] = FLAG_COURT
  out.push({ poly: poly(rect(cx - 2.2, cx + 2.2, cz - 2.2, cz + 2.2)), mat: 'grass', color: LAWN, y: COURT_Y, kind: 'hard' })
  // Sports surfaces: the kit draws each court with its lines, so the ground leaves room.
  out.push(hard(COURTS_PAD, 'acrylic', { color: '#a8586b', flush: true }))
  for (const c of BASKETBALL) out.push({ poly: poly(around(c, 28 + 2 * BASKETBALL_MARGIN[0], 15 + 2 * BASKETBALL_MARGIN[1])), mat: '', kind: 'none' })
  for (const c of TENNIS) out.push({ poly: poly(around(c, 23.77 + 2 * TENNIS_MARGIN[0], 10.97 + 2 * TENNIS_MARGIN[1])), mat: '', kind: 'none' })
  out.push({ poly: poly(around(FOOTBALL, 54, 85)), mat: '', kind: 'none' })
  out.push({ poly: poly(POOL_PIT), mat: '', kind: 'none' })
  return out
}
