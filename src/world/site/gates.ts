import { doorLeaf, putProp, wall, type Batch } from '../../kit'
import type { P2, P3 } from '../../types'
import { NEW_TOWER } from '../buildings'
import { GATE, GATE_PLATFORM_Y, HOARDING, SHELLS, SOUTH_WALL_Z } from './data'
import { word } from './letters'
import type { Nets } from './nets'
import { COPING, pier } from './walls'

const STEEL = '#5d656c'
/** Walkable roofed pedestrian side entry between Gate 2's east pier and the guard room (1.8 m clear width). */
export const GATE_SIDE_ENTRY = { x0: 51.1, x1: 52.9, z0: SHELLS.gateCabin.z0, z1: SHELLS.gateCabin.z1 } as const
/** Red pots along the hoarding by the drive, and down the lane beside Block B. */
export const POTS: P2[] = [
  ...Array.from({ length: 6 }, (_, i): P2 => [HOARDING[0][0] - 0.55, 150.6 + i * 0.95]),
  ...Array.from({ length: 15 }, (_, i): P2 => [-8 + i * 1.95, 159.88]),
]

/** Steel leaf standing open, with two rows of interlaced arches between its uprights. */
function latticeLeaf(b: Batch, p: P2, q: P2, height: number): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1])
  b.at([p[0], 0, p[1]], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
    const mid = height * 0.52
    for (const y of [0.16, mid, height]) b.box('paint', [len / 2, y, 0], [len, 0.06, 0.06], { color: STEEL })
    for (const x of [0.03, len / 2, len - 0.03]) b.box('paint', [x, height / 2 + 0.08, 0], [0.07, height - 0.1, 0.07], { color: STEEL })
    b.quiet(() => {
      const n = Math.round(len / 0.2)
      for (let k = 1; k < n; k++) b.box('paint', [(len * k) / n, height / 2 + 0.08, 0], [0.02, height - 0.16, 0.02], { color: STEEL, omit: 'yY' })
      // Pointed arches, each reaching across the next two, so they weave.
      const reach = 0.42, step = 0.21
      for (const [y0, y1] of [[0.2, mid - 0.35], [mid + 0.05, height - 0.3]]) for (let x = 0; x + 2 * reach <= len + 0.01; x += step) {
        const top: P3 = [x + reach, y1, 0]
        for (const s of [-1, 1]) {
          const k: P3 = [x + reach + s * reach * 0.62, y0 + (y1 - y0) * 0.62, 0]
          b.tube('paint', [x + reach + s * reach, y0, 0], k, 0.012, { seg: 3, color: STEEL })
          b.tube('paint', k, top, 0.012, { seg: 3, color: STEEL })
        }
      }
    })
    b.collider([len / 2, height / 2, 0], [len, height, 0.1])
  })
}

/**
 * Gate 2 brick lodge with an open roofed pedestrian side entry right beside the main gate, raised on GATE_PLATFORM_Y:
 * - Front-left (SW) pillar carries the metal "2".
 * - Solid brick south front on the guard room (no front door or window).
 * - Open window on the guard room's west wall looking right from the side entry.
 * - Guard room entry door (north-left) and parcel collecting window (north-right) facing campus.
 */
