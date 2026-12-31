import { expect, test } from 'vitest'
import { PLACES, ROOMS } from '../src/world/rooms'
import { ARENA } from '../src/world/buildings'
import { TRAVEL, unsure } from '../src/game/data/places'
import { TOUR } from '../src/game/data/tour'
import { PINS, nearestPin } from '../src/game/ui/mapPins'
import { whereAt } from '../src/game/ui/mapArt'
import { SUNK, roomById } from '../src/world/rooms'

test('every pin on the map owns its own centre, also on a small phone', () => {
  for (const width of [150, 225, 270, 445]) {
    const height = (width * 372) / 204
    for (const p of PINS) expect(nearestPin(p.at[0] * width, p.at[1] * height, width, height), `${p.id} at ${width}px`).toBe(p.id)
    // A finger is not exact: 9 px off must still mean the same pin.
    for (const p of PINS) for (const [dx, dy] of [[9, 0], [-9, 0], [0, 9], [0, -9]]) expect(nearestPin(p.at[0] * width + dx, p.at[1] * height + dy, width, height), `${p.id} at ${width}px, ${dx} ${dy}`).toBe(p.id)
  }
  expect(nearestPin(2, 2, 270, 492)).toBeNull()
})

test('the place label names the smallest spot and says when it is a guess', () => {
  const chai = PLACES.find((p) => p.id === 'chai-adda')!
  expect(whereAt(chai.spawn[0], chai.spawn[1], chai.spawn[2])).toEqual({ name: 'Chai Adda', guess: true })
  expect(whereAt(ARENA.rect.x0 + 6, 9, chai.spawn[2]).name).not.toBe('Chai Adda')
  for (const r of ROOMS) expect(whereAt(...r.spawn), r.id).toEqual({ name: r.name, guess: unsure(r) })
  expect(whereAt(46.5, 0, 174)).toEqual({ name: 'Gate 2', guess: false })
})

test('fast travel sets people down inside the room they picked', () => {
  for (const r of ROOMS) {
    const { p } = TRAVEL.find((t) => t.id === `room:${r.id}`)!
    expect(p[0] > r.x0 && p[0] < r.x1 && p[2] > r.z0 && p[2] < r.z1 && p[1] === r.spawn[1], r.id).toBe(true)
  }
})

test('the foot of the lecture theatre is still the lecture theatre', () => {
  const hall = roomById(SUNK.room)
  for (let x = hall.x0 + 0.5; x < hall.x1; x += 1) for (let z = hall.z0 + 0.5; z < hall.z1; z += 1)
    for (const y of [hall.spawn[1], hall.spawn[1] - SUNK.depth]) expect(whereAt(x, y, z).name, `${x} ${y} ${z}`).toBe(hall.name)
})

test('rooms say what is really known about them', () => {
  for (const r of ROOMS) {
    const { blurb } = TRAVEL.find((t) => t.id === `room:${r.id}`)!
    if (blurb.startsWith('No photo')) expect(r.look, r.id).toBe('unknown')
    if (r.look === 'inferred') expect(blurb, r.id).toMatch(/guess/)
  }
})

test('the guided tour marks the same best guesses as the map', () => {
  const sources = [...PLACES, ...ROOMS]
  for (const stop of TOUR) {
    const source = sources.find((s) => s.spawn.every((v, i) => v === stop.stand[i]))
    expect(source, stop.title).toBeDefined()
    expect.soft(stop.guess, stop.title).toBe(unsure(source!))
  }
})
