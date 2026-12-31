import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Colliders, getMaterial, makeCanvasTexture, rng, type MatKey } from '../../kit'
import { useZone, type Zone } from '../../stage'
import type { Cell } from './partition'
import { groundColliders, siteGround } from './surface'

function groundGeometry(cells: readonly Cell[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color()
  for (const { layer, z0, z1, a0, b0, a1, b1 } of cells) {
    const y = layer.y ?? 0, base = pos.length / 3, t = layer.color
    if (t === undefined) c.set('#ffffff')
    else if (typeof t === 'string') c.set(t)
    else c.setRGB(t[0], t[1], t[2])
    for (const [x, z] of [[a1, z1], [b1, z1], [b0, z0], [a0, z0]]) {
      pos.push(x, y, z)
      nor.push(0, 1, 0)
      uv.push(...(layer.uv ? layer.uv(x, z) : [x, -z]))
      col.push(c.r, c.g, c.b)
    }
    if (b1 - a1 > 1e-6) idx.push(base, base + 1, base + 2)
    if (b0 - a0 > 1e-6) idx.push(base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
}

/** Young winter wheat in drilled rows, seen from above. */
function wheatMaterial(): THREE.MeshStandardMaterial {
  const S = 512, r = rng(97)
  const map = makeCanvasTexture(S, S, (g) => {
    g.fillStyle = '#6d6a3c'
    g.fillRect(0, 0, S, S)
    for (let row = 0; row < 16; row++) for (let i = 0; i < 260; i++) {
      const y = (row + 0.5) * (S / 16) + (r() - 0.5) * 17, x = r() * S, l = 5 + r() * 9
      g.strokeStyle = ['#6f9440', '#85a64c', '#5d8138', '#9bb65c'][Math.floor(r() * 4)]
      g.lineWidth = 1.2 + r() * 1.4
      for (const ox of [-S, 0, S]) {
        g.beginPath()
        g.moveTo(x + ox, y)
        g.lineTo(x + ox + (r() - 0.5) * 6, y - l)
        g.stroke()
      }
    }
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat: [1 / 4, 1 / 4] })
  return new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 1 })
}

const grass = (x0: number, x1: number, z0: number, z1: number, surface: Zone['surface'] = 'grass'): Zone => ({ min: [x0, -1, z0], max: [x1, 2.5, z1], indoor: false, surface })
/** Footstep sounds. Boxes keep clear of every building. */
const SURFACES: Zone[] = [
  grass(-19.2, 48.6, -16.5, 70), grass(-33, -22.8, 8.4, 30), grass(-33, -22.8, 43, 53.6), grass(21, 42, 77, 92), grass(21, 32, 125, 158), grass(71.4, 111, 60, 166), grass(-36, 51, -164, -101), grass(-36, 50, -91, -28),
  grass(-40, 36, 203, 250), grass(-75, 43, 169.6, 184), grass(52.9, 110, 169.6, 185), grass(50, 52.9, 174.6, 185), grass(68, 113, -147, -78, 'gravel'), grass(-80, -52, 204, 250, 'gravel'), grass(37, 42.2, 106, 126.6, 'gravel'),
]
function Surface({ zone }: { zone: Zone }) {
  useZone(zone)
  return null
}

/** The campus ground and the country round it: what you see, what you stand on, and how it sounds. */
export function Ground() {
  const { meshes, wheat } = useMemo(() => {
    const byMat = new Map<string, Cell[]>()
    for (const c of siteGround().cells) {
      if (!c.layer.mat) continue
      const list = byMat.get(c.layer.mat)
      if (list) list.push(c)
      else byMat.set(c.layer.mat, [c])
    }
    const wheat = wheatMaterial()
    const meshes = [...byMat].map(([mat, cells]) => {
      const m = new THREE.Mesh(groundGeometry(cells), mat === 'wheat' ? wheat : getMaterial(mat as MatKey, true))
      m.name = `ground ${mat}`
      m.receiveShadow = true
      m.matrixAutoUpdate = false
      return m
    })
    return { meshes, wheat }
  }, [])
  const colliders = useMemo(groundColliders, [])
  useEffect(() => () => {
    meshes.forEach((m) => m.geometry.dispose())
    wheat.map?.dispose()
    wheat.dispose()
  }, [meshes, wheat])
  return (
    <group dispose={null}>
      {meshes.map((m) => <primitive key={m.uuid} object={m} />)}
      <Colliders list={colliders} />
      {SURFACES.map((z) => <Surface key={z.min.join()} zone={z} />)}
    </group>
  )
}