function lodge(b: Batch): void {
  b.at([0, GATE_PLATFORM_Y, 0], 0, () => {
    const r = SHELLS.gateCabin, h = 3.7, t = 0.3
    const px0 = GATE.x1 // 50.0: left edge of SW/NW pillars flush with the right edge of Gate 2's main path
    const gx0 = GATE_SIDE_ENTRY.x1 // 52.9: west face of guard room
    const gx1 = r.x1, gz0 = r.z0, gz1 = r.z1
    const gw = gx1 - gx0, gd = gz1 - gz0

    // Continuous flat roof slab over both the side entry passage and the guard room.
    const rx0 = px0, rx1 = gx1, rcx = (rx0 + rx1) / 2, rcz = (gz0 + gz1) / 2
    b.box('concrete', [rcx, h + 0.08, rcz], [rx1 - rx0 + 0.16, 0.16, gd + 0.16], { color: COPING, collide: true })
    // Fascia brick band across the top of the side entry opening so it reads as one brick portal.
    b.box('brick', [(px0 + gx0) / 2, h - 0.35, gz1 - 0.22], [gx0 - px0, 0.7, 0.44], { omit: 'Y' })
    b.box('brick', [(px0 + gx0) / 2, h - 0.35, gz0 + 0.22], [gx0 - px0, 0.7, 0.44], { omit: 'Y' })
    b.box('plaster', [(px0 + gx0) / 2, h - 0.02, rcz], [gx0 - px0, 0.06, gd], { color: '#e6dfd3', omit: 'Y' })

    // SW and NW brick corner pillars of the side entry passage, both aligned flush at x = 50.0.
    const pw = GATE_SIDE_ENTRY.x0 - px0 // 1.1 m
    const pcx = px0 + pw / 2
    b.box('brick', [pcx, h / 2, gz1 - 0.55], [pw, h, 1.1], { omit: 'yY', collide: true })
    b.box('brick', [pcx, h / 2, gz0 + 0.45], [pw, h, 0.9], { omit: 'yY', collide: true })
    // Silver "2" mounted directly on the front (south) face of the side entry's left brick pillar.
    b.at([pcx, 0, gz1], 0, () => {
      word(b, '2', [0, 2.55, 0.05], 0.68, { color: '#f4f3ef', stroke: 0.2, depth: 0.08 })
    })

    // Guard room shell walls (outer face on the right walking from -> to).
    const innerColor = '#7d7569'
    // South (front): solid brick, no door and no window.
    wall(b, { from: [gx0, gz1], to: [gx1, gz1], height: h, thickness: t, material: 'brick', inner: 'plaster', innerColor })
    // East: solid brick, joining the south campus wall.
    wall(b, { from: [gx1, gz1], to: [gx1, gz0], height: h, thickness: t, material: 'brick', inner: 'plaster', innerColor })
    // North (inside campus): parcel collecting window (right / east) + guard room entry door (left / west).
    wall(b, {
      from: [gx1, gz0], to: [gx0, gz0], height: h, thickness: t, material: 'brick', inner: 'plaster', innerColor,
      openings: [
        { at: 1.65, width: 1.4, height: 1.15, sill: 1.05, fill: 'open' }, // parcel collecting window (x ≈ 57.15..58.55)
        { at: gw - 1.05, width: 1.15, height: 2.25 }, // guard room entry door (x ≈ 53.38..54.53)
      ],
    })
    // West (inside side entry passage): open window looking right into the guard room.
    wall(b, {
      from: [gx0, gz0], to: [gx0, gz1], height: h, thickness: t, material: 'brick', inner: 'plaster', innerColor,
      openings: [{ at: gd / 2, width: 1.65, height: 1.15, sill: 1.05, fill: 'open' }],
    })

    // Guard room interior floor, ceiling, counter sills, north door leaf, and simple furnishings seen through the windows.
    b.box('floorTile', [(gx0 + gx1) / 2, 0.05, rcz], [gw - t * 2, 0.1, gd - t * 2], { omit: 'y' })
    b.box('plaster', [(gx0 + gx1) / 2, h - 0.04, rcz], [gw - t * 2, 0.08, gd - t * 2], { color: '#9c9486', omit: 'Y' })
    b.box('lampGlow', [(gx0 + gx1) / 2, h - 0.1, rcz], [1.6, 0.04, 0.14], { color: '#fff3dc' })
    // Open window frames & counter ledges (west side-entry window + north parcel window).
    b.box('concrete', [gx0 + 0.1, 1.05, rcz], [0.46, 0.07, 1.72], { color: '#c8c3b8' })
    for (const dz of [-0.825, 0.825]) b.box('paint', [gx0 + 0.12, 1.62, rcz + dz], [0.06, 1.15, 0.05], { color: '#3a4046' })
    b.box('paint', [gx0 + 0.12, 2.2, rcz], [0.06, 0.05, 1.7], { color: '#3a4046' })
    const pxParcel = gx1 - 1.65
    b.box('concrete', [pxParcel, 1.05, gz0 + 0.08], [1.48, 0.07, 0.48], { color: '#c8c3b8' })
    for (const dx of [-0.7, 0.7]) b.box('paint', [pxParcel + dx, 1.62, gz0 + 0.12], [0.05, 1.15, 0.06], { color: '#3a4046' })
    b.box('paint', [pxParcel, 2.2, gz0 + 0.12], [1.45, 0.05, 0.06], { color: '#3a4046' })
    // North guard room door leaf (closed wood leaf in a dark frame).
    b.at([gx0 + 1.05, 0, gz0 + 0.08], Math.PI, () => {
      doorLeaf(b, [0, 0.05, 0], 1.1, 2.2, { color: '#7b6a58', collide: true })
    })
    // Simple interior desk, chair, and parcel shelf visible when peeking through either open window.
    putProp(b, 'messTable', [gx0 + 1.55, 0.1, rcz], Math.PI / 2, { collide: false })
    putProp(b, 'messChair', [gx0 + 2.35, 0.1, rcz], Math.PI / 2, { collide: false })
    b.box('timber', [pxParcel, 1.0, gz0 + 0.8], [1.25, 0.06, 0.46], { color: '#6b533b' })
    b.box('paint', [pxParcel - 0.18, 1.2, gz0 + 0.78], [0.32, 0.34, 0.32], { color: '#a8845a' })
    b.box('paint', [pxParcel + 0.24, 1.16, gz0 + 0.8], [0.26, 0.26, 0.28], { color: '#94704a' })
  })
}

