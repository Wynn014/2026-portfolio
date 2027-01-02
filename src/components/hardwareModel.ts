import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** My devices, modelled from photos. One unit is 10 cm. The phone is to size, the rest is estimated. */

const mat = (color: string, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
const glow = (color: string, power = 2.2) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: power })

function box(w: number, h: number, d: number, m: THREE.Material, r = 0.04) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number) {
  o.position.set(x, y, z)
  return o
}

function rod(radius: number, length: number, m: THREE.Material, parts = 28) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, parts), m)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** Joins all parts that share a material, so a detailed model stays quick to draw. */
function weld(g: THREE.Group) {
  g.updateMatrixWorld(true)
  const home = g.matrixWorld.clone().invert()
  const sets = new Map<string, THREE.Mesh[]>()
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    const key = `${(o.material as THREE.Material).uuid}${o.castShadow}`
    sets.set(key, [...(sets.get(key) ?? []), o])
  })
  for (const set of sets.values()) {
    if (set.length < 2) continue
    const shapes = set.map((o) => {
      const shape = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(home.clone().multiply(o.matrixWorld))
      shape.clearGroups()
      o.geometry.dispose()
      o.removeFromParent()
      return shape
    })
    const one = new THREE.Mesh(mergeGeometries(shapes), set[0].material)
    one.castShadow = set[0].castShadow
    one.receiveShadow = true
    for (const shape of shapes) shape.dispose()
    g.add(one)
  }
  return g
}

const metal = mat('#c3c9cf', 0.3, 0.8)
const hole = mat('#08090b', 0.9)
const gold = mat('#d8ab4a', 0.35, 0.8)

/** A socket that faces backwards. */
function port(w: number, h: number, rim: THREE.Material = metal, pins = true) {
  const g = new THREE.Group()
  g.add(box(w, h, 0.05, rim, 0.01), at(box(w * 0.78, h * 0.74, 0.02, hole, 0.006), 0, 0, -0.022))
  if (pins) for (let i = 0; i < 5; i++) g.add(at(box(w * 0.05, h * 0.2, 0.01, gold, 0.002), (i - 2) * w * 0.12, h * 0.2, -0.033))
  return g
}

function screw(x: number, y: number, z: number) {
  const g = at(new THREE.Group(), x, y, z)
  const head = rod(0.032, 0.02, metal, 18)
  head.rotation.x = Math.PI / 2
  g.add(head, at(box(0.042, 0.008, 0.01, hole, 0.002), 0, 0, -0.008), at(box(0.008, 0.042, 0.01, hole, 0.002), 0, 0, -0.008))
  return g
}

/** A flat shape with round corners, such as a phone. */
function slab(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = w / 2
  const y = h / 2
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

function thick(w: number, h: number, d: number, r: number, m: THREE.Material, bevel = 0.02) {
  const shape = new THREE.ExtrudeGeometry(slab(w - bevel * 2, h - bevel * 2, r), { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 14 })
  shape.translate(0, 0, -d / 2 + bevel)
  const mesh = new THREE.Mesh(shape, m)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** Spots that the spec labels point at. */
function mark<T extends THREE.Object3D>(g: T, spots: Record<string, [number, number, number]>) {
  for (const [name, [x, y, z]] of Object.entries(spots)) {
    const o = at(new THREE.Object3D(), x, y, z)
    o.name = name
    g.add(o)
  }
  return g
}

function picture(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  if (c) paint(c)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** A flat printed label. */
function print(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, px = 300) {
  const m = new THREE.MeshStandardMaterial({ map: picture(w * px, h * px, paint), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)
}

function wood() {
  return picture(1024, 512, (c) => {
    c.fillStyle = '#6a392a'
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 230; i++) {
      const y = (i * 97.3) % 512
      const bend = 5 + ((i * 31) % 13)
      c.strokeStyle = i % 3 ? `rgba(70,28,12,${0.07 + ((i * 7) % 10) / 60})` : `rgba(176,104,80,${0.08 + ((i * 5) % 10) / 80})`
      c.lineWidth = 0.6 + ((i * 13) % 20) / 8
      c.beginPath()
      for (let x = 0; x <= 1024; x += 16) c.lineTo(x, y + Math.sin(x / 210 + i * 0.05) * bend + Math.sin(x / 67 + i) * 1.4)
      c.stroke()
    }
  })
}

/** Lets light through round holes. */
function holes(cols: number, rows: number) {
  const t = picture(cols * 24, rows * 24, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, cols * 24, rows * 24)
    c.fillStyle = '#000'
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      c.beginPath()
      c.arc(i * 24 + 12, j * 24 + 12, 7, 0, 7)
      c.fill()
    }
  })
  t.colorSpace = THREE.NoColorSpace
  return t
}

export function buildModem() {
  const g = new THREE.Group()
  const white = mat('#dcd8d0', 0.5)
  g.add(at(box(1.9, 0.42, 1.3, white, 0.09), 0, 0.27, 0))
  for (const x of [-0.75, 0.75]) for (const z of [-0.5, 0.5]) g.add(at(box(0.14, 0.1, 0.14, white), x, 0.05, z))
  const dark = mat('#2b2c29', 0.9)
  const lit = glow('#7fd000', 0.75)
  // Front vents, with the light of the LEDs behind the upper ones
  const groups = [[-0.62, 0.33, 5], [-0.33, 0.13, 5], [-0.05, 0.3, 5], [0.3, 0.3, 3], [0.6, 0.2, 3], [0.79, 0.07, 3]]
  for (const [x, w, n] of groups) for (let i = 0; i < n; i++) g.add(at(box(w, 0.018, 0.02, (i === 0 && x < 0.5) || (x === -0.05 && i < 3) ? lit : dark, 0.008), x, 0.4 - i * 0.055, 0.65))
  const led = glow('#8fe800', 1.15)
  const off = mat('#b9b5ac', 0.7)
  ;[1, 1, 0, 1, 1, 1, 1, 1, 0, 1].forEach((on, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 20), on ? led : off)
    g.add(at(m, -0.52 + i * 0.115, 0.484, 0.38))
  })
  const name = print(0.9, 0.16, (c) => {
    c.fillStyle = '#26306b'
    c.font = '600 31px "IBM Plex Sans", sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillText('Globe AT HOME', 150, 25)
    c.beginPath()
    c.arc(22, 24, 10, 0, 7)
    c.lineWidth = 5
    c.strokeStyle = '#26306b'
    c.stroke()
  })
  name.rotation.x = -Math.PI / 2
  g.add(at(name, 0, 0.483, -0.04))
  const sticker = at(box(0.6, 0.008, 0.16, mat('#2a4a86', 0.5), 0.003), -0.42, 0.484, -0.48)
  g.add(sticker)
  // Seam, side vents and the names under the lights
  const seam = mat('#a8a399', 0.8)
  const line = thick(1.904, 1.304, 0.008, 0.085, seam, 0.002)
  line.rotation.x = -Math.PI / 2
  g.add(at(line, 0, 0.2, 0))
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) g.add(at(box(0.012, 0.17, 0.022, dark, 0.005), s * 0.948, 0.31, -0.42 + i * 0.07))
  for (let i = 0; i < 9; i++) g.add(at(box(0.5, 0.008, 0.016, seam, 0.003), 0.5, 0.481, -0.2 - i * 0.045))
  for (let i = 0; i < 10; i++) g.add(at(box(0.055, 0.005, 0.01, seam, 0.002), -0.52 + i * 0.115, 0.483, 0.435))
  // Two flat antennas at the back corners
  for (const k of [-1, 1]) {
    const arm = at(new THREE.Group(), k * 0.86, 0.3, -0.72)
    arm.rotation.z = -k * 0.05
    arm.add(at(box(0.17, 1.5, 0.075, white, 0.035), 0, 0.72, 0), at(box(0.13, 0.16, 0.14, white, 0.04), 0, 0, 0.04))
    g.add(arm)
  }
  mark(g, { 'modem-name': [0.3, 0.48, -0.04], 'modem-wifi': [0.9, 1.35, -0.72], 'modem-lights': [-0.5, 0.49, 0.38], 'modem-fiber': [-0.78, 0.26, -0.7], 'modem-ports': [0.1, 0.34, -0.68], 'modem-phone': [-0.56, 0.3, -0.68] })
  // Back: fiber, phone, four network ports, power
  const back = -0.645
  const green = mat('#3f9e5a', 0.5)
  g.add(at(box(0.13, 0.13, 0.1, green, 0.015), -0.78, 0.26, back), at(port(0.13, 0.13, seam), -0.56, 0.26, back))
  for (let i = 0; i < 4; i++) g.add(at(port(0.17, 0.15, mat('#d9a21b', 0.5)), -0.3 + i * 0.2, 0.26, back))
  const jack = rod(0.055, 0.05, dark)
  jack.rotation.x = Math.PI / 2
  g.add(at(jack, 0.56, 0.26, back), at(box(0.1, 0.1, 0.05, dark, 0.02), 0.76, 0.26, back))
  return weld(g)
}

