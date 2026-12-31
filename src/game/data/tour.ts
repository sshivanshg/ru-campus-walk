import type { P3 } from '../../types'
import { PLACES, roomById } from '../../world/rooms'
import { unsure } from './places'

/** One stop: the camera's place and aim, and where the visitor is standing if they stop here. */
export interface Stop { title: string; text: string; from: P3; to: P3; stand: P3; heading: number; guess: boolean }
const place = (id: string) => { const p = PLACES.find((x) => x.id === id)!; return { stand: p.spawn, heading: p.heading, guess: unsure(p) } }
const room = (id: string) => {
  const r = roomById(id)
  return { stand: r.spawn, guess: unsure(r), heading: Math.atan2(-((r.x0 + r.x1) / 2 - r.spawn[0]), -((r.z0 + r.z1) / 2 - r.spawn[2])) }
}
const at = (id: string, dx: number, y: number, dz: number): P3 => { const s = roomById(id).spawn; return [s[0] + dx, s[1] + y, s[2] + dz] }

export const TOUR: readonly Stop[] = [
  { title: 'Gate 2', text: 'Every visit starts here. The fountain is just inside, on the left, with a clipped hedge curving behind it.', from: [50.5, 3, 184], to: [44.5, 3.2, 152], ...place('main-gate') },
  { title: 'The forecourt', text: 'Red brick, cream jali and teal glass. Block B is on the left, Block C on the right, with stone bridges between them.', from: [50.4, 7, 131], to: [12, 5, 112.4], ...place('forecourt') },
  { title: 'Miyawaki Forest', text: 'A pocket forest planted close together, so the trees race each other to the light.', from: [48.6, 2.2, 125], to: [40.6, 1.8, 113], ...place('forecourt') },
  { title: 'The inner court', text: 'Everyone crosses this court. Block A stands at the back, with the mess in the two-storey glass box on its north end.', from: [-7.5, 3, 119.6], to: [-34, 5.4, 102], ...place('court') },
  { title: 'The mess', text: 'Two storeys high, with a zigzag floor and a gallery above. The food counter is under the gallery.', from: at('mess', 2, 3.4, 2), to: at('mess', -12.6, 1.2, -8.8), ...room('mess') },
  { title: 'Ashok Goel Library', text: 'Block B, level 2. The curved stair hangs from the ceiling on thin rods, inside an oval atrium.', from: at('library', 1.1, 2.4, -0.5), to: at('library', 13.6, 2.3, 6.8), ...room('library') },
  { title: 'The big neem', text: 'The lone tree on the lawn, with red benches in its shade. Evenings happen here.', from: [38.5, 2.6, 47], to: [23.5, 3.2, 34], ...place('lawn') },
  { title: 'R1 and Pushpa Devi', text: 'R1 is the tall slab. Pushpa Devi Dining Hall is the glass front at its foot, and one of two places to eat.', from: [-8, 4.2, 74], to: [-40, 10, 26], ...place('pushpa-devi') },
  { title: 'Inside Pushpa Devi', text: 'Maroon, mustard and black panels overhead, round tiled columns, and booths along the far wall. The counter is at this end.', from: at('pushpa-devi', -1.4, 2.6, 5.4), to: at('pushpa-devi', -7.5, 1.5, -20), ...room('pushpa-devi') },
  { title: 'A hostel room', text: 'Two beds, two desks, one window, and a chair that is mostly for clothes.', from: at('r1-room', -0.2, 1.75, 0.2), to: at('r1-room', 3.4, 0.9, -0.2), ...room('r1-room') },
  { title: 'The courts', text: 'Tennis and basketball beside the main drive. The floodlights come on after sunset.', from: [56.5, 4.6, 24], to: [80, 1.6, 4], ...place('courts') },
  { title: 'Learners Arena', text: 'The pool, badminton hall, gym and lounge share one roof. Chai Adda sits under its north corner.', from: [47, 4.6, -60], to: [70, 4.4, -38], ...place('arena') },
  { title: 'Football ground', text: 'The Old Hostel looks over the pitch from the far north end. That is the whole campus. Now go and get lost in it.', from: [28, 5.4, -103], to: [-40, 9, -134], ...place('football') },
]
/** The view behind the start screen, and where to look instead when the panel fills the lower part of a tall screen. */
export const START_VIEW = { from: [50.4, 10.5, 160] as P3, to: [4, 1.5, 117] as P3 }
export const START_TALL = { from: [49.6, 10.5, 163] as P3, to: [16, -9, 112] as P3 }
