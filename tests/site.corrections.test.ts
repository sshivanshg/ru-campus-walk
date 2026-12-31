import { describe, expect, test } from 'vitest'
import { Batch, propColliders, propDef, type BoxCollider, type PropItem, type PropKind } from '../src/kit'
import type { P2 } from '../src/types'
import { BLOCK_B, DRIVE_STRIP, NEW_TOWER, POOL, PUSHPA_DEVI, R1 } from '../src/world/buildings'
import { STAGE, STALLS, UMBRELLA, buildFest } from '../src/world/site/DamruFest'
import { BOARD, TOTEMS } from '../src/world/site/Signs'
import { buildSite } from '../src/world/site/build'
import { COURT_RECTS, COURT_STEPS, COURT_TREADS, COURT_Y, FLAG_COURT, GATE, GATE_PLATFORM_Y, HOARDING, ISLAND, PITCH, PLAZA, POOL_PIT, RAMP, ROADS, SHELLS, TREES, VOLLEYBALL, type Rect } from '../src/world/site/data'
import { GATE_SIDE_ENTRY, POTS } from '../src/world/site/gates'
import { DRIVE, siteLayers } from '../src/world/site/layers'
import { lamps, plants } from '../src/world/site/planting'
import { CANOPY, FLAGS, FRANGIPANI, LETTERS, PILLAR } from '../src/world/site/structures'
import { groundColliders } from '../src/world/site/surface'
import { buildTower } from '../src/world/site/tower'
import { Nets } from '../src/world/site/nets'

const { campus, beyond, nets } = buildSite()
const things = plants()
const solid: BoxCollider[] = [...campus.colliders, ...propColliders('lampPost', lamps()), ...(Object.entries(things) as [PropKind, PropItem[]][]).flatMap(([k, items]) => (propDef(k).solid ? propColliders(k, items) : []))]
/** Axis-aligned reach of a collider on the ground, whichever way it is turned about y. */
const hitsBand = (c: BoxCollider, r: Rect, y0: number, y1: number) => {
  const a = c.q ? 2 * Math.atan2(c.q[1], c.q[3]) : 0, hx = Math.abs(Math.cos(a)) * c.h[0] + Math.abs(Math.sin(a)) * c.h[2], hz = Math.abs(Math.sin(a)) * c.h[0] + Math.abs(Math.cos(a)) * c.h[2]
  return c.p[1] + c.h[1] > y0 && c.p[1] - c.h[1] < y1 && c.p[0] + hx > r.x0 && c.p[0] - hx < r.x1 && c.p[2] + hz > r.z0 && c.p[2] - hz < r.z1
}
const hits = (c: BoxCollider, r: Rect, y = 1) => hitsBand(c, r, y, y)
const inside = (p: readonly P2[], x: number, z: number) => p.reduce((odd, [ax, az], i) => {
  const [bx, bz] = p[(i + 1) % p.length]
  return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !odd : odd
}, false)
const layers = siteLayers()
const top = (x: number, z: number) => layers.filter((l) => inside(l.poly, x, z)).at(-1)!

