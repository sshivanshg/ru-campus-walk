import type { P2 } from '../../types'
import { NEW_TOWER } from '../buildings'

/**
 * Compact site geometry in world metres, converted from the campus map research. Contains data (c) OpenStreetMap
 * contributors, ODbL 1.0. Positions are estimates good to about 2-3 m; tree spacing within a row is approximate.
 */
export interface Rect { x0: number; x1: number; z0: number; z1: number }
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 })
export const poly = (r: Rect): P2[] => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]

/** Everything the university's walls enclose, southern parcel included. */
export const BOUNDARY: P2[] = [[-107.5, -173], [119, -173], [117, -22], [114.5, 60], [113, 168], [113, 253], [-113, 253], [-113, 190], [-77, 184], [-77, -6], [-107.5, -6]]
/** The wall line between the campus proper and the approach road. */
export const SOUTH_WALL_Z = 168
/** Gate 2, the way in for everyone, in that wall (aligned flush with the 7 m mainDrive / gateLink at x = 43..50). */
export const GATE = { x0: 43, x1: 50 }

export const ROADS = {
  // Beside the new tower's hoarding, then across to the courts. Read off walking videos, so inferred.
  mainDrive: { width: 7, path: [[46.5, 168], [46.5, 150], [46.5, 95], [48, 80], [53, 62], [53, 0], [54, -18]] },
  mainDriveN: { width: 5, path: [[54, -16], [54.5, -60], [55, -100], [56, -155], [56, -166]] },
  gateLink: { width: 7, path: [[46.5, 168], [46.5, 191]] },
  crossN: { width: 4, path: [[-64.5, 72], [-28, 72], [15, 73], [50, 73]] },
  // Straight from the drive towards the podium's north door, then round its corner to the west road.
  crossMid: { width: 4.4, path: [[-64.5, -24.6], [-33, -24.6], [-25, -19], [53, -19]] },
  podiumNorth: { width: 4, path: [[-35, -14.5], [-30.5, -14.5], [-22, -19]] },
  crossLawn: { width: 5, path: [[-64.5, -97.7], [-45, -97.7], [0, -97], [53, -96]] },
  northLane: { width: 6, path: [[-70, -169], [0, -168.5], [56, -168], [97, -168]] },
  oldFront: { width: 4, path: [[-42, -166], [-42, -98]] },
  newFront: { width: 4, path: [[-41.3, -26], [-41.3, -96]] },
  // The paver path along the dining hall lawn, and its links to the podium.
  avenue: { width: 3, path: [[-21, 71.5], [-21, -28]] },
  avenueN: { width: 3, path: [[-21, -26.5], [-41, -26.5]] },
  linkN: { width: 2.4, path: [[-34, 7], [-20.5, 7]] },
  linkM: { width: 2.4, path: [[-34, 31.5], [-20.5, 31.5]] },
  linkS: { width: 2.4, path: [[-34, 41.5], [-20.5, 41.5]] },
  linkDoor: { width: 4, path: [[-34, 56], [-20.5, 56]] },
  westService: { width: 7, path: [[-68, -168], [-67, -60], [-68, 20], [-68, 100], [-67, 163.7]] },
  southService: { width: 7, path: [[-67, 163.7], [44, 163.7]] },
  annexLane: { width: 5, path: [[-80, -170], [-78.5, -100], [-78, -8]] },
  eastLink: { width: 5, path: [[54, -17], [100, -16], [117, -17], [122, -18]] },
  approachN: { width: 7, path: [[-78, 192], [-62, 188], [45, 188], [90, 189], [103, 197.5]] },
  approachS: { width: 7, path: [[-78, 195], [-62, 197], [46, 197]] },
  approachE: { width: 6, path: [[98, 197], [122, 197.2]] },
  approachW: { width: 8, path: [[-76, 193.5], [-99.6, 195], [-113, 193.6], [-124, 187.2], [-134, 184.7], [-307, 182.6], [-374, 182.2]] },
  parkingLoop: { width: 5, path: [[43, 189], [42.7, 199.2], [42.2, 227.3], [41.9, 239.2], [43.8, 245], [48.9, 247.2], [93.2, 247.5], [98, 245.4], [99.5, 239.9], [99.3, 205], [97, 198]] },
  parkingA: { width: 5, path: [[42.5, 211.4], [99.3, 211.8]] },
  parkingB: { width: 5, path: [[42.2, 228], [99.5, 228.4]] },
} satisfies Record<string, { width: number; path: P2[] }>

