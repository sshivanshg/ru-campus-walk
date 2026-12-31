import type { Confidence, P3 } from '../types'

/**
 * The contract between shells and interiors. Metres, world axes. Change a number here and both sides follow.
 * Shell owners build the perimeter, roof, door leaves and glazing. Interior owners build everything inside
 * `inner(b)`: floors (level 0 included), partitions, ceilings, stairs, lifts, furniture and zones.
 */
export interface Box2 { x0: number; x1: number; z0: number; z1: number }
export type Side = 'n' | 's' | 'e' | 'w'
/** `p` is the centre of the opening at floor level, on the outer wall face. `side` is the outward direction. */
export interface DoorSpec {
  id: string; p: P3; side: Side; width: number; height: number
  /** A real door that stays closed: draw it, keep it solid, lead nobody to it. */
  shut?: true
}
/** A real see-through opening in the shell: the interior is visible and lit through it. `y0`,`y1` are world heights. */
export interface Glazing { side: Side; at: number; from: number; to: number; y0: number; y1: number }
export interface Building {
  id: string
  name: string
  nameConfidence: Confidence | 'placeholder'
  /** Outer wall faces. */
  rect: Box2
  /** Floor-to-floor height. Level n's floor is at BASE + n * storey. */
  storey: number
  floors: number
  height: number
  /** Levels a visitor can stand on. */
  open: number[]
  /** Outdoor but covered or cut out of the envelope: shell owners build these, interiors stay out. */
  voids: (Box2 & { id: string; levels: number[] })[]
  /** Stairs and lift. Runs through every open level at the same place. */
  core: Box2
  /** A second lift and stair, where a building has one. */
  core2?: Box2
  /** The first one is the main door. */
  doors: DoorSpec[]
  glazing: Glazing[]
  /** Holes in the shell with no glass: a room open to the air. Whoever builds the room builds its balustrade. */
  airs?: Glazing[]
}

export const BASE = 0.15
export const WALL = 0.3
export const floorY = (b: Pick<Building, 'storey'>, level: number) => BASE + level * b.storey
export const inner = (b: Building): Box2 => ({ x0: b.rect.x0 + WALL, x1: b.rect.x1 - WALL, z0: b.rect.z0 + WALL, z1: b.rect.z1 - WALL })

const L = 3.9 // Blocks A, B and C share floor heights, so the bridges are level.
const y = (level: number) => BASE + level * L