/** Movable standing privacy curtain on caster wheels (dark green pleated fabric on dark steel frame, ground level). */
function wheeledCurtain(b: Batch, p: P2, ry: number): void {
  const w = 1.75, h = 1.9, baseY = 0.09
  b.at([p[0], 0, p[1]], ry, () => {
    // Tubular steel frame (uprights, top & bottom rails, two cross feet).
    for (const sx of [-1, 1]) {
      b.tube('steel', [sx * (w / 2), baseY, 0], [sx * (w / 2), h, 0], 0.016, { seg: 6, color: '#3d4349' })
      b.tube('steel', [sx * (w / 2), baseY, -0.22], [sx * (w / 2), baseY, 0.22], 0.016, { seg: 6, color: '#3d4349' })
      // Two small caster wheels per foot.
      for (const sz of [-0.18, 0.18]) {
        b.box('paint', [sx * (w / 2), 0.04, sz], [0.03, 0.08, 0.08], { color: '#1e2124' })
      }
    }
    b.tube('steel', [-w / 2, h, 0], [w / 2, h, 0], 0.016, { seg: 6, color: '#3d4349' })
    b.tube('steel', [-w / 2, baseY + 0.1, 0], [w / 2, baseY + 0.1, 0], 0.014, { seg: 6, color: '#3d4349' })
    // Pleated dark-green fabric curtain suspended inside the frame.
    const folds = 7, fw = (w - 0.08) / folds
    for (let i = 0; i < folds; i++) {
      const fx = -w / 2 + 0.04 + (i + 0.5) * fw
      const dz = (i % 2 ? 1 : -1) * 0.022
      b.box('fabric', [fx, (h + baseY + 0.12) / 2, dz], [fw * 0.96, h - baseY - 0.18, 0.024], { color: i % 2 ? '#1f4d32' : '#173c26' })
    }
    b.collider([0, h / 2, 0], [w + 0.06, h, 0.28])
  })
}

/** Solid white corrugated sheet fence connecting Guard Room NE corner to New Tower hoarding, matching tower.ts hoarding. */
function gateFence(b: Batch): void {
  const x = SHELLS.gateCabin.x1, z0 = NEW_TOWER.hoarding.z1, z1 = SHELLS.gateCabin.z0, h = NEW_TOWER.hoarding.height
  const len = z1 - z0
  b.at([x, 0, z1], Math.PI / 2, () => {
    const ribs = 8, dy = (h - 0.1) / ribs
    for (let i = 0; i < ribs; i++) {
      const y0 = 0.1 + i * dy, y1 = y0 + dy * 0.62, y2 = y0 + dy, d = 0.045
      for (const s of [1, -1]) {
        const quad = (ya: number, za: number, yb: number, zb: number, color: string) => b.quad('paint', s > 0 ? [[0, ya, za], [len, ya, za], [len, yb, zb], [0, yb, zb]] : [[len, ya, -za], [0, ya, -za], [0, yb, -zb], [len, yb, -zb]], { color })
        if (i === 0 && s > 0) quad(0, d, y0, d, '#c3bfb4')
        quad(y0, d, y1, d, i % 3 === 1 ? '#e3e2dc' : '#eceae4')
        quad(y1, d, y2, d - 0.04, '#b9b8b2')
      }
    }
    b.box('paint', [len / 2, h, 0], [len, 0.05, 0.12], { color: '#cfcec8', omit: 'xX' })
    const n = Math.max(2, Math.round(len / 2.4))
    b.quiet(() => { for (let k = 0; k <= n; k++) b.box('paint', [(len * k) / n, h / 2, 0], [0.05, h, 0.11], { color: '#a9a8a2', omit: 'yY' }) })
    b.collider([len / 2, h / 2, 0], [len + 0.15, h, 0.24])
  })
}

