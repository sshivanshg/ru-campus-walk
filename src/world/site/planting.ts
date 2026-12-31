import * as THREE from 'three'
import { rng, type Batch, type PropItem, type PropKind } from '../../kit'
import type { P2, P3 } from '../../types'
import { COURT_Y, GATE, ISLAND, NEEM, PLAZA, ROADS, SHELLS, SOUTH_WALL_Z, TREES, type Rect, type TreeGroup } from './data'
import { rails, smooth } from './partition'
import { FORECOURT_N, FORECOURT_S, FOUNTAIN_EDGE, MEDIANS, PARKING_STRIPS, driveEdge } from './layers'
import { POTS } from './gates'
import { BOARD } from './Signs'
import { ALL_COURT_BEDS, COURT_TUBS, FRANGIPANI, LETTERS, MESS_PLANTER, WALL_PLANTERS } from './structures'

export type Items = Partial<Record<PropKind, PropItem[]>>
const VARIEGATED = '#f4eeb4'
const LEAFY = ['#ffffff', '#e8f3d0', '#f3ecc6', '#dbe8c4']

/** Which plants stand in which row, tallest first. */
const KINDS: Record<TreeGroup, { kinds: PropKind[]; size: [number, number] }> = {
  neem: { kinds: ['neem'], size: [2.15, 2.15] },
  wall: { kinds: ['neem', 'neem', 'gulmohar'], size: [0.72, 0.95] },
  west: { kinds: ['neem', 'ashoka', 'neem'], size: [0.85, 1.15] },
  drive: { kinds: ['gulmohar', 'neem', 'gulmoharBloom'], size: [0.72, 0.95] },
  young: { kinds: ['gulmohar', 'sapling'], size: [0.55, 0.8] },
  court: { kinds: ['neem'], size: [0.6, 0.7] },
  south: { kinds: ['palm', 'neem', 'palm', 'gulmohar'], size: [0.75, 1] },
  median: { kinds: ['palm'], size: [0.5, 0.62] },
  parking: { kinds: ['neem', 'gulmohar'], size: [0.7, 0.9] },
  forest: { kinds: ['sapling'], size: [0.68, 0.74] },
}

const add = (o: Items, kind: PropKind, item: PropItem) => (o[kind] ??= []).push(item)