export const BLOCK_A: Building = {
  id: 'block-sw', name: 'Block A', nameConfidence: 'confirmed',
  rect: { x0: -60, x1: -32.5, z0: 78, z1: 159 }, storey: L, floors: 8, height: 31.4, open: [0, 1, 2, 3, 4, 5],
  voids: [
    { id: 'undercroft', x0: -38.5, x1: -32.5, z0: 100, z1: 159, levels: [0, 1] },
    // The mess door stands back beside the stone frame, with the glass box forward of it to the north.
    { id: 'mess-recess', x0: -34, x1: -32.5, z0: 94.5, z1: 97.1, levels: [0, 1] },
    // Roofed gallery on top of the north wing, open to the air.
    { id: 'terrace-garden', x0: -60, x1: -32.5, z0: 78, z1: 88.5, levels: [4] },
  ],
  core: { x0: -59.7, x1: -52, z0: 126, z1: 134 },
  doors: [
    { id: 'a-main', p: [-38.5, y(0), 119], side: 'e', width: 2.4, height: 2.6 },
    { id: 'a-mess', p: [-34, y(0), 95.8], side: 'e', width: 2.4, height: 2.6 },
    { id: 'a-bridge', p: [-32.5, y(2), 130], side: 'e', width: 2, height: 2.4 },
    { id: 'a-terrace', p: [-45.8, y(4), 88.5], side: 'n', width: 1.8, height: 2.4 },
  ],
  glazing: [
    { side: 'e', at: -32.5, from: 78.6, to: 94.4, y0: 0.3, y1: 7.6 },
    { side: 'n', at: 78, from: -59.4, to: -33.1, y0: 0.3, y1: 7.6 },
    { side: 'e', at: -38.5, from: 111, to: 127, y0: 0.3, y1: 3.4 },
    { side: 'e', at: -34, from: 94.6, to: 97, y0: 0.3, y1: 7.6 },
  ],
  airs: [{ side: 'e', at: -38.5, from: 108.3, to: 127.7, y0: y(1), y1: y(1) + 3.3 }],
}
export const BLOCK_B: Building = {
  id: 'block-se', name: 'Block B', nameConfidence: 'confirmed',
  rect: { x0: -16.8, x1: 20.5, z0: 123.5, z1: 159.5 }, storey: L, floors: 4, height: 15.9, open: [0, 2, 3],
  voids: [
    { id: 'passage', x0: -16.8, x1: -10, z0: 123.5, z1: 159.5, levels: [0, 1] },
    // North of this the west side is indoors: the library landing, where the stone bridge ends.
    { id: 'terrace', x0: -16.8, x1: -10, z0: 134.5, z1: 159.5, levels: [2, 3] },
  ],
  core: { x0: 12, x1: 20.2, z0: 123.8, z1: 132 },
  doors: [
    { id: 'b-auditorium', p: [-4, y(0), 123.5], side: 'n', width: 2.4, height: 2.6 },
    { id: 'b-passage', p: [-10, y(0), 125], side: 'w', width: 1.8, height: 2.4 },
    { id: 'b-auditorium-passage', p: [-10, y(0), 136], side: 'w', width: 1.8, height: 2.4 },
    { id: 'b-bridge', p: [-16.8, y(2), 130], side: 'w', width: 2.2, height: 2.6 },
    { id: 'b-terrace-way', p: [-13, y(2), 134.5], side: 's', width: 1.6, height: 2.6 },
    { id: 'b-terrace', p: [-10, y(2), 140], side: 'w', width: 2, height: 2.4, shut: true },
    { id: 'b-link-2', p: [-0.6, y(2), 123.5], side: 'n', width: 1.8, height: 2.4 },
    { id: 'b-link-3', p: [-0.6, y(3), 123.5], side: 'n', width: 1.8, height: 2.4 },
  ],
  glazing: [
    { side: 'w', at: -10, from: 142, to: 158, y0: y(2) + 0.2, y1: y(2) + 3.2 },
    // The landing: one large window beside the bridge door, and tall glass on its north side.
    { side: 'w', at: -16.8, from: 124.7, to: 128, y0: y(2) + 0.3, y1: y(2) + 3.2 },
    { side: 'n', at: 123.5, from: -16, to: -10.6, y0: y(2) + 0.2, y1: y(2) + 3.3 },
    // The lobby's tall windows, east of the porch doors.
    { side: 'n', at: 123.5, from: -2, to: 11, y0: 0.6, y1: 3.5 },
  ],
}
export const BLOCK_C: Building = {
  id: 'block-ne', name: 'Block C', nameConfidence: 'confirmed',
  rect: { x0: -5.7, x1: 20, z0: 81, z1: 110 }, storey: L, floors: 4, height: 15.9, open: [0, 2, 3], voids: [],
  core: { x0: 12, x1: 19.7, z0: 101, z1: 109.7 },
  doors: [
    { id: 'c-main', p: [5, y(0), 110], side: 's', width: 2.4, height: 2.6 },
    { id: 'c-link-2', p: [-0.6, y(2), 110], side: 's', width: 1.8, height: 2.4 },
    { id: 'c-link-3', p: [-0.6, y(3), 110], side: 's', width: 1.8, height: 2.4 },
  ],
  glazing: [],
}
export const R1: Building = {
  id: 'tower-w2', name: 'R1', nameConfidence: 'confirmed',
  rect: { x0: -56.5, x1: -42, z0: -22, z1: 67 }, storey: 3.3, floors: 10, height: 33.2, open: [0, 3], voids: [],
  core: { x0: -56.2, x1: -50.3, z0: 37.5, z1: 46.5 },
  doors: [
    { id: 'r1-main', p: [-56.5, BASE, 50], side: 'w', width: 2.4, height: 2.6 },
    // The way through from the podium's north hall. It passes under R1 and does not lead into the hostel.
    { id: 'podium-west', p: [-56.5, BASE, -3], side: 'w', width: 1.8, height: 2.4 },
  ],
  glazing: [],
}
/** Two hostel storeys high, joined to R1's east side. Its rooms also reach under R1. `height` is the roof deck. */
export const PUSHPA_DEVI: Building = {
  id: 'tower-w2-podium', name: 'Pushpa Devi Dining Hall', nameConfidence: 'confirmed',
  rect: { x0: -42, x1: -35, z0: -22, z1: 66 }, storey: 6.45, floors: 1, height: 6.6, open: [0],
  voids: [{ id: 'north-recess', x0: -36.8, x1: -35, z0: -19, z1: -10, levels: [0] }],
  core: { x0: -42, x1: -42, z0: 0, z1: 0 },
  doors: [
    { id: 'pd-main', p: [-35, BASE, 56], side: 'e', width: 2.4, height: 2.6 },
    { id: 'pd-south', p: [-40.6, BASE, 66], side: 's', width: 2, height: 2.6 },
    { id: 'pd-north', p: [-36.8, BASE, -14.5], side: 'e', width: 1.8, height: 2.4 },
  ],
  glazing: [{ side: 'e', at: -35, from: 21, to: 65, y0: 0.3, y1: 5.4 }],
}
/**
 * Heights and spans of the podium's outside, world metres. The glass front runs on from the dining hall's north wall to
 * `glassTo` with blinds behind it; north of that the wall is blank cream stone. `ceiling` is the hall's, R1's side too.
 */