export function buildRouter() {
  const g = new THREE.Group()
  const cream = mat('#e4dac6', 0.42)
  const black = mat('#15171a', 0.35)
  g.add(at(box(2.06, 0.13, 1.36, black, 0.05), 0, 0.13, 0))
  g.add(at(box(2.1, 0.2, 1.42, cream, 0.09), 0, 0.27, 0))
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(at(box(0.02, 0.018, 1.2, black, 0.008), s * 1.05, 0.2 + i * 0.038, 0))
  // Black strip with the status lights
  g.add(at(box(1.36, 0.19, 0.05, mat('#08090b', 0.15), 0.02), 0, 0.235, 0.7))
  const led = glow('#0cdc32', 1.25)
  for (const x of [-0.42, -0.3, -0.06, 0.06]) g.add(at(box(0.075, 0.022, 0.02, led, 0.008), x, 0.25, 0.725))
  const badge = print(0.78, 0.15, (c) => {
    c.fillStyle = '#8d8f90'
    c.fillRect(0, 0, 400, 80)
    c.fillStyle = '#eef0f0'
    c.font = '700 34px "IBM Plex Sans", sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillText('TP-LINK', 117, 24)
  })
  badge.rotation.x = -Math.PI / 2
  g.add(at(badge, 0, 0.3725, 0.08))
  for (const s of [-1, 1]) {
    g.add(at(box(0.16, 0.16, 0.2, cream, 0.05), s * 0.78, 0.28, -0.76))
    const stick = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 1.35, 6, 20), mat('#ece7dc', 0.45))
    stick.castShadow = true
    stick.rotation.z = -s * 0.09
    g.add(at(stick, s * 0.84, 1.02, -0.8))
    // Hinge and the collar of the antenna
    const hinge = rod(0.07, 0.24, black)
    hinge.rotation.z = Math.PI / 2
    const collar = rod(0.075, 0.12, cream)
    collar.rotation.z = -s * 0.09
    g.add(at(hinge, s * 0.78, 0.3, -0.84), at(collar, s * 0.785, 0.42, -0.8))
  }
  // Air slots on the top, a seam, and feet
  const groove = mat('#b7ac95', 0.8)
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) g.add(at(box(0.4, 0.008, 0.02, groove, 0.003), s * 0.68, 0.371, -0.5 + i * 0.05))
  g.add(at(box(1.9, 0.006, 0.01, groove, 0.002), 0, 0.371, 0.48))
  for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) g.add(at(rod(0.07, 0.08, black), x, 0.04, z))
  mark(g, { 'router-name': [0.2, 0.38, 0.08], 'router-wifi': [0.9, 1.3, -0.8], 'router-os': [-0.42, 0.25, 0.73], 'router-chip': [-0.7, 0.38, 0.2], 'router-in': [-0.45, 0.33, -0.73], 'router-out': [0.18, 0.33, -0.73] })
  const words = print(1.2, 0.07, (c) => {
    c.fillStyle = '#9aa1a6'
    c.font = '600 11px "IBM Plex Sans", sans-serif'
    c.textAlign = 'center'
    ;['PWR', 'SYS', 'WLAN', 'LAN'].forEach((n, i) => c.fillText(n, [54, 90, 160, 198][i], 14))
  })
  g.add(at(words, 0, 0.2, 0.7285))
  // Back: internet port in blue, four home ports in yellow, power and reset
  const back = -0.7
  g.add(at(port(0.17, 0.16, mat('#2f6fd0', 0.5)), -0.45, 0.25, back))
  for (let i = 0; i < 4; i++) g.add(at(port(0.17, 0.16, mat('#d9a21b', 0.5)), -0.2 + i * 0.19, 0.25, back))
  const jack = rod(0.05, 0.05, black)
  jack.rotation.x = Math.PI / 2
  g.add(at(jack, 0.57, 0.25, back), at(box(0.05, 0.05, 0.04, black, 0.01), -0.62, 0.25, back))
  return weld(g)
}

/** REDMI Note 17 Pro 5G, 163 x 78 x 8.6 mm, on a small round stand. */
export function buildPhone(screen: string, ready: () => void) {
  const g = new THREE.Group()
  const turn = new THREE.Group()
  const body = new THREE.Group()
  const shell = mat('#343a43', 0.42, 0.3)
  const rail = mat('#3a3f47', 0.28, 0.85)
  const glass = mat('#050607', 0.08, 0.2)
  body.add(thick(0.783, 1.635, 0.066, 0.12, rail, 0.014), at(thick(0.765, 1.617, 0.03, 0.115, shell, 0.012), 0, 0, -0.03), at(thick(0.765, 1.617, 0.02, 0.115, glass, 0.008), 0, 0, 0.032))
  // Volume, power, antenna lines
  body.add(at(box(0.014, 0.24, 0.026, rail, 0.006), 0.393, 0.3, 0), at(box(0.014, 0.13, 0.026, rail, 0.006), 0.393, 0.03, 0))
  for (const y of [-0.62, 0.62]) for (const s of [-1, 1]) body.add(at(box(0.006, 0.012, 0.064, shell, 0.002), s * 0.3905, y, 0))
  // Camera island: two stacked lenses and the flash
  const island = at(new THREE.Group(), 0.135, 0.52, -0.06)
  island.add(thick(0.46, 0.47, 0.05, 0.13, rail, 0.016), at(thick(0.42, 0.43, 0.02, 0.115, shell, 0.006), 0, 0, -0.022))
  const ring = mat('#70767f', 0.22, 0.9)
  for (const y of [-0.1, 0.1]) {
    for (const [radius, depth, z, m] of [[0.092, 0.03, -0.035, ring], [0.08, 0.034, -0.037, glass], [0.04, 0.036, -0.038, mat('#101c2c', 0.1, 0.5)], [0.018, 0.038, -0.039, mat('#2f5d8c', 0.05, 0.6)]] as const) {
      const disc = rod(radius, depth, m, 44)
      disc.rotation.x = Math.PI / 2
      island.add(at(disc, 0.1, y, z))
    }
  }
  const flash = rod(0.04, 0.02, mat('#f2e6c8', 0.3), 30)
  flash.rotation.x = Math.PI / 2
  island.add(at(flash, -0.11, 0.1, -0.03))
  body.add(island)
  const name = print(0.3, 0.09, (c) => {
    c.fillStyle = '#9ba3ad'
    c.font = '600 40px Saira, sans-serif'
    c.textBaseline = 'middle'
    c.fillText('REDMI', 8, 30)
  }, 600)
  name.rotation.y = Math.PI
  body.add(at(name, 0.18, -0.66, -0.0465))
  weld(body)

  const face = new THREE.ShapeGeometry(slab(0.735, 1.585, 0.1), 14)
  const spot = face.attributes.position
  const uv = face.attributes.uv
  for (let i = 0; i < spot.count; i++) uv.setXY(i, spot.getX(i) / 0.735 + 0.5, spot.getY(i) / 1.585 + 0.5)
  const shown = new THREE.TextureLoader().load(screen, ready)
  shown.colorSpace = THREE.SRGBColorSpace
  shown.anisotropy = 8
  body.add(at(new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: shown, toneMapped: false })), 0, 0, 0.0435))
  const eye = new THREE.Mesh(new THREE.CircleGeometry(0.017, 24), new THREE.MeshBasicMaterial({ color: '#000' }))
  body.add(at(eye, 0, 0.745, 0.045))

  mark(body, { 'phone-screen': [0.37, 0.5, 0.05], 'phone-chip': [-0.37, 0.15, 0.05], 'phone-battery': [0.37, -0.35, 0.05], 'phone-app': [-0.37, -0.5, 0.05], 'phone-camera': [0.235, 0.62, -0.1], 'phone-wide': [0.235, 0.42, -0.1], 'phone-charge': [-0.2, -0.45, -0.05] })
  body.position.y = 0.93
  body.rotation.x = -0.1
  turn.add(body)
  const stand = mat('#23282e', 0.75, 0.2)
  turn.add(at(box(0.5, 0.1, 0.2, stand, 0.03), 0, 0.12, 0.07))
  g.add(at(rod(0.42, 0.07, stand, 64), 0, 0.035, 0), turn)
  return { group: g, turn }
}