/** Every tree and shrub, as instances. */
export function plants(): Items {
  const o: Items = {}, r = rng(41)
  TREES.forEach(([group, x, z], i) => {
    const { kinds, size } = KINDS[group]
    add(o, kinds[i % kinds.length], { p: [x, 0, z], r: r() * 6.28, s: size[0] + r() * (size[1] - size[0]), color: LEAFY[i % LEAFY.length] })
  })
  // The big neem is three crowns on one thick trunk, so it spreads like an old tree.
  add(o, 'neem', { p: [NEEM[0] + 0.24, 0, NEEM[1] - 0.12], r: 2.1, s: 2, color: '#e8f3d0' })
  add(o, 'neem', { p: [NEEM[0] - 0.16, 0, NEEM[1] + 0.22], r: 4.3, s: 2.25, color: '#dbe8c4' })
  const shrub = (kind: PropKind, x: number, y: number, z: number, s: number, color?: string) => add(o, kind, { p: [x, y, z], r: r() * 6.28, s, color })
  const jitter = (n: number) => (r() - 0.5) * n

  // Miyawaki Forest: many native species packed close, still low enough to see the entrance over them.
  const within = (x: number, z: number) => ISLAND.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ISLAND[(i + 1) % ISLAND.length]
    return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !odd : odd
  }, false)
  const deep = (x: number, z: number, m: number) => within(x - m, z) && within(x + m, z) && within(x, z - m) && within(x, z + m)
  for (let x = 36.8; x < 42.4; x += 1.2) for (let z = 104; z < 127.8; z += 1.25) {
    const px = x + jitter(0.8), pz = z + jitter(0.8)
    // Leave the ground in front of the board open.
    if (!deep(px, pz, 0.75) || Math.hypot(px - BOARD.p[0] - 0.6, pz - BOARD.p[2] - 0.9) < 1.9) continue
    const k = r(), leaf = LEAFY[Math.floor(r() * 4)]
    if (k < 0.32) shrub('sapling', px, 0, pz, 0.45 + r() * 0.24, leaf)
    else if (k < 0.78) shrub('bush', px, 0, pz, 0.55 + r() * 0.65, leaf)
    else if (k < 0.85) shrub('shrubPalm', px, 0, pz, 0.45 + r() * 0.2, leaf)
    else if (k < 0.92) shrub(k < 0.89 ? 'bushWhite' : 'bushYellow', px, 0, pz, 0.6)
  }

  // Court: a small tree in each square tub, palms and shrubs in the long ones.
  COURT_TUBS.forEach(([x, z], i) => {
    add(o, i % 2 ? 'gulmohar' : 'sapling', { p: [x, COURT_Y + 0.48, z], r: r() * 6.28, s: i % 2 ? 0.55 : 1.15 })
    for (const [dx, dz] of [[-0.45, 0.4], [0.45, -0.4]]) shrub('bush', x + dx, COURT_Y + 0.4, z + dz, 0.42)
  })
  const row = (b: Rect, y: number, step: number, kinds: PropKind[], s: number) => {
    const long = b.x1 - b.x0 > b.z1 - b.z0, len = long ? b.x1 - b.x0 : b.z1 - b.z0, n = Math.max(1, Math.round(len / step))
    for (let i = 0; i < n; i++) {
      const t = (len * (i + 0.5)) / n
      shrub(kinds[i % kinds.length], long ? b.x0 + t : (b.x0 + b.x1) / 2, y, long ? (b.z0 + b.z1) / 2 : b.z0 + t, s * (0.85 + r() * 0.3), LEAFY[i % 4])
    }
  }
  for (const b of ALL_COURT_BEDS) row(b, COURT_Y + 0.4, 0.95, ['bush', 'shrubPalm', 'bush'], 0.55)
  row(MESS_PLANTER, 0.5, 0.8, ['shrubPalm', 'bush', 'bush'], 0.62)
  // Frangipani: a slim bare stem under a rounded head of leaves and white blossom.
  for (const [x, z] of FRANGIPANI) {
    add(o, 'sapling', { p: [x, COURT_Y + 0.48, z], r: r() * 6.28, s: 0.9, color: '#dbe8c4' })
    shrub('bushWhite', x, COURT_Y + 1.95, z, 0.95)
    shrub('bushWhite', x + 0.55, COURT_Y + 2.45, z - 0.3, 0.6)
    for (const [dx, dz] of [[-0.6, 0.5], [0.6, -0.5]]) shrub('bush', x + dx, COURT_Y + 0.42, z + dz, 0.36)
  }
  // Round the red letters: low in front, taller behind.
  const letterBed = (lx: number, lz: number) => [LETTERS.at[0] + lx * Math.cos(LETTERS.ry) + lz * Math.sin(LETTERS.ry), LETTERS.at[1] - lx * Math.sin(LETTERS.ry) + lz * Math.cos(LETTERS.ry)]
  for (let i = 0; i < 9; i++) for (const [lz, s] of [[0.42, 0.34], [-0.48, 0.62]]) {
    const [x, z] = letterBed(-3.3 + i * 0.83, lz)
    shrub(lz < 0 && i % 3 === 1 ? 'shrubPalm' : 'bush', x, COURT_Y + 0.4, z, s * (0.9 + r() * 0.2), LEAFY[i % 4])
  }
  POTS.forEach(([x, z], i) => shrub(i % 3 ? 'bush' : i % 2 ? 'bushWhite' : 'bushYellow', x, 0.32, z, 0.32 + r() * 0.08))
  // Yellow blossom against the south wall, seen from the approach road.
  for (let x = -74; x < GATE.x0 - 2; x += 2) shrub(r() < 0.5 ? 'bushYellow' : 'bush', x, 0, SOUTH_WALL_Z + 0.95 + jitter(0.2), 1.2 + r() * 0.45)
  // Crowded big bushes strictly along the south edge of Gate 2's side-entry stone path, kept clear of gateLink (x <= 50) and the raised path (z <= 174.6).
  for (let x = 51.8; x <= 59.2; x += 1.25) for (const z of [176.6, 178.6, 180.6, 182.4]) {
    shrub(r() < 0.3 ? 'bushYellow' : 'bush', x + jitter(0.35), 0, z + jitter(0.35), 1.05 + r() * 0.35, LEAFY[Math.floor(r() * 4)])
  }
  // East of Gate 2's guard room (between the south wall and the outer approach road): spaced small trees sided with small street bushes.
  for (let x = SHELLS.gateCabin.x1 + 1.4; x < 111; x += 2.4) shrub(r() < 0.35 ? 'bushYellow' : 'bush', x, 0, SOUTH_WALL_Z + 0.95 + jitter(0.2), 0.72 + r() * 0.25)
  for (let x = 63.0; x <= 103.5; x += 7) {
    const tx = x + jitter(0.8), tz = 175.8 + jitter(0.9)
    shrub('sapling', tx, 0, tz, 0.75 + r() * 0.3, LEAFY[Math.floor(r() * 4)])
    // Small roadside bushes flanking each small tree and along the street edge.
    shrub(r() < 0.4 ? 'bushWhite' : 'bush', tx - 1.7, 0, tz + 1.2 + jitter(0.4), 0.52 + r() * 0.24, LEAFY[Math.floor(r() * 4)])
    shrub(r() < 0.4 ? 'bushYellow' : 'bush', tx + 1.7, 0, tz + 1.2 + jitter(0.4), 0.52 + r() * 0.24, LEAFY[Math.floor(r() * 4)])
    shrub('bush', tx + jitter(0.6), 0, 181.6 + jitter(0.5), 0.55 + r() * 0.22, LEAFY[Math.floor(r() * 4)])
  }
  for (const m of MEDIANS) row(m, 0, 2.3, ['bush', 'bush', 'shrubPalm'], 0.75)
  for (const s of PARKING_STRIPS) row(s, 0, 2.4, ['bush', 'bushWhite'], 0.7)
  // Fountain: low planting between the slate and the hedge.
  for (const [x, z] of [[31.9, 154.8], [32.6, 153], [41.2, 144.2], [34, 150.6], [38.6, 146]]) shrub('bush', x, 0, z, 0.6)
  // Young plants both sides of the paver path, open at the links, the volleyball sand and the crossings.
  const links = [ROADS.linkN, ROADS.linkM, ROADS.linkS, ROADS.linkDoor].map((l) => [l.path[0][1], l.width / 2 + 0.9])
  for (let z = -14, i = 0; z < 68.5; z += 1.7, i++) for (const side of [-1, 1]) {
    const x = -21 + side * 2.15 + jitter(0.3), pz = z + (side > 0 ? 0.8 : 0) + jitter(0.4), k = (i * 2 + (side > 0 ? 1 : 0)) % 7
    if (side < 0 ? links.some(([at, half]) => Math.abs(pz - at) < half) : pz > 3.2 && pz < 25.8) continue
    if (k === 0) shrub('sapling', x, 0, pz, 0.62 + r() * 0.2, LEAFY[i % 4])
    else shrub(k === 3 ? 'bushWhite' : k === 5 ? 'bushYellow' : 'bush', x, 0, pz, 0.34 + r() * 0.26, LEAFY[i % 4])
  }
  // The same, sparser, along the straight path to the podium's north door.
  for (let x = -14; x < 46; x += 4.6) shrub(r() < 0.3 ? 'sapling' : 'bush', x, 0, -15.9 + jitter(0.4), 0.45 + r() * 0.2)
  // Corners of the garden lawns.
  for (const [x, z] of [[24, 82], [33, 81.5], [41, 80.5], [27, 104], [24, 128], [31, 142], [25, 152], [27, 146]]) shrub('sapling', x, 0, z, 0.8 + r() * 0.4)
  return o
}