export const PODIUM = { deck: 6.6, parapet: 7.4, glassTop: 5.4, ceiling: 4.6, glassTo: 5, recessTop: BASE + 2.8, lobbyDepth: 2.5 } as const
export const OLD_HOSTEL: Building = {
  id: 'tower-nw', name: 'Old Hostel', nameConfidence: 'placeholder',
  rect: { x0: -60, x1: -49, z0: -161, z1: -101.5 }, storey: 3.3, floors: 10, height: 33.2, open: [0, 3], voids: [],
  core: { x0: -59.7, x1: -55.4, z0: -136, z1: -127 },
  doors: [{ id: 'old-main', p: [-49, BASE, -131.25], side: 'e', width: 2.4, height: 2.6 }], glazing: [],
}
export const NEW_HOSTEL: Building = {
  id: 'tower-w3', name: 'New Hostel', nameConfidence: 'placeholder',
  rect: { x0: -60.5, x1: -43.5, z0: -94, z1: -27 }, storey: 3.3, floors: 10, height: 33.2, open: [0, 3], voids: [],
  core: { x0: -60.2, x1: -53.2, z0: -65, z1: -56 },
  doors: [{ id: 'new-main', p: [-43.5, BASE, -60.5], side: 'e', width: 2.4, height: 2.6 }], glazing: [],
}
export const ARENA: Building = {
  id: 'sports-block', name: 'Learners Arena', nameConfidence: 'confirmed',
  rect: { x0: 64.3, x1: 107.5, z0: -55, z1: -22 }, storey: 5, floors: 2, height: 15, open: [0, 1],
  voids: [{ id: 'chai-adda', x0: 64.3, x1: 74, z0: -55, z1: -45, levels: [0] }],
  core: { x0: 78.25, x1: 83, z0: -30, z1: -22.3 },
  core2: { x0: 77.8, x1: 83, z0: -46.8, z1: -41 },
  doors: [
    { id: 'arena-main', p: [64.3, BASE, -37], side: 'w', width: 3, height: 2.8 },
    { id: 'arena-tuck', p: [70, BASE, -45], side: 'n', width: 1.4, height: 2.3 },
  ],
  glazing: [
    { side: 'w', at: 64.3, from: -44, to: -30, y0: 0.3, y1: 4.2 },
    // The lounge upstairs: glass all along the west, windows to the south.
    { side: 'w', at: 64.3, from: -40.4, to: -22.7, y0: 5.45, y1: 8.8 },
    { side: 's', at: -22, from: 65, to: 71.2, y0: 5.95, y1: 8.4 },
  ],
}
/**
 * World heights in the swimming pool. Seven risers of 0.15 lead down from the pool doors to the deck. `pit` is how deep
 * the ground must be cut inside `POOL_PIT`, clear of the basin's floor slab.
 */
export const POOL = { deck: BASE - 1.05, risers: 7, water: BASE - 1.14, floor: BASE - 2.35, pit: -2.6, steps: { x0: 85.6, x1: 88.54, tread: 0.42 } } as const
export const BUILDINGS = [BLOCK_A, BLOCK_B, BLOCK_C, R1, PUSHPA_DEVI, OLD_HOSTEL, NEW_HOSTEL, ARENA] as const

/** Raised walkways: shell owners build deck, parapets and colliders. `y` is the deck surface. */
export const BRIDGES: (Box2 & { id: string; y: number; walkable: boolean; confidence: Confidence })[] = [
  { id: 'stone-bridge', x0: -32.5, x1: -16.8, z0: 128, z1: 132, y: y(2), walkable: true, confidence: 'confirmed' },
  { id: 'link-1', x0: -2.6, x1: 1.4, z0: 110, z1: 123.5, y: y(1), walkable: false, confidence: 'confirmed' },
  { id: 'link-2', x0: -2.6, x1: 1.4, z0: 110, z1: 123.5, y: y(2), walkable: true, confidence: 'inferred' },
  { id: 'link-3', x0: -2.6, x1: 1.4, z0: 110, z1: 123.5, y: y(3), walkable: true, confidence: 'inferred' },
]

/**
 * The unfinished tower beside the drive. A solid shell nobody enters, so it is not in `BUILDINGS`. That it stands is
 * certain; its size is a best guess from video frames: a vlogger looking down the drive sees its short end, about
 * 17 m wide and ten storeys high, right across the line the older road map gives the drive.
 */
export const NEW_TOWER = {
  id: 'new-tower', name: 'New tower', nameConfidence: 'placeholder', confidence: 'inferred',
  rect: { x0: 53, x1: 69, z0: 84, z1: 152.6 }, storey: 3.3, floors: 10, height: 33.2,
  /** The ground storey is open between columns, one line every `bay` metres. */
  ground: 'columns', bay: 4,
  /** White sheet fence along the west side (leaves a 7 m plaza north of Gate 2's guard room). */
  hoarding: { x: 51.5, z0: 80, z1: 155.6, height: 2.4 },
} as const
/** The strip the main drive needs beside the tower, kerbs included. Keep it clear of beds, trees and signs. */
export const DRIVE_STRIP: Box2 = { x0: 43, x1: 50, z0: 95, z1: 168 }