/** A red pot with soil. What grows in it comes with the plants. */
function pot(b: Batch, [x, z]: P2): void {
  b.tube('paint', [x, 0, z], [x, 0.36, z], 0.15, { r2: 0.21, seg: 10, color: '#c1242b' })
  b.tube('paint', [x, 0.34, z], [x, 0.4, z], 0.235, { seg: 10, color: '#d02c33' })
  b.tube('earth', [x, 0.3, z], [x, 0.36, z], 0.2, { seg: 8, caps: true, color: '#7d654d' })
  b.collider([x, 0.2, z], [0.4, 0.4, 0.4])
}

/** Gate 2, open: the way in from the approach road, with its raised pedestrian side entry, guard room, and ground-level curtain plaza. */
export function buildGate2(b: Batch, _nets: Nets): void {
  const z = SOUTH_WALL_Z
  pier(b, [GATE.x0 - 0.55, z], 1.1, 3.4)
  latticeLeaf(b, [GATE.x0 + 0.1, z - 0.4], [GATE.x0 + 0.1, z - 4.7], 2.25)
  latticeLeaf(b, [GATE.x1 - 0.1, z - 0.4], [GATE.x1 - 0.1, z - 4.7], 2.25)
  lodge(b)
  gateFence(b)
  // Two dark green movable wheeled curtains in a V-shape (<) inside the 9.5 m x 7 m curtain plaza: apex faces west (street), open mouth faces east (white fence).
  wheeledCurtain(b, [56.0, 158.45], 0.62)
  wheeledCurtain(b, [56.0, 159.75], -0.62)
  for (const p of POTS) pot(b, p)
}

/**
 * Gate 1, where the approach road leaves the highway: dark slats between two brick walls, the name standing on top.
 * It lies far outside the wall, so it is only ever seen from a distance. Its size is a best guess.
 */
export function buildGate1(b: Batch): void {
  const X = -307, Z0 = 178, Z1 = 187.2, D = 7, H = 4.6, BRICK = '#a4553d', SLAT = '#33302f'
  for (const [a, c] of [[Z0 - 2.6, Z0], [Z1, Z1 + 9]]) {
    b.box('plaster', [X, 2.4, (a + c) / 2], [0.7, 4.8, c - a], { color: BRICK, omit: 'y' })
    b.box('concrete', [X, 4.86, (a + c) / 2], [0.9, 0.12, c - a + 0.2], { color: COPING })
  }
  for (const z of [Z0 - 0.4, Z1 + 0.4]) b.box('plaster', [X, 2.7, z], [D, 5.4, 0.8], { color: BRICK, omit: 'y' })
  for (const x of [-D / 2, D / 2]) b.box('paint', [X + x, H, (Z0 + Z1) / 2], [0.18, 0.4, Z1 - Z0], { color: SLAT })
  for (let i = 0; i < 26; i++) b.box('paint', [X, H + 0.1, Z0 + ((Z1 - Z0) * (i + 0.5)) / 26], [D, 0.16, 0.1], { color: SLAT })
  for (const [x, ry] of [[-D / 2, -Math.PI / 2], [D / 2, Math.PI / 2]]) b.at([X + x, H + 0.36, (Z0 + Z1) / 2], ry, () => word(b, 'rishihood university', [0, 0.3, 0], 0.86, { color: '#f1efe9', depth: 0.1 }))
}