/** Clipped hedge along a path: a rounded, slightly uneven strip. Lighter than the kit's, since the site has over a kilometre of it. */
function clipped(b: Batch, path: readonly P2[], w: number, h: number, color?: string): void {
  const profile: P2[] = [[-0.5, 0], [-0.49, 0.8], [-0.3, 1], [0.3, 1], [0.49, 0.8], [0.5, 0]]
  for (let i = 0; i + 1 < path.length; i++) {
    const [p, q] = [path[i], path[i + 1]], len = Math.hypot(q[0] - p[0], q[1] - p[1]) + w * 0.5, n = Math.max(1, Math.round(len / 1.1))
    const pos: number[] = [], idx: number[] = [], m = profile.length
    for (let k = 0; k <= n; k++) profile.forEach(([z, y], j) => {
      const wave = y > 0 ? Math.sin(k * 2.7 + j * 1.9 + i) * 0.045 : 0
      pos.push((k / n - 0.5) * len, y * h + wave, z * w + wave * 0.8)
      if (k < n && j + 1 < m) {
        const a = k * m + j
        idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m)
      }
    })
    // End caps have corners of their own, so their leaves are not smeared round the edge.
    const caps = pos.length / 3
    pos.push(...pos.slice(0, m * 3), ...pos.slice(n * m * 3, (n + 1) * m * 3))
    for (let j = 1; j + 1 < m; j++) idx.push(caps, caps + j + 1, caps + j, caps + m, caps + m + j, caps + m + j + 1)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    b.at([(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      b.geometry('hedge', g, [0, 0, 0], { color })
      b.collider([0, h / 2, 0], [len, h, w])
    })
  }
}