/** Public roads outside the wall. */
export const OUTER_ROADS: { width: number; path: P2[] }[] = [
  { width: 5, path: [[113.7, 700], [113.7, 521], [119.9, 197.2], [120.5, 99.3], [122.3, -16.9], [124.2, -144.1], [126.8, -315.2], [133, -700]] },
  { width: 10.5, path: [[-640, -832], [-528.6, -390.1], [-457.8, -106.6], [-356.8, 297.7], [-324.8, 423.6], [-250, 725]] },
  { width: 10.5, path: [[-660, -842], [-485.7, -142], [-375.4, 303.1], [-363.2, 349.3], [-268, 725]] },
]

/** The arc behind the fountain: a clipped hedge, from the service road round to the drive. */
export const FOUNTAIN_ARC: P2[] = [[30.5, 158], [30.8, 155], [31.6, 152.1], [32.9, 149.4], [34.7, 147], [36.9, 145.1], [39.5, 143.7], [42.2, 142.8]]
/** Miyawaki Forest bed, west of the drive. */
export const ISLAND: P2[] = [[42.4, 104.5], [42.4, 127.6], [40.4, 127.2], [36.6, 120.5], [36.6, 112.5]]

export const COURTS_PAD = rect(59, 100, -12.4, 57.4)
export const BASKETBALL: P2[] = [[69, 4.25], [87, 4.25]]
export const TENNIS: P2[] = [[68.75, 38.45], [86.65, 38.45]]
/** 80 x 50 m, long side east-west: the only way the published size fits the mapped field. */
export const FOOTBALL: P2 = [5, -133]
export const VOLLEYBALL: P2[] = [[80, 147], [96, 147], [-13.6, 14.5]]
/** Sand round the volleyball court beside the paver path, and the worn pitch north of it. Both inferred from video. */
export const VOLLEY_SAND = rect(-19, -8.2, 3.6, 25.4)
export const PITCH = rect(-15, 7, -9, 2)
/** The building site round the new tower, inside its hoarding. The strip next to the drive stays outside. */
export const PLAZA = rect(NEW_TOWER.hoarding.x, NEW_TOWER.rect.x1 + 2, NEW_TOWER.hoarding.z0, NEW_TOWER.hoarding.z1)
/** The hoarding's line, closed. Its north-west corner is cut so the drive's bend clears it. */
export const HOARDING: P2[] = [[PLAZA.x0, PLAZA.z1], [PLAZA.x0, PLAZA.z0 + 4], [PLAZA.x0 + 1.4, PLAZA.z0], [PLAZA.x1, PLAZA.z0], [PLAZA.x1, PLAZA.z1]]
export const PARKING = rect(45, 99, 203, 250)
export const PRACTICE = rect(68, 113, -147, -78)
export const SAND: P2[] = [[77, 65], [85, 65], [87, 74], [85, 87], [77, 87], [75, 78]]
/** The big neem on the lawn. */
export const NEEM: P2 = [24.5, 36]
export const FLAG_COURT: P2 = [-18, 106]
/** Raised paving between the academic blocks, a centimetre under the doorsteps so thresholds always win. */
export const COURT_Y = 0.14
/** Noticeable raised kerb height for Gate 2's stone path, side entry, and guard room, flush with the SW/NW brick pillars at x = 50 (curtain area stays at y = 0). */
export const GATE_PLATFORM_Y = 0.16
export const GATE_PLATFORM_RECTS = [
  rect(50.0, 59.5, 162.6, 168.5), // side entry pillars + side entry + guard room (ends at NW pillar north face z = 162.6)
  rect(50.0, 52.9, 168.5, 174.6), // approach stone path right outside side entry, aligned with pillars & side entry
] as const
export const COURT_RECTS = {
  west: rect(-32.4, -5.7, 87, 123.4),
  north: rect(-20.3, -5.7, 77.6, 87),
  passage: rect(-5.7, 18, 110, 123.4),
  south: rect(-32.4, -16.95, 123.4, 159.4),
}
/** The way down from the court to the north path: a plain ramp beside the mess glass, and three broad shallow steps. */
export const RAMP = rect(-31, -26, 79, 87)
export const COURT_STEPS = { x0: -25.6, x1: -20.3, z0: 87, tread: 1.5, risers: 3 } as const
/** Tops and extents of the treads below court level. The last riser lands on the ground. */
export const COURT_TREADS: (Rect & { y: number })[] = Array.from({ length: COURT_STEPS.risers - 1 }, (_, i) => ({
  ...rect(COURT_STEPS.x0, COURT_STEPS.x1, COURT_STEPS.z0 - (i + 1) * COURT_STEPS.tread, COURT_STEPS.z0 - i * COURT_STEPS.tread), y: COURT_Y * (1 - (i + 1) / COURT_STEPS.risers),
}))
/** Block A's undercroft and Block B's passage bring their own floors; plain paving waits underneath. */
export const COVERED_RECTS = [rect(-38.5, -32.4, 100, 159.4), rect(-16.95, -10, 123.4, 159.5)]
/** No ground under the swimming pool, so its basin can go down. */
export const POOL_PIT = rect(84.3, 106.9, -54.4, -22.6)