describe('new tower', () => {
  test('hoarding closes the whole site at the contract line, and the tower is solid', () => {
    const { rect: r, hoarding } = NEW_TOWER
    expect(Math.min(...HOARDING.map((p) => p[0]))).toBe(hoarding.x)
    expect([PLAZA.z0, PLAZA.z1]).toEqual([hoarding.z0, hoarding.z1])
    for (const [x, z] of [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]) expect(inside(HOARDING, x, z)).toBe(true)
    expect(solid.some((c) => hits(c, { x0: 60, x1: 62, z0: 119, z1: 121 }, 20))).toBe(true)
    // No gap along the fence.
    HOARDING.forEach(([ax, az], i) => {
      const [bx, bz] = HOARDING[(i + 1) % HOARDING.length]
      for (let k = 0; k <= 20; k++) {
        const x = ax + ((bx - ax) * k) / 20, z = az + ((bz - az) * k) / 20
        expect(solid.some((c) => hits(c, { x0: x - 0.01, x1: x + 0.01, z0: z - 0.01, z1: z + 0.01 })), `${x}, ${z}`).toBe(true)
      }
    })
  })
  test('uses only materials the campus batch already has, and few triangles', () => {
    const b = new Batch(), n = new Nets()
    buildTower(b, n)
    for (const m of b.materials) expect(['brick', 'concrete', 'paint', 'timber', 'lampGlow']).toContain(m)
    expect(b.triangles).toBeLessThan(25000)
    expect(n.triangles).toBeLessThan(200)
  })
  test('the drive runs clear beside it', () => {
    const path = ROADS.mainDrive.path
    expect(path.slice(0, 5)).toEqual([[46.5, 168], [46.5, 150], [46.5, 95], [48, 80], [53, 62]])
    // Everything a car or a walker could meet, in the lane two metres either side of the middle.
    for (let i = 0; i + 1 < DRIVE.length; i++) for (let k = 0; k < 40; k++) {
      const x = DRIVE[i][0] + ((DRIVE[i + 1][0] - DRIVE[i][0]) * k) / 40, z = DRIVE[i][1] + ((DRIVE[i + 1][1] - DRIVE[i][1]) * k) / 40
      const hit = solid.find((c) => hits(c, { x0: x - 2.5, x1: x + 2.5, z0: z - 0.3, z1: z + 0.3 }))
      expect(hit && hit.p.map((v) => v.toFixed(1)).join(), `drive at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeUndefined()
    }
  })
  test('nothing of the garden, no sign and no tree is left in the strip or the site', () => {
    const strip = (x: number, z: number) => x > DRIVE_STRIP.x0 && x < DRIVE_STRIP.x1 && z > DRIVE_STRIP.z0 && z < DRIVE_STRIP.z1
    const site = (x: number, z: number) => inside(HOARDING, x, z)
    for (const [g, x, z] of TREES) expect(strip(x, z) || site(x, z), `${g} ${x}, ${z}`).toBe(false)
    for (const [k, items] of Object.entries(things)) for (const { p } of items!) expect(strip(p[0], p[2]) || site(p[0], p[2]), `${k} ${p}`).toBe(false)
    for (const { p } of [...TOTEMS, BOARD, ...lamps()]) expect(strip(p[0], p[2]) || site(p[0], p[2]), `${p}`).toBe(false)
    for (const [x] of ISLAND) expect(x).toBeLessThanOrEqual(42.4)
  })
  test('signs no longer speak of a flag plaza or a main gate', () => {
    const words = TOTEMS.flatMap((t) => [...t.front, ...t.back]).map(([w]) => w)
    expect(words).not.toContain('Flag Plaza')
    expect(words).not.toContain('Main Gate')
    for (const w of ['Gate 2', 'Parking', 'Fruit Forest', 'Exit']) expect(words).toContain(w)
  })
})

describe('entrance canopy', () => {
  test('stands on four posts with headroom and a clear way through the middle', () => {
    for (const x of CANOPY.posts) for (const z of CANOPY.z) expect(solid.some((c) => hits(c, { x0: x - 0.05, x1: x + 0.05, z0: z - 0.05, z1: z + 0.05 }))).toBe(true)
    expect(solid.find((c) => hits(c, { x0: 17, x1: 33, z0: CANOPY.z[0] + 0.5, z1: CANOPY.z[1] - 0.5 }))).toBeUndefined()
  })
  test('has a solid roof: every spot under both sheets is covered', () => {
    const g = campus.toGeometry('paint')!, pos = g.getAttribute('position'), idx = g.index!
    const covered = (x: number, z: number) => {
      for (let i = 0; i < idx.count; i += 3) {
        const [a, b, c] = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)]
        if (pos.getY(a) < 3.9 || pos.getY(a) > 6) continue
        if (inside([a, b, c].map((k): P2 => [pos.getX(k), pos.getZ(k)]), x, z)) return true
      }
      return false
    }
    for (const x of [18.2, 19.63, 21.77, 23.51, 24.93, 26.41, 28.13, 30.1]) for (const z of [112.13, 115.37, 118.41, 121.93]) expect(covered(x, z), `${x}, ${z}`).toBe(true)
  })
})

describe('court', () => {
  test('ramp and steps lead from the court to the ground in shallow steps', () => {
    expect(COURT_STEPS.risers).toBe(3)
    const tops = [COURT_Y, ...COURT_TREADS.map((t) => t.y), 0]
    for (let i = 0; i + 1 < tops.length; i++) expect(tops[i] - tops[i + 1]).toBeCloseTo(COURT_Y / 3)
    expect(RAMP.x1 - RAMP.x0).toBeGreaterThan(1.6)
    expect(COURT_RECTS.west.z0).toBe(RAMP.z1)
    // The ramp's collider meets the court at the top and the ground at the foot.
    const ramp = campus.colliders.find((c) => c.q && Math.abs(c.q[0]) > 1e-4 && Math.abs(c.p[0] - (RAMP.x0 + RAMP.x1) / 2) < 0.01)!
    const a = 2 * Math.atan2(ramp.q![0], ramp.q![3]), at = (z: number) => ramp.p[1] + ramp.h[1] / Math.cos(a) - Math.tan(a) * (z - ramp.p[2])
    expect(at(RAMP.z1)).toBeCloseTo(COURT_Y, 2)
    expect(at(RAMP.z0)).toBeCloseTo(0, 2)
  })
  test('way from (-28, 100) down the ramp and through the hedge is open', () => {
    expect(solid.find((c) => hits(c, { x0: -28.8, x1: -27.2, z0: 66, z1: 100 }))).toBeUndefined()
    expect(top(-28, 76).kind).toBe('hard')
  })
  test('from (-20, 100) looking south: white pole, letters, flags, pillar, left to right', () => {
    // Facing south, east is on the left.
    const bearing = ([x, z]: P2) => Math.atan2(x + 20, z - 100)
    const order = [FLAG_COURT, LETTERS.at, [FLAGS.x + FLAGS.dx * 2, FLAGS.z0 + 2] as P2, PILLAR].map(bearing)
    for (let i = 0; i + 1 < order.length; i++) expect(order[i], `item ${i}`).toBeGreaterThan(order[i + 1])
    expect(FLAGS.colors).toHaveLength(5)
    expect(Math.hypot(LETTERS.at[0] + 18, LETTERS.at[1] - 122)).toBeLessThan(1)
    expect(Math.hypot(PILLAR[0] + 29, PILLAR[1] - 122)).toBeLessThan(1)
  })
  test('flags and letters keep out of the passage and the way under the bridge', () => {
    for (const r of [{ x0: -27.5, x1: -24, z0: 124, z1: 158 }, { x0: -13.8, x1: -11, z0: 112, z1: 123.4 }]) expect(solid.find((c) => hits(c, r))?.p).toBeUndefined()
    for (const [x, z] of FRANGIPANI) expect(BLOCK_B.rect.x0 - x > 1 && z > 88).toBe(true)
  })
})

describe('paths', () => {
  test('the paver path runs straight beside the podium and meets three links', () => {
    for (let z = -27; z <= 70; z += 1) expect(top(-21, z).kind, `z ${z}`).toBe('hard')
    expect(solid.find((c) => hits(c, { x0: -22.3, x1: -19.7, z0: -27, z1: 72 }))?.p).toBeUndefined()
    for (const z of [7, 31.5, 41.5, 56]) for (let x = -34.8; x < -21; x += 0.7) expect(top(x, z).kind, `${x}, ${z}`).toBe('hard')
    for (let x = -20.5; x < 52; x += 1.5) expect(top(x, -19).kind).toBe('hard')
    expect(solid.find((c) => hits(c, { x0: -20, x1: 60, z0: -20.6, z1: -17.4 }))?.p).toBeUndefined()
  })
  test('volleyball lies directly east of it, the bare pitch north of that', () => {
    const v = VOLLEYBALL.find(([x]) => x < 0)!
    expect(v[0] - 4.5).toBeGreaterThan(-19.5)
    expect(v[1] - 9).toBeGreaterThan(PITCH.z1)
    expect(top(-4, -3).mat).toBe('earth')
  })
  test('every new door has level hard ground in front, right across', () => {
    const OUT = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const
    for (const d of [...R1.doors, ...PUSHPA_DEVI.doors]) {
      const [ox, oz] = OUT[d.side]
      for (const out of d.id === 'pd-north' ? [2.2, 3, 4] : [0.3, 1, 2, 3, 4]) for (const s of [-0.5, 0, 0.5]) {
        const x = d.p[0] + ox * out + Math.abs(oz) * s * d.width, z = d.p[2] + oz * out + Math.abs(ox) * s * d.width, l = top(x, z)
        expect(l.kind === 'hard' && (l.y ?? 0) === 0, `${d.id} ${out} m out, ${l.mat}`).toBe(true)
      }
    }
  })
})

describe('gates', () => {
  test('Gate 2 drive and side entry are clear for walkers, guard room stays solid, pots stay beside the road', () => {
    expect(GATE_SIDE_ENTRY.x1 - GATE_SIDE_ENTRY.x0).toBeCloseTo(1.8, 2)
    expect([GATE.x0, GATE.x1]).toEqual([43, 50])
    for (const [x, z] of POTS) expect(top(x, z).mat, `${x}, ${z}`).not.toBe('road')
    expect(solid.find((c) => hits(c, { x0: 43.3, x1: 49.7, z0: 151, z1: 172 }))?.p).toBeUndefined()
    // Pedestrian side entry passage (z: 160..174) has no blocking colliders across the player's full height above the raised platform.
    expect(solid.find((c) => hitsBand(c, { x0: GATE_SIDE_ENTRY.x0 + 0.25, x1: GATE_SIDE_ENTRY.x1 - 0.25, z0: 160, z1: 174 }, GATE_PLATFORM_Y + 0.05, GATE_PLATFORM_Y + 2.2))?.p).toBeUndefined()
    // Gate 2 bushes stay clear of both gateLink (x <= 50) and the raised approach stone path (x <= 52.9, z <= 174.6).
    const bushBatch = new Batch()
    propDef('bush').build(bushBatch)
    let bushR = 0
    for (const m of bushBatch.materials) {
      const pos = bushBatch.toGeometry(m)!.getAttribute('position')
      for (let i = 0; i < pos.count; i++) bushR = Math.max(bushR, Math.hypot(pos.getX(i), pos.getZ(i)))
    }
    for (const kind of ['bush', 'bushYellow'] as const) for (const { p, s = 1 } of things[kind] ?? []) {
      if (p[0] < 48 || p[0] > 61 || p[2] < 170 || p[2] > 184) continue
      const r = bushR * s
      expect(p[0] - r, `${kind} at ${p}`).toBeGreaterThanOrEqual(GATE.x1)
      if (p[0] - r < 52.9) expect(p[2] - r, `${kind} at ${p}`).toBeGreaterThanOrEqual(174.6)
    }
    // Guard room south front wall is solid.
    expect(solid.find((c) => hits(c, { x0: 53.5, x1: 59, z0: 168.1, z1: 168.6 }))).toBeDefined()
    expect(SHELLS.gateCabin.x0).toBeGreaterThan(50)
    // Raised +0.16 m platform under stone path, side entry, and guard room (aligned flush at x = 50.0); 9.5 m x 7 m curtain plaza stays at 0.00 m with no grass gap.
    const groundTop = (x: number, z: number) => Math.max(...groundColliders().filter((c) => Math.abs(c.p[0] - x) < c.h[0] && Math.abs(c.p[2] - z) < c.h[2]).map((c) => c.p[1] + c.h[1]))
    for (const [x, z] of [[51.5, 171], [52, 165], [56, 165]]) {
      expect(top(x, z).y).toBeCloseTo(GATE_PLATFORM_Y)
      expect(groundTop(x, z)).toBeCloseTo(GATE_PLATFORM_Y)
    }
    expect(top(55.0, 159).y ?? 0).toBe(0)
    expect(groundTop(55.0, 159)).toBeCloseTo(0)
    expect(top(50.5, 159).kind).toBe('hard')
    expect(top(50.5, 165).kind).toBe('hard')
    // Continuous grass along the left side of Gate 2's approach path right up to the left pillar.
    expect(top(42.5, 172).mat).toBe('grass')
    expect(SHELLS.gateCabin.z0 - NEW_TOWER.hoarding.z1).toBeCloseTo(7.0, 2)
    expect(SHELLS.gateCabin.x1 - GATE.x1).toBeCloseTo(9.5, 2)
  })
  test('Gate 1 stands on the approach road, outside the walls', () => {
    const pos = beyond.toGeometry('paint')!.getAttribute('position')
    let near = 0
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getX(i) + 307) < 5 && Math.abs(pos.getZ(i) - 182.6) < 6 && pos.getY(i) > 4) near++
    expect(near).toBeGreaterThan(200)
  })
})

describe('pool pit and fest', () => {
  test('ground under the pool is clear to the depth the pool needs, with no gap round it', () => {
    const cx = (POOL_PIT.x0 + POOL_PIT.x1) / 2, cz = (POOL_PIT.z0 + POOL_PIT.z1) / 2, tops = groundColliders().filter((c) => Math.abs(c.p[0] - cx) < c.h[0] && Math.abs(c.p[2] - cz) < c.h[2]).map((c) => c.p[1] + c.h[1])
    expect(Math.max(...tops)).toBeCloseTo(POOL.pit)
    for (const c of groundColliders().slice(0, 4)) expect(c.p[1] - c.h[1]).toBeLessThan(POOL.pit)
  })
  test('the stage faces south, east of New Hostel; stalls and striped canopy stand on the lawn', () => {
    expect(Math.hypot(STAGE.p[0] + 12, STAGE.p[2] + 88)).toBeLessThan(1)
    expect(Math.cos(STAGE.ry)).toBeCloseTo(1)
    expect(UMBRELLA).toEqual([15, 55])
    for (const { at } of STALLS) expect(Math.hypot(at[0] - 15, at[1] - 55)).toBeLessThan(13)
    // Nobody finds the crowd's side blocked.
    const fest = new Batch()
    buildFest(fest)
    expect([...fest.colliders, ...solid].find((c) => hits(c, { x0: -20, x1: -4, z0: -83, z1: -62 }))?.p).toBeUndefined()
    // The arch, strings and stage never stand in the new court dressing.
    const fixed = [...FRANGIPANI.map(([x, z]) => ({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1 })), { x0: PILLAR[0] - 1.2, x1: PILLAR[0] + 1.2, z0: PILLAR[1] - 1.2, z1: PILLAR[1] + 1.2 }, RAMP]
    for (const c of fest.colliders) for (const r of fixed) expect(hits(c, r), `${c.p}`).toBe(false)
  })
  test('all netting stays one small mesh', () => expect(nets.triangles).toBeLessThan(400))
})