/** Clipped hedges: where, how big, what colour. */
export function buildHedges(b: Batch): void {
  const line = (path: readonly P2[], width: number, height: number, color?: string) => clipped(b, path, width, height, color)
  line(FOUNTAIN_EDGE.map(([x, z]) => [x + (45 - x) * 0.045, z + (158 - z) * 0.045] as P2), 0.95, 1.35)
  // In front of Blocks C and B.
  line([[21.4, 82], [21.4, 108.6]], 0.8, 0.85, VARIEGATED)
  line([[21.6, 125.2], [21.6, 157.8]], 0.8, 0.85, VARIEGATED)
  // Low edging where the forecourt meets the gardens, open at the canopy.
  const inset = (p: P2[], side: 1 | -1) => rails(p, 1.5)[side > 0 ? 'right' : 'left']
  line(inset(FORECOURT_N.slice(3, -2), 1), 0.55, 0.45)
  line(inset(FORECOURT_S.slice(2, -3), 1), 0.55, 0.45)
  // Beside the way down from the court, open at the ramp and the steps.
  line([[-19.8, 75.8], [-4.4, 75.8]], 0.8, 0.6)
  line([[-37.4, 75.8], [-32.6, 75.8]], 0.8, 0.85)
  for (const p of WALL_PLANTERS) b.at([0, p.y, 0], 0, () => line([[p.x0 + 0.35, 80], [p.x1 - 0.35, 80]], 1.1, 0.98))
  // Hedges both sides of the main drive, open at every path, court gate and way onto the lawn.
  const drive = (side: 'w' | 'e', z0: number, z1: number) => {
    const n = z0 > 55 ? Math.ceil((z0 - z1) / 5) : 1, out = side === 'w' ? -1.15 : 1.15
    line(Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [driveEdge(z, side) + out, z] as P2 }), 0.8, 0.85)
  }
  for (const [a, c] of [[80, 76.4], [69.6, 57], [56, 45.6], [42.4, 21.6], [18.4, -12]]) drive('w', a, c)
  for (const [a, c] of [[77.6, 58], [56.6, 37], [32.6, 12.4], [8, -12]]) drive('e', a, c)
  // Block B's side of the lane from Gate 2, clipped pale green behind the red pots.
  line([[22.6, 159.2], [27.6, 159.2]], 0.8, 0.8, VARIEGATED)
  // Along the walls.
  line([[112.9, 62], [111.5, 165]], 0.9, 1.15)
  line([[115, -10], [113.1, 59]], 0.9, 1.15)
  line([[PLAZA.x1 + 1.6, 166.6], [109.8, 166.6]], 0.8, 1)
  line([[-75.7, -4], [-75.7, 158]], 0.8, 1.1)
  // Approach road edges.
  line([[-58, 183.2], [41, 183.2]], 0.7, 0.6)
  line([[53, 184], [86, 184.6]], 0.7, 0.6)
  line([[-56, 202], [40, 202]], 0.7, 0.8)
  for (const m of MEDIANS) line([[m.x0 + 0.8, (m.z0 + m.z1) / 2], [m.x1 - 0.8, (m.z0 + m.z1) / 2]], 0.6, 0.5)
  // Hostel fronts.
  line([[-38.6, -93], [-38.6, -68]], 0.6, 0.6)
  line([[-38.6, -53], [-38.6, -30]], 0.6, 0.6)
  line([[-39.3, -165], [-39.3, -139]], 0.6, 0.6)
  line([[-39.3, -123.5], [-39.3, -101.5]], 0.6, 0.6)
}