/** Buildings nobody enters. */
export const SHELLS = {
  annexW: rect(-101, -81, -56, -10.5),
  shedNW: rect(-95, -85, -167, -141),
  shedNE: rect(64, 93, -161, -149),
  cabinE: rect(62, 67, -109, -97.5),
  gateCabin: rect(51.1, 59.5, 162.6, 168.5),
  hutS: rect(26, 34.5, 242, 252),
  blockS1: rect(-105, -81, 207.5, 224.5),
  blockS2: rect(-105, -81, 231.5, 248.5),
  // Outside the wall; pulled in 2.8 m to leave room for the mapped trees along it.
  newStructureW: rect(-105, -79.8, 5, 16),
}
/** Neighbours' sheds west of the campus, roof outlines only. Height is a guess. */
export const WAREHOUSES: Rect[] = [
  rect(-303, -219, -578, -422), rect(-398, -315, -586, -543), rect(-325, -211, -395, -304), rect(-341, -212, -276, -191), rect(-354, -291, -173, -42),
  rect(-266, -221, -168, -42), rect(-264, -223, -24, 54), rect(-205, -120, 15, 56), rect(-270, -120, 74, 105), rect(-165, -120, 110, 179),
  rect(-307, -252, 113, 144), rect(-317, -246, 145, 175), rect(-283, -225, 199, 236), rect(-218, -189, 252, 329), rect(-175, -128, 256, 360), rect(-209, -160, 501, 543),
]
/** High-voltage towers. The line crosses the campus; exact spots are read from one aerial photo. */
export const PYLONS: P2[] = [[-77, 625], [28, 277], [134, -73], [240, -423]]

export type TreeGroup = 'neem' | 'wall' | 'west' | 'drive' | 'young' | 'court' | 'south' | 'median' | 'parking' | 'forest'
const row = (group: TreeGroup, n: number, a: P2, b: P2): [TreeGroup, number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0
    return [group, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  })
/** Every mapped tree. Rows standing on a wall line or a kerb are nudged less than 1.5 m to clear it. */
export const TREES: [TreeGroup, x: number, z: number][] = [
  ['neem', ...NEEM], ['south', 111, 183], ['south', 18, 204],
  ...row('wall', 10, [111, 2], [111, 72]),
  ...row('wall', 8, [110, 95], [110, 165]),
  ...row('drive', 7, [45.5, -85], [45.5, -28]),
  ...row('drive', 9, [45.5, -8], [45.5, 62]),
  ...row('young', 5, [17, 62], [45, 63]),
  ...row('young', 6, [22, 76.4], [42, 76.4]),
  ...row('west', 16, [-78.6, 8], [-79, 130]),
  ...row('court', 4, [57.6, -5], [57.6, 25]),
  ['drive', 58.6, 66], ['drive', 58.6, 73.5],
  ...row('wall', 4, [114, -150], [115, -122]),
  ...row('south', 12, [-50, 176], [38, 176]),
  ...row('south', 9, [56, 180], [90, 180]),
  ...row('median', 10, [-55, 192.5], [32, 192.5]),
  ...row('median', 6, [53, 194], [86, 194]),
  ...row('south', 6, [-32, 249], [0, 249]),
  ...row('parking', 5, [49.5, 220], [95, 220]),
  ...row('parking', 5, [49.5, 237], [95, 237]),
  ...row('parking', 7, [50, 251.4], [96, 251.4]),
  ['forest', 39.6, 110], ['forest', 40.6, 115], ['forest', 39, 121], ['young', 30, 92], ['young', 38, 85], ['young', 29, 135], ['young', 25, 130],
]