/** MSI Thin 15 B12UCX, 359 x 254 x 22 mm. The screen shows my real fastfetch. */
export function buildLaptop(screen: string, ready: () => void) {
  const g = new THREE.Group()
  const grey = mat('#4a4f57', 0.42, 0.55)
  const deck = mat('#33373d', 0.5, 0.45)
  const black = mat('#0b0c0e', 0.6)
  const W = 3.59
  const D = 2.54
  const flat = (w: number, d: number, h: number, r: number, m: THREE.Material) => {
    const o = thick(w, d, h, r, m, Math.min(0.02, h / 3))
    o.rotation.x = -Math.PI / 2
    return o
  }
  const fixed = new THREE.Group()
  fixed.add(at(flat(W, D, 0.17, 0.08, grey), 0, 0.13, 0), at(flat(W - 0.06, D - 0.1, 0.016, 0.06, deck), 0, 0.215, 0.02))
  for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) fixed.add(at(rod(0.09, 0.05, black), x, 0.025, z))
  // Keyboard with its blue light, and the number pad
  const glowing = new THREE.Mesh(new THREE.PlaneGeometry(3.18, 1.12), glow('#1f62ff', 0.55))
  glowing.rotation.x = -Math.PI / 2
  g.add(at(glowing, 0, 0.2245, -0.32))
  const caps = ['` 1 2 3 4 5 6 7 8 9 0 - = <-', 'Tab Q W E R T Y U I O P [ ] \\', 'Caps A S D F G H J K L ; \' Enter', 'Shift Z X C V B N M , . / Shift', 'Ctrl Fn Win Alt _ Alt Ctrl < v >']
  const size: Record<string, number> = { '<-': 1.9, Tab: 1.5, '\\': 1.4, Caps: 1.75, Enter: 2.15, Shift: 2.45, Ctrl: 1.25, Fn: 1, Win: 1, Alt: 1.05, _: 4.95 }
  const letters: [string, number, number][] = []
  const unit = 0.163
  const key = (x: number, z: number, w: number, d: number, name = '') => {
    fixed.add(at(box(w - 0.022, 0.03, d - 0.022, black, 0.01), x + w / 2, 0.236, z))
    if (name && name !== '_') letters.push([name, x + w / 2, z])
  }
  for (let i = 0; i < 19; i++) key(-1.58 + i * 0.1665, -0.81, 0.1665, 0.12, i === 0 ? 'Esc' : i < 13 ? `F${i}` : '')
  caps.forEach((row, j) => {
    const names = row.split(' ')
    const wide = names.reduce((sum, n) => sum + (size[n] ?? 1), 0)
    let x = -1.58
    for (const n of names) {
      const w = (size[n] ?? 1) * unit * (14.9 / wide)
      key(x, -0.655 + j * 0.177, w, 0.177, n)
      x += w
    }
  })
  ;['N / * -', '7 8 9 +', '4 5 6 +', '1 2 3 =', '0 0 . ='].forEach((row, j) => row.split(' ').forEach((n, i) => key(0.875 + i * 0.172, -0.655 + j * 0.177, 0.17, 0.177, n)))
  const ink = print(3.2, 1.14, (c) => {
    c.fillStyle = '#7fa6ff'
    c.font = '500 15px "IBM Plex Sans", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const [n, x, z] of letters) c.fillText(n, (x + 1.6) * 320, (z + 0.32 + 0.57) * 320)
  }, 320)
  ink.rotation.x = -Math.PI / 2
  g.add(at(ink, 0, 0.2525, -0.32))
  // Touchpad, power button, stickers
  fixed.add(at(flat(1.06, 0.66, 0.008, 0.03, grey), -0.28, 0.224, 0.78), at(box(0.2, 0.014, 0.08, grey, 0.006), 1.5, 0.228, -1.02))
  for (const [x, w, c] of [[-1.5, 0.2, '#2b67c9'], [-1.26, 0.2, '#4d8f2f']] as const) fixed.add(at(box(w, 0.006, 0.2, mat(c, 0.5), 0.002), x, 0.226, 0.98))
  // Sides: two air outlets and the sockets
  for (const k of [-1, 1]) for (let i = 0; i < 12; i++) fixed.add(at(box(0.012, 0.07, 0.03, black, 0.004), k * (W / 2 - 0.002), 0.13, -1.05 + i * 0.05))
  for (const [k, z, w, h] of [[1, -0.25, 0.16, 0.11], [1, 0, 0.14, 0.05], [1, 0.22, 0.13, 0.05], [1, 0.44, 0.09, 0.035], [-1, -0.25, 0.08, 0.08], [-1, 0, 0.13, 0.05], [-1, 0.22, 0.13, 0.05]]) {
    const hole = port(w, h, metal, false)
    hole.rotation.y = k > 0 ? -Math.PI / 2 : Math.PI / 2
    fixed.add(at(hole, k * (W / 2 - 0.014), 0.13, z))
  }
  for (const x of [-1.15, 1.15]) {
    const hinge = rod(0.055, 0.5, black)
    hinge.rotation.z = Math.PI / 2
    fixed.add(at(hinge, x, 0.215, -D / 2 + 0.08))
  }
  // Lid, leaning back a little
  const lid = at(new THREE.Group(), 0, 0.22, -D / 2 + 0.08)
  lid.rotation.x = -0.27
  const H = 2.28
  lid.add(at(thick(W, H, 0.05, 0.07, grey, 0.015), 0, H / 2, -0.02), at(thick(W - 0.03, H - 0.03, 0.012, 0.06, black, 0.004), 0, H / 2, 0.01))
  lid.add(at(rod(0.013, 0.01, mat('#22344a', 0.2), 20), 0, H - 0.055, 0.018))
  const logo = (text: string, w: number, color: string) => print(w, 0.24, (c) => {
    c.fillStyle = color
    c.font = `700 ${Math.round(w * 84)}px Saira, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, (w * 400) / 2, 50)
  }, 400)
  const badge = logo('MSI', 0.9, '#c9d0d8')
  badge.rotation.y = Math.PI
  lid.add(at(badge, 0, H * 0.56, -0.0465), at(logo('msi', 0.5, '#aab2bb'), 0, 0.09, 0.0175))
  const shown = new THREE.TextureLoader().load(screen, ready)
  shown.colorSpace = THREE.SRGBColorSpace
  shown.anisotropy = 8
  // The picture is 16:10 and the panel 16:9, so the bottom is cut
  shown.repeat.set(1, 0.9)
  shown.offset.set(0, 0.1)
  lid.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9125), new THREE.MeshBasicMaterial({ map: shown, toneMapped: false })), 0, 1.2, 0.0172))
  mark(lid, { 'laptop-screen': [1.3, 1.9, 0.03], 'laptop-os': [-1.3, 1.9, 0.03], 'laptop-name': [0.3, H * 0.56, -0.06] })
  g.add(weld(fixed), lid)
  return mark(g, { 'laptop-chip': [-1.2, 0.25, -0.3], 'laptop-gpu': [1.2, 0.25, -0.3], 'laptop-ram': [-0.6, 0.23, 0.9], 'laptop-ssd': [0.9, 0.23, 0.85] })
}

export type Server = {
  group: THREE.Group
  /** 0 is closed, 1 is open. */
  open: (t: number) => void
  points: Record<string, THREE.Object3D>
  fans: THREE.Object3D[]
}

/** Seven blades around a hub, lying flat. */
function buildFan(radius: number) {
  const fan = new THREE.Group()
  const blade = mat('#30363d', 0.45)
  for (let i = 0; i < 7; i++) {
    const b = box(radius * 0.8, 0.014, radius * 0.5, blade, 0.006)
    const a = (i / 7) * Math.PI * 2
    b.position.set(Math.cos(a) * radius * 0.58, 0, Math.sin(a) * radius * 0.58)
    b.rotation.set(0.5, -a, 0, 'YXZ')
    fan.add(b)
  }
  fan.add(rod(radius * 0.3, 0.06, mat('#1d2126', 0.4)), at(rod(radius * 0.2, 0.01, metal), 0, 0.032, 0))
  return weld(fan)
}

/** A cable that follows its two ends while the server opens. */
function buildLead(color: string, radius: number) {
  const lead = new THREE.Mesh(new THREE.BufferGeometry(), mat(color, 0.55))
  lead.castShadow = lead.receiveShadow = true
  const lay = (points: [number, number, number][]) => {
    lead.geometry.dispose()
    lead.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 40, radius, 8)
  }
  return { lead, lay }
}

export function buildServer(): Server {
  const W = 2.86
  const H = 2.28
  const D = 3
  const group = new THREE.Group()
  const shell = new THREE.Group()
  const inside = new THREE.Group()
  group.add(shell, inside)

  /** A field of holes, round or as slits, each with a thin bright edge. */
  const vent = (w: number, h: number, round: boolean) => print(w, h, (c) => {
    const step = round ? 19 : 24
    for (let y = 12, j = 0; y < h * 300 - 8; y += step, j++) for (let x = 12 + (round && j % 2 ? step / 2 : 0); x < w * 300 - 8; x += step) {
      c.beginPath()
      if (round) c.arc(x, y, 5.5, 0, 7)
      else c.roundRect(x - 4, y - 9, 8, 18, 4)
      c.fillStyle = '#020303'
      c.fill()
      c.strokeStyle = 'rgba(150,160,170,.3)'
      c.stroke()
    }
  })

  // Case, black like the real one
  const grey = mat('#25272a', 0.42, 0.35)
  const split = 1.2
  shell.add(at(box(0.05, H, D - 0.1, grey, 0.02), -W / 2, H / 2, 0), at(box(0.05, H, D - 0.1, grey, 0.02), W / 2, H / 2, 0))
  shell.add(at(box(W, 0.06, D - 0.1, grey, 0.03), 0, H, 0), at(box(W, H, 0.05, grey, 0.02), 0, H / 2, -D / 2 + 0.05), at(box(W, 0.05, D - 0.1, grey, 0.02), 0, 0.03, 0))
  const slot = mat('#25261f', 0.9)
  for (const s of [-1, 1]) {
const side = vent(1.15, 0.62, s > 0)
    side.rotation.y = (s * Math.PI) / 2
    shell.add(at(side, s * (W / 2 + 0.0265), 1.72, -0.72))
    shell.add(at(box(0.01, 0.012, D - 0.12, slot, 0.002), s * (W / 2 + 0.024), split, 0))
  }
  const lid = vent(1.9, 1.7, true)
  lid.rotation.x = -Math.PI / 2
  shell.add(at(lid, 0, H + 0.0315, -0.25))
  const panel = new THREE.MeshStandardMaterial({ map: wood(), roughness: 0.48 })
  const face = at(box(W, H - split - 0.01, 0.12, panel, 0.035), 0, (H + split) / 2, D / 2)
  shell.add(face)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.015, 12, 48), glow('#eafcff', 2.4))
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 40), mat('#3c4746', 0.35, 0.6))
  button.rotation.x = Math.PI / 2
  shell.add(at(ring, -1.2, 1.94, D / 2 + 0.065), at(button, -1.2, 1.94, D / 2 + 0.06))
  shell.add(at(box(0.1, 0.036, 0.02, slot, 0.016), -1.2, 1.7, D / 2 + 0.058))
  const grille = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.5, metalness: 0.5, alphaMap: holes(46, 18), alphaTest: 0.5 })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, split - 0.14), grille)
  shell.add(at(mesh, 0, split / 2, D / 2 + 0.03))
  // Keeps the drives behind the holes dim and calm
  const dim = new THREE.MeshStandardMaterial({ color: '#07080a', roughness: 1, transparent: true, opacity: 0.8 })
  shell.add(at(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, split - 0.14), dim), 0, split / 2, D / 2 - 0.03))
  const frame = mat('#121316', 0.5, 0.3)
  shell.add(at(box(W, 0.07, 0.12, frame, 0.02), 0, split - 0.035, D / 2), at(box(W, 0.07, 0.12, frame, 0.02), 0, 0.035, D / 2))
  for (const s of [-1, 1]) shell.add(at(box(0.08, split, 0.12, frame, 0.02), s * (W / 2 - 0.04), split / 2, D / 2))

  // Feet, front sockets, and the back: power supply, connectors, card slots and screws
  const rubber = mat('#101214', 0.9)
  for (const x of [-1.15, 1.15]) for (const z of [-1.2, 1.2]) shell.add(at(rod(0.12, 0.08, rubber), x, 0.005, z))
  for (const y of [1.5, 1.38]) shell.add(at(box(0.13, 0.05, 0.02, metal, 0.01), -1.2, y, D / 2 + 0.056), at(box(0.1, 0.022, 0.01, hole, 0.004), -1.2, y, D / 2 + 0.064))
  const rear = -D / 2 + 0.02
  shell.add(at(box(1.5, 0.86, 0.03, frame, 0.01), -0.55, 0.56, rear))
  const outlet = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.36, 48), new THREE.MeshStandardMaterial({ color: '#70777e', metalness: 0.7, roughness: 0.4, alphaMap: holes(18, 18), alphaTest: 0.5 }))
  outlet.rotation.y = Math.PI
  shell.add(at(outlet, -0.78, 0.56, rear - 0.018), at(box(0.3, 0.2, 0.03, hole, 0.02), -0.16, 0.66, rear - 0.01), at(box(0.13, 0.2, 0.03, mat('#33383e', 0.5), 0.02), -0.16, 0.38, rear - 0.01))
  for (let i = 0; i < 3; i++) shell.add(at(box(0.02, 0.07, 0.03, gold, 0.004), -0.22 + i * 0.06, 0.66, rear - 0.016))
  shell.add(at(box(0.95, 0.34, 0.02, metal, 0.01), 0.6, 1.62, rear - 0.005))
  const usb = mat('#2f7fd0', 0.5)
  for (let i = 0; i < 3; i++) for (const y of [1.55, 1.68]) shell.add(at(port(0.13, 0.07, i === 1 ? usb : metal, false), 0.24 + i * 0.16, y, rear - 0.02))
  shell.add(at(port(0.2, 0.08, metal, false), 0.74, 1.56, rear - 0.02), at(port(0.17, 0.15), 0.93, 1.63, rear - 0.02))
  for (let i = 0; i < 4; i++) shell.add(at(box(0.1, 0.72, 0.02, metal, 0.01), -1.05 + i * 0.17, 1.72, rear - 0.005))
  for (const x of [-1.33, 1.33]) for (const y of [0.14, 1.14, 2.14]) shell.add(screw(x, y, rear - 0.01))
  for (let i = 0; i < 11; i++) for (let k = 0; k < 5; k++) shell.add(at(box(0.05, 0.05, 0.01, hole, 0.01), 0.52 + i * 0.07, 0.4 + k * 0.08, rear - 0.008))
  weld(shell)

  // Drives
  const drives: THREE.Group[] = []
  const steel = mat('#aeb4ba', 0.35, 0.75)
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Group()
    d.add(box(0.26, 1.0, 1.46, steel, 0.02), at(box(0.28, 0.1, 1.4, mat('#22262b', 0.6), 0.01), 0, -0.48, 0))
    const label = print(1.1, 0.8, (c) => {
      c.fillStyle = '#f1f1ee'
      c.fillRect(0, 0, 330, 240)
      c.fillStyle = '#c8202c'
      c.fillRect(0, 0, 330, 74)
      c.fillStyle = '#fff'
      c.font = '700 46px "IBM Plex Sans", sans-serif'
      c.fillText('WD Red', 18, 53)
      c.fillStyle = '#222'
      c.font = '600 50px "IBM Plex Sans", sans-serif'
      c.fillText('3 TB', 18, 135)
      c.fillRect(18, 170, 200, 6)
      c.fillRect(18, 190, 150, 6)
    })
    label.rotation.y = Math.PI / 2
    d.add(at(label, 0.132, 0.04, 0))
    d.add(at(box(0.2, 0.9, 0.03, mat('#2a2f35', 0.5), 0.01), 0, 0, 0.74), at(box(0.05, 0.05, 0.02, glow('#38b8f8', 2.4), 0.01), 0, 0.36, 0.758))
    // Lid edge, screws and the two plugs at the back
    d.add(at(box(0.02, 0.86, 1.3, mat('#8b9299', 0.4, 0.8), 0.01), -0.135, 0.02, 0))
    for (const y of [-0.42, 0.42]) for (const z of [-0.62, 0, 0.62]) {
      const s = screw(0.136, y, z)
      s.rotation.y = -Math.PI / 2
      d.add(s)
    }
    d.add(at(box(0.07, 0.34, 0.05, hole, 0.01), 0, 0.12, -0.74), at(box(0.07, 0.2, 0.05, hole, 0.01), 0, -0.22, -0.74))
    for (let k = 0; k < 7; k++) d.add(at(box(0.13, 0.018, 0.02, hole, 0.005), 0, 0.2 - k * 0.07, 0.754))
    weld(d)
    drives.push(at(d, -1 + i * 0.46, 0.6, 0.55))
    inside.add(d)
  }
  const tray = at(box(2.34, 0.04, D - 0.25, mat('#59626b', 0.45, 0.5), 0.01), -0.19, split, 0)
  tray.castShadow = false
  tray.material.transparent = true
  inside.add(tray, at(box(W - 0.14, 0.04, D - 0.25, mat('#454d55', 0.5, 0.5), 0.01), 0, 0.07, 0))
  // Rails that hold the drives
  for (let i = 0; i < 5; i++) for (const y of [0.1, 1.12]) inside.add(at(box(0.03, 0.05, 1.5, mat('#6d767e', 0.4, 0.6), 0.008), -1.23 + i * 0.46, y, 0.55))

  // Power supply, and the fan that blows warm air out
  const supply = at(new THREE.Group(), -0.55, 0.56, -0.9)
  supply.add(box(1.46, 0.84, 0.92, mat('#24282d', 0.45, 0.5), 0.03))
  const grid = mat('#8a9198', 0.35, 0.8)
  for (const radius of [0.12, 0.22, 0.32]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.01, 8, 48), grid)
    loop.rotation.x = Math.PI / 2
    supply.add(at(loop, 0, 0.425, 0))
  }
  for (const a of [0, Math.PI / 2]) {
    const bar = at(box(0.68, 0.016, 0.02, grid, 0.005), 0, 0.425, 0)
    bar.rotation.y = a + Math.PI / 4
    supply.add(bar)
  }
  const rating = print(0.8, 0.5, (c) => {
    c.fillStyle = '#d8dce0'
    c.fillRect(0, 0, 240, 150)
    c.fillStyle = '#22262b'
    c.font = '700 24px "IBM Plex Sans", sans-serif'
    c.fillText('POWER SUPPLY', 16, 36)
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) c.fillRect(16 + k * 54, 54 + i * 22, 44, 12)
  })
  rating.rotation.y = Math.PI / 2
  supply.add(at(rating, 0.735, 0, 0))
  inside.add(weld(supply))
  const exhaust = at(new THREE.Group(), 0.88, 0.58, -1.3)
  const dark = mat('#15181b', 0.5)
  for (const k of [-1, 1]) exhaust.add(at(box(0.8, 0.07, 0.2, dark, 0.02), 0, k * 0.37, 0), at(box(0.07, 0.8, 0.2, dark, 0.02), k * 0.37, 0, 0))
  const blower = buildFan(0.35)
  const mount = new THREE.Group()
  mount.rotation.x = Math.PI / 2
  mount.add(blower)
  inside.add(at(mount, 0.88, 0.58, -1.3), weld(exhaust))

  // Board: Gigabyte B550M DS3H R2
  const board = new THREE.Group()
  const fixed = new THREE.Group()
  const slots = mat('#0d1116', 0.6)
  fixed.add(box(2.3, 0.03, 2.3, mat('#16242f', 0.5), 0.01))
  const traces = print(2.28, 2.28, (c) => {
    c.fillStyle = '#152a39'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 150; i++) {
      let x = (i * 167) % 1024
      let y = (i * 389) % 1024
      c.strokeStyle = i % 4 ? 'rgba(74,134,170,.4)' : 'rgba(112,176,212,.5)'
      c.lineWidth = i % 5 ? 1.5 : 3
      c.beginPath()
      c.moveTo(x, y)
      for (let k = 0; k < 3; k++) {
        const far = 30 + ((i * 53 + k * 71) % 130)
        const way = (i + k * 3) % 4
        x += way === 0 ? far : way === 1 ? -far : way === 2 ? far * 0.6 : 0
        y += way < 2 ? 0 : far * 0.6
        c.lineTo(x, y)
      }
      c.stroke()
      c.fillStyle = '#c29b4c'
      c.beginPath()
      c.arc(x, y, 3.2, 0, 7)
      c.fill()
    }
    c.fillStyle = '#dfe8ee'
    c.font = '700 40px Saira, sans-serif'
    c.fillText('GIGABYTE', 90, 800)
    c.font = '500 27px "IBM Plex Mono", monospace'
    c.fillText('B550M DS3H R2', 90, 838)
  }, 449)
  traces.rotation.x = -Math.PI / 2
  traces.receiveShadow = true
  fixed.add(at(traces, 0, 0.0165, 0))
  for (const x of [-1.07, 1.07]) for (const z of [-1.07, 1.07]) {
    const s = screw(x, 0.025, z)
    s.rotation.x = Math.PI / 2
    fixed.add(s)
  }

  // Processor cooler with a slowly turning fan
  const cooler = at(new THREE.Group(), -0.3, 0.02, -0.2)
  cooler.add(at(box(0.66, 0.05, 0.66, slots, 0.02), 0, 0.02, 0), at(rod(0.2, 0.3, metal), 0, 0.19, 0))
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const fin = box(0.26, 0.28, 0.012, metal, 0.004)
    fin.position.set(Math.cos(a) * 0.32, 0.19, Math.sin(a) * 0.32)
    fin.rotation.y = -a
    cooler.add(fin)
  }
  for (const [y, size] of [[0.36, 0.026], [0.47, 0.03]]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, size, 10, 64), dark)
    rim.rotation.x = Math.PI / 2
    rim.castShadow = true
    cooler.add(at(rim, 0, y, 0))
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2
    cooler.add(at(box(0.1, 0.16, 0.1, dark, 0.02), Math.cos(a) * 0.46, 0.41, Math.sin(a) * 0.46))
  }
  weld(cooler)
  const cooling = at(buildFan(0.42), 0, 0.42, 0)
  cooler.add(cooling)
  board.add(cooler)

  // Memory: two sticks in four slots
  for (let i = 0; i < 4; i++) fixed.add(at(box(0.055, 0.06, 1.3, slots, 0.01), 0.42 + i * 0.11, 0.045, -0.25))
  for (const x of [0.53, 0.75]) {
    fixed.add(at(box(0.022, 0.3, 1.24, mat('#1f5f8a', 0.45), 0.005), x, 0.2, -0.25), at(box(0.026, 0.022, 1.2, gold, 0.003), x, 0.085, -0.25))
    for (let k = 0; k < 8; k++) fixed.add(at(box(0.05, 0.14, 0.1, slots, 0.006), x, 0.22, -0.78 + k * 0.151))
    for (const z of [-0.9, 0.4]) fixed.add(at(box(0.05, 0.12, 0.05, mat('#c8ced3', 0.5), 0.01), x, 0.11, z))
  }
  mark(group, { 'server-os': [0.3, 1.8, D / 2 + 0.08], 'server-on': [-1.2, 1.94, D / 2 + 0.08], 'server-disks': [0.6, 0.6, D / 2 + 0.06], 'server-net': [0.93, 1.63, rear - 0.05], 'server-usb': [0.4, 1.68, rear - 0.05], 'server-power': [-0.16, 0.66, rear - 0.05] })
  const points = { drives: new THREE.Object3D(), cpu: new THREE.Object3D(), ram: new THREE.Object3D(), ssd: new THREE.Object3D(), board: new THREE.Object3D(), power: new THREE.Object3D() }

  // Power stages, coils and capacitors around the processor
  for (let k = 0; k < 13; k++) fixed.add(at(box(0.018, 0.16, 0.24, metal, 0.004), -0.72 + k * 0.07, 0.12, -0.86))
  fixed.add(at(box(0.9, 0.05, 0.26, metal, 0.01), -0.3, 0.05, -0.86))
  for (let k = 0; k < 8; k++) fixed.add(at(box(0.09, 0.08, 0.09, mat('#5b636a', 0.5, 0.4), 0.01), -0.92, 0.055, -0.6 + k * 0.115))
  for (const [x, z] of [[-1.05, -0.5], [-1.05, -0.36], [-1.05, -0.22], [-1.05, -0.08], [0.26, 0.42], [0.36, 0.5], [-0.95, 0.6], [-0.83, 0.6], [0.95, 0.95]]) fixed.add(at(rod(0.042, 0.13, slots, 20), x, 0.08, z), at(rod(0.036, 0.006, metal, 20), x, 0.147, z))
  // Card slots, chipset, battery, sound chip
  fixed.add(at(box(1.35, 0.1, 0.075, metal, 0.01), -0.3, 0.06, 0.5), at(box(1.28, 0.104, 0.02, hole, 0.004), -0.3, 0.062, 0.5))
  for (const z of [0.98]) fixed.add(at(box(1.35, 0.1, 0.075, slots, 0.01), -0.3, 0.06, z))
  fixed.add(at(box(0.44, 0.07, 0.44, mat('#8f979e', 0.35, 0.8), 0.02), 0.62, 0.06, 0.76))
  for (let k = 0; k < 5; k++) fixed.add(at(box(0.4, 0.02, 0.02, slots, 0.004), 0.62, 0.095, 0.62 + k * 0.07))
  fixed.add(at(rod(0.1, 0.03, metal, 36), 0.32, 0.05, 0.82), at(box(0.12, 0.03, 0.12, slots, 0.006), -1.03, 0.03, 0.9))
  // SSD
  fixed.add(at(box(0.8, 0.022, 0.22, mat('#1d6fb5', 0.4), 0.006), -0.3, 0.055, 0.74), at(box(0.2, 0.02, 0.17, slots, 0.005), -0.56, 0.072, 0.74))
  const maker = print(0.46, 0.18, (c) => {
    c.fillStyle = '#eceff1'
    c.fillRect(0, 0, 276, 108)
    c.fillStyle = '#1b1f24'
    c.font = '700 34px "IBM Plex Sans", sans-serif'
    c.fillText('Kingston', 14, 42)
    c.font = '600 28px "IBM Plex Mono", monospace'
    c.fillText('NV3 1TB', 14, 84)
  }, 600)
  maker.rotation.x = -Math.PI / 2
  fixed.add(at(maker, -0.16, 0.068, 0.74))
  // Back connectors, the big power plug and the drive sockets
  fixed.add(at(box(0.26, 0.26, 0.2, usb, 0.01), 0.12, 0.14, -1.05), at(box(0.22, 0.26, 0.24, metal, 0.01), 0.42, 0.14, -1.03), at(box(0.3, 0.1, 0.2, metal, 0.01), -0.28, 0.07, -1.05))
  fixed.add(at(box(0.11, 0.14, 0.52, mat('#d9dde0', 0.5), 0.01), 1.04, 0.08, -0.55))
  for (let i = 0; i < 4; i++) fixed.add(at(box(0.16, 0.08, 0.09, slots, 0.01), 1.06, 0.055, 0.12 + i * 0.11))
  board.add(weld(fixed))
  inside.add(at(board, -0.18, split + 0.08, -0.15))

  const sata = drives.map(() => buildLead('#3b8fd6', 0.022))
  const feed = buildLead('#15181b', 0.065)
  inside.add(...sata.map((l) => l.lead), feed.lead)

  // The outline that stays when the case fades away
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), new THREE.LineBasicMaterial({ color: '#56c4fa', transparent: true, opacity: 0 }))
  outline.position.y = H / 2
  group.add(outline)

  const skins = new Set<THREE.MeshStandardMaterial>()
  // The case fades, so it needs its own copy of what the inside also uses
  const shared = new Map([metal, hole, gold, usb].map((m) => [m as THREE.Material, m.clone()]))
  shell.traverse((o) => {
    if (o instanceof THREE.Mesh) o.material = shared.get(o.material) ?? o.material
    if (o instanceof THREE.Mesh) skins.add(o.material as THREE.MeshStandardMaterial)
  })
  drives[0].add(at(points.drives, 0, 0.1, 0.76))
  cooler.add(at(points.cpu, -0.2, 0.46, 0.1))
  board.add(at(points.ram, 0.75, 0.35, 0.1), at(points.ssd, -0.5, 0.08, 0.74), at(points.board, 1.05, 0.02, 1))
  supply.add(at(points.power, 0.73, 0.1, 0.2))

  function open(t: number) {
    const left = Math.max(0, 1 - t * 1.6)
    shell.visible = left > 0.01
    shell.position.y = (1 - left) * 0.25
    for (const m of skins) {
      const see = left < 1 || m === dim
      if (m.transparent !== see) {
        m.transparent = see
        m.needsUpdate = true
      }
      m.opacity = m === dim ? left * 0.8 : left
      if (m === grille) m.alphaTest = 0.5 * left
    }
    outline.material.opacity = t * 0.75
    // Glass, so the power supply below stays in view
    tray.material.opacity = 1 - t * 0.8
    drives.forEach((d, i) => {
      const p = Math.min(1, Math.max(0, t * 1.7 - 0.3 - i * 0.12))
      d.position.z = 0.55 + (1 - (1 - p) ** 3) * (0.95 - i * 0.16)
    })
    board.position.y = split + 0.08 + t * 0.62
    const y = board.position.y
    sata.forEach((l, i) => {
      const d = drives[i].position
      const side = 1.13 + (i % 2) * 0.05
      l.lay([[d.x, 0.72, d.z - 0.77], [d.x + 0.08, 0.8, d.z - 0.88], [side - 0.25, 1, -0.3 + i * 0.05], [side, 1.15, -0.1 + i * 0.06], [side, y - 0.02, -0.03 + i * 0.11], [0.95, y + 0.05, -0.03 + i * 0.11]])
    })
    feed.lay([[0.15, 0.7, -0.85], [0.6, 0.85, -0.8], [1.16, 1.1, -0.72], [1.18, y, -0.7], [1.08, y + 0.22, -0.7], [0.88, y + 0.14, -0.7]])
  }
  open(0)
  return { group, open, points, fans: [cooling, blower] }
}

export function buildPrinter() {
  const g = new THREE.Group()
  const white = mat('#dfe1de', 0.5)
  const slate = mat('#4b4f53', 0.6)
  const gray = mat('#74787b', 0.62)
  const black = mat('#1b1c1e', 0.5)
  // Dark base, white middle, black top
  g.add(at(box(4.28, 0.52, 3.44, slate, 0.14), 0, 0.3, 0), at(box(4.34, 1.16, 3.5, white, 0.08), 0, 1.12, 0), at(box(4.3, 0.1, 3.46, black, 0.05), 0, 1.72, 0))
  g.add(at(box(4.16, 0.16, 2.72, black, 0.07), 0, 1.84, -0.34))
  for (const x of [-1.8, 1.8]) for (const z of [-1.4, 1.4]) g.add(at(rod(0.12, 0.08, black), x, 0.03, z))
  // Page feeder on the left, its paper tray rises to the right
  g.add(at(box(1.5, 0.46, 2.62, slate, 0.12), -1.3, 2.12, -0.36), at(box(1.48, 0.08, 2.6, gray, 0.04), -1.3, 2.34, -0.36))
  for (const z of [0.79, -1.51]) g.add(at(box(0.9, 0.34, 0.3, gray, 0.1), -0.2, 2.1, z))
  g.add(at(box(0.95, 0.05, 2.1, gray, 0.02), -0.18, 2.06, -0.36))
  const tray = at(box(1.75, 0.05, 2.06, gray, 0.02), 1.08, 2.25, -0.36)
  tray.rotation.z = 0.22
  g.add(tray)
  for (const z of [0.38, -1.1]) g.add(at(box(0.5, 0.16, 0.05, slate, 0.02), -0.1, 2.15, z))
  // Where the pages come out
  g.add(at(box(2.72, 0.5, 0.06, hole, 0.02), -0.3, 0.82, 1.735))
  g.add(at(box(2.66, 0.26, 1.15, slate, 0.1), -0.3, 0.5, 2.06), at(box(2.56, 0.03, 1.08, gray, 0.012), -0.3, 0.64, 2.06))
  // Ink windows: black on the left, the three colors on the right
  for (const [x, color] of [[-1.93, '#2a2b2d'], [1.34, '#f2b705'], [1.62, '#cf2f78'], [1.9, '#1697d4']] as const) {
    g.add(at(box(0.15, 0.48, 0.03, black, 0.014), x, 0.98, 1.75), at(box(0.045, 0.36, 0.02, mat(color, 0.35), 0.008), x + 0.03, 0.96, 1.768))
  }
  const logo = print(0.34, 0.34, (c) => {
    c.fillStyle = '#85898c'
    c.beginPath()
    c.arc(51, 51, 47, 0, 7)
    c.fill()
    c.fillStyle = '#eceeec'
    c.font = 'italic 600 62px "IBM Plex Sans", sans-serif'
    c.textAlign = 'center'
    c.fillText('hp', 50, 68)
  })
  g.add(at(logo, -0.3, 1.37, 1.754))
  // Display and round buttons. The Wi-Fi one is lit.
  g.add(at(box(0.84, 0.014, 0.2, mat('#77807a', 0.3), 0.005), -0.3, 1.772, 1.38))
  for (const x of [-1.9, -1.45, -1.25, -1.05, 0.66, 0.86, 1.06]) g.add(at(rod(0.07, 0.012, slate, 24), x, 1.772, 1.38))
  g.add(at(rod(0.05, 0.016, glow('#2f8cff', 1.8), 24), 0.46, 1.774, 1.38))
  // Back: USB and power
  g.add(at(port(0.2, 0.18, metal, false), -1.2, 0.7, -1.74), at(port(0.3, 0.2, black, false), 1.5, 0.7, -1.74), at(box(2.4, 0.5, 0.03, slate, 0.014), 0, 1.15, -1.75))
  mark(g, { 'printer-feeder': [-1.1, 2.4, -0.2], 'printer-ink': [1.62, 1.1, 1.78], 'printer-wifi': [0.46, 1.79, 1.38], 'printer-out': [-0.8, 0.66, 2.3], 'printer-name': [-0.14, 1.37, 1.77], 'printer-usb': [-1.2, 0.7, -1.78], 'printer-power': [1.5, 0.7, -1.78] })
  return weld(g)
}

/** The part of the recorder's front: straight at the back, round corners in front, with an optional dent. */
function bezel(h: number, m: THREE.Material, dent = 0) {
  const w = 1.575, r = 0.2, shape = new THREE.Shape()
  shape.moveTo(-w, 0)
  shape.lineTo(-w, r - 0.4)
  shape.quadraticCurveTo(-w, -0.4, r - w, -0.4)
  if (dent) for (const [x, y] of [[-1.1, -0.4], [-1.08, dent - 0.4], [1.2, dent - 0.4], [1.22, -0.4]]) shape.lineTo(x, y)
  shape.lineTo(w - r, -0.4)
  shape.quadraticCurveTo(w, -0.4, w, r - 0.4)
  shape.lineTo(w, 0)
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 16 }), m)
  mesh.rotation.x = -Math.PI / 2
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** Camera recorder. The size and the back follow the maker's datasheet for this case (315 x 242 x 45 mm), the front follows my photos. */
export function buildRecorder() {
  const g = new THREE.Group()
  const shell = mat('#2d2f32', 0.55, 0.35)
  const front = mat('#2a2e32', 0.46, 0.1)
  const dark = mat('#101214', 0.7)
  const silver = mat('#8f969c', 0.35, 0.7)
  // Metal case, then the plastic front in two parts with a thin seam
  g.add(at(box(3.11, 0.42, 2.03, shell, 0.015), 0, 0.245, -0.195))
  g.add(at(bezel(0.305, front), 0, 0.165, 0.81), at(bezel(0.118, front, 0.1), 0, 0.039, 0.81), at(box(3.06, 0.03, 0.3, dark, 0.01), 0, 0.16, 0.95))
  for (const y of [0.07, 0.117]) g.add(at(box(2.3, 0.014, 0.09, front, 0.005), 0.06, y, 1.145))
  for (const x of [-1.3, 1.3]) for (const z of [-0.95, 0.8]) g.add(at(rod(0.11, 0.045, hole, 24), x, 0.02, z))
  // Name plate
  g.add(at(box(0.47, 0.105, 0.012, mat('#1d2023', 0.4), 0.004), -1.1, 0.375, 1.208))
  const name = print(0.43, 0.085, (c) => {
    c.fillStyle = '#d5d9dc'
    c.font = 'italic 800 62px Saira, "IBM Plex Sans", sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillText('HIKVISION', 172, 37, 330)
  }, 800)
  g.add(at(name, -1.1, 0.375, 1.2155))
  // Three ring lights, open at the bottom. Power and network are on, the disk one blinks.
  const lit = glow('#ffdfe2', 1.5)
  const rest = mat('#4a5056', 0.5)
  for (const [x, on] of [[0.9, 1], [1.07, 0], [1.235, 1]] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0065, 10, 40, Math.PI * 1.74), on ? lit : rest)
    ring.rotation.z = -Math.PI * 0.37
    g.add(at(ring, x, 0.318, 1.211), at(box(0.022, 0.022, 0.006, on ? silver : rest, 0.003), x, 0.318, 1.21))
  }
  g.add(at(box(0.008, 0.03, 0.004, rest, 0.001), 1.35, 0.318, 1.209), at(box(0.008, 0.03, 0.004, rest, 0.001), 1.37, 0.318, 1.209))
  const usb = at(port(0.13, 0.062, silver, false), 1.3, 0.098, 1.2)
  usb.rotation.y = Math.PI
  g.add(usb)
  // Two fields of round holes and a screw on each side
  for (const s of [-1, 1]) {
    for (const z of [0.15, -0.53]) {
      const field = print(0.54, 0.28, (c) => {
        c.fillStyle = '#060708'
        for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) {
          c.beginPath()
          c.arc(20 + i * 37.5, 20 + j * 39, 13, 0, 7)
          c.fill()
        }
      }, 700)
      field.rotation.y = (s * Math.PI) / 2
      g.add(at(field, s * 1.5565, 0.25, z))
    }
    const bolt = rod(0.036, 0.02, dark, 20)
    bolt.rotation.z = Math.PI / 2
    g.add(at(bolt, s * 1.56, 0.17, 0.6))
  }
  // Back, in the order of the datasheet: cameras, video out, USB, HDMI, VGA, audio, network, RS-485, power
  const back = -1.212
  const plug = (x: number, y: number, r: number, long: number, m: THREE.Material) => {
    const a = rod(r, long, m, 24)
    const b = rod(r * 0.62, 0.012, hole, 20)
    a.rotation.x = b.rotation.x = Math.PI / 2
    g.add(at(a, x, y, back - long / 2), at(b, x, y, back - long))
  }
  g.add(at(box(0.36, 0.32, 0.012, dark, 0.005), 0.208, 0.24, back))
  for (const x of [0.295, 0.121]) for (const y of [0.315, 0.165]) plug(x, y, 0.05, 0.13, metal)
  plug(-0.059, 0.32, 0.05, 0.13, metal)
  for (const y of [0.315, 0.165]) plug(-0.792, y, 0.042, 0.09, silver)
  plug(-1.314, 0.16, 0.06, 0.03, silver)
  g.add(at(port(0.14, 0.07, silver, false), -0.059, 0.14, back), at(port(0.16, 0.065, silver, false), -0.264, 0.14, back))
  g.add(at(port(0.2, 0.1, mat('#2f5fae', 0.5), false), -0.543, 0.16, back), at(port(0.16, 0.14), -0.984, 0.165, back))
  g.add(at(box(0.08, 0.13, 0.05, mat('#3f9e5a', 0.55), 0.006), -1.14, 0.165, back), at(box(0.18, 0.13, 0.03, rest, 0.008), -1.4, 0.34, back))
  const rocker = at(box(0.12, 0.085, 0.03, dark, 0.008), -1.4, 0.34, back - 0.014)
  rocker.rotation.y = 0.16
  g.add(rocker, at(box(0.035, 0.035, 0.02, metal, 0.012), -1.475, 0.17, back))
  mark(g, {
    'recorder-name': [-1.1, 0.38, 1.22], 'recorder-cams': [-0.5, 0.455, 0.1], 'recorder-lights': [1.235, 0.32, 1.22], 'recorder-front-usb': [1.3, 0.1, 1.22],
    'recorder-in': [0.295, 0.315, -1.35], 'recorder-screen': [-0.264, 0.14, -1.24], 'recorder-lan': [-0.984, 0.165, -1.25], 'recorder-power': [-1.314, 0.16, -1.25],
    recorder: [1.5, 0.4, 1.15],
  })
  return weld(g)
}

export function buildCable(points: [number, number, number][], color: string) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal')
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.038, 12), mat(color, 0.45))
  cable.castShadow = cable.receiveShadow = true
  /** Draws the cable in from the start, 0 to 1. */
  const grow = (t: number) => cable.geometry.setDrawRange(0, Math.floor((120 * 12 * 6 * t) / 72) * 72)
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), glow('#dff4ff', 3))
  cable.add(pulse)
  return { cable, pulse, curve, grow }
}

/** Blueprint floor that fades out at the edge. */
export function buildFloor() {
  const t = picture(1536, 1536, (c) => {
    for (let i = 0; i <= 64; i++) {
      c.strokeStyle = i % 4 ? 'rgba(86,170,220,.13)' : 'rgba(86,170,220,.34)'
      c.lineWidth = i % 4 ? 1 : 1.6
      c.beginPath()
      c.moveTo(i * 24, 0)
      c.lineTo(i * 24, 1536)
      c.moveTo(0, i * 24)
      c.lineTo(1536, i * 24)
      c.stroke()
    }
    const fade = c.createRadialGradient(768, 768, 240, 768, 768, 760)
    fade.addColorStop(0, 'rgba(0,0,0,1)')
    fade.addColorStop(1, 'rgba(0,0,0,0)')
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = fade
    c.fillRect(0, 0, 1536, 1536)
  })
  const g = new THREE.Group()
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.5 }))
  shade.receiveShadow = true
  shade.position.z = 0.002
  g.add(grid, shade)
  g.rotation.x = -Math.PI / 2
  return g
}