/** Lamp posts beside roads, arms over the paving. */
function along(path: readonly P2[], offset: number, start: number, step: number, skip: (x: number, z: number) => boolean = () => false): PropItem[] {
  const out: PropItem[] = [], smoothPath = smooth(path)
  let want = start, gone = 0
  for (let i = 0; i + 1 < smoothPath.length; i++) {
    const [p, q] = [smoothPath[i], smoothPath[i + 1]], len = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len
    for (; want <= gone + len; want += step) {
      const t = want - gone, x = p[0] + dx * t - dz * offset, z = p[1] + dz * t + dx * offset, side = Math.sign(offset)
      // The arm points back across the road: from the post towards the centre line.
      if (!skip(x, z)) out.push({ p: [x, 0, z], r: Math.atan2(-dz * side, dx * side) })
    }
    gone += len
  }
  return out
}
export function lamps(): PropItem[] {
  const near = (px: number, pz: number, d: number) => (x: number, z: number) => Math.hypot(x - px, z - pz) < d
  return [
    ...along(ROADS.mainDrive.path, 4.1, 20, 21, (x, z) => (z > 5 && z < 16) || (z > 31.6 && z < 38) || z > 151 || (z > 70 && z < 92) || near(56, 14, 3)(x, z)),
    ...along(ROADS.mainDriveN.path, -3, 12, 24, (_, z) => z > -22 || (z < -93 && z > -100)),
    ...along(ROADS.approachN.path, -3.9, 8, 21, (x) => x > 40 && x < 53),
    ...along(ROADS.approachS.path, 4, 18, 21, (x) => x > 38),
    ...along(ROADS.southService.path, -3.9, 12, 23, (x) => (x > -40 && x < -8) || x > 28),
    ...along(ROADS.westService.path, -3.9, 14, 30, (_, z) => z > 158 || (z > -8 && z < 2) || (z > 45 && z < 55)),
    ...along(ROADS.crossN.path, -2.4, 16, 22, (x) => x > 46),
    ...along(ROADS.crossMid.path, 2.6, 52, 22, (x) => x > 47 || x < -30),
    ...along(ROADS.crossLawn.path, -2.9, 20, 24, (x) => x > 49 || (x < -36 && x > -46)),
    ...along(ROADS.avenue.path, -2.35, 9, 18, (_, z) => z < -15),
    ...along(ROADS.newFront.path, 2.5, 8, 19, (_, z) => z > -26 || z < -92 || (z < -54 && z > -67)),
    ...along(ROADS.oldFront.path, 2.4, 6, 20, (_, z) => z < -163 || z > -103 || (z < -124 && z > -138)),
    // Garden side of the forecourt.
    ...[[39.2, 93.4, -2.4], [30.4, 106.2, -1.9], [30.4, 127.6, -1.2], [37.6, 138.4, -0.7], [-20.95, 77.5, Math.PI / 2]].map(([x, z, r]) => ({ p: [x, 0, z] as P3, r })),
    ...[[-7.4, 80.4, 2.3], [-30.4, 125.9, -0.8], [17.3, 109.7, Math.PI * 0.75], [-23.4, 142.8, -Math.PI / 2]].map(([x, z, r]) => ({ p: [x, COURT_Y, z] as P3, r })),
    ...[[47, 214.6, 0], [71, 214.6, 0], [95, 214.6, 0], [59, 231.2, 0], [83, 231.2, 0]].map(([x, z, r]) => ({ p: [x, 0, z] as P3, r })),
  ]
}


/** Bicycles that can be ridden. */
export const BICYCLES: { id: string; p: P3; heading: number; color?: string }[] = [
  { id: 'gate-1', p: [41.4, 0, 172.6], heading: -0.3 },
  { id: 'gate-3', p: [37.4, 0, 165.6], heading: 0.1, color: '#2d7a4b' },
  { id: 'podium-1', p: [-29.4, 0, 62.8], heading: Math.PI / 2 },
  { id: 'r1-1', p: [-40, 0, -23.1], heading: Math.PI / 2, color: '#1f5f8b' },
  { id: 'new-1', p: [-42.4, 0, -51], heading: 0.1, color: '#d98a1f' },
  { id: 'old-1', p: [-46.4, 0, -122.6], heading: 0.1 },
]

/** Lone trees and clumps on the field edges outside the wall. */
export function farTrees(): Items {
  const o: Items = {}, r = rng(63)
  const put = (x: number, z: number) => add(o, r() < 0.8 ? 'neem' : 'ashoka', { p: [x, 0, z], r: r() * 6.28, s: 0.9 + r() * 0.8, color: LEAFY[Math.floor(r() * 4)] })
  for (let i = 0; i < 26; i++) put(132 + r() * 330, -420 + r() * 860)
  for (let i = 0; i < 14; i++) put(-110 + r() * 210, 268 + r() * 300)
  for (let i = 0; i < 16; i++) put(-112 + r() * 230, -190 - r() * 330)
  for (let i = 0; i < 12; i++) put(-114 - r() * 5, -180 + r() * 420)
  return o
}
