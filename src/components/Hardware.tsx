import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildCable, buildFloor, buildLaptop, buildModem, buildPhone, buildPrinter, buildRecorder, buildRouter, buildServer } from './hardwareModel'

type View = 'all' | 'modem' | 'recorder' | 'router' | 'phone' | 'laptop' | 'printer' | 'server' | 'inside'

const views: Record<View, { label: string; text: string; from: [number, number, number]; to: [number, number, number] }> = {
  all: { label: 'Everything', text: 'The Globe modem is the center. Cables go to the router, the server and the camera recorder, and Wi-Fi reaches my laptop, phone and printer.', from: [0.1, 8.1, 12.9], to: [-0.05, 0.75, -0.9] },
  modem: { label: 'Modem', text: 'Globe At Home fiber modem. Internet enters here, and the whole house connects to it.', from: [-2.75, 2.7, 7.95], to: [-3.75, 0.98, 1.95] },
  recorder: { label: 'Cameras', text: 'Hikvision recorder for my 4 security cameras. A cable connects it to the modem, and I can see the cameras in my own phone app.', from: [-2.85, 2.15, 8.6], to: [-3.75, 0.28, 2] },
  router: { label: 'Router', text: 'TP-Link router from around 2013 that now runs OpenWrt. I use it as my networking lab.', from: [5, 2.5, 9.05], to: [4.4, 0.75, 2.45] },
  phone: { label: 'Phone', text: 'REDMI Note 17 Pro 5G with Orbit, my own app, on the screen.', from: [1.15, 1.3, 7.25], to: [0.65, 0.9, 2.75] },
  laptop: { label: 'Laptop', text: 'MSI Thin 15, my daily computer. The terminal on the screen is my real one.', from: [1.65, 3.3, 5.35], to: [0.65, 0.95, -2.95] },
  printer: { label: 'Printer', text: 'HP Smart Tank 750. It is on the home network, so my laptop and my phone can both print.', from: [-0.15, 4.5, 5.95], to: [-3.95, 1.15, -3.05] },
  server: { label: 'Server', text: 'TrueNAS SCALE server in a small case with a wooden front. Always on.', from: [7.35, 2.5, 4.2], to: [4.5, 1.1, -3.05] },
  inside: { label: 'Look inside', text: 'Ryzen 5 3400G, 16 GB of memory, a 1 TB SSD, and four 3 TB drives. Any two drives can fail without losing data.', from: [9.4, 4.6, 4.1], to: [4.6, 1.28, -2.75] },
}
const order = Object.keys(views) as View[]

const tags = [
  { id: 'modem', text: 'Modem' },
  { id: 'recorder', text: 'Cameras' },
  { id: 'router', text: 'Router' },
  { id: 'phone', text: 'Phone' },
  { id: 'laptop', text: 'Laptop' },
  { id: 'printer', text: 'Printer' },
  { id: 'server', text: 'Server' },
]
/** Spec labels in tidy columns: side 0 is left, row 0 is the top. Some only show from the back. */
const specs: { view: View; id: string; text: string; side: 0 | 1; row: 0 | 1 | 2; back?: boolean }[] = [
  { view: 'modem', id: 'modem-lights', text: 'Fiber internet', side: 0, row: 1 },
  { view: 'modem', id: 'modem-wifi', text: 'Wi-Fi 6, two bands', side: 1, row: 0 },
  { view: 'modem', id: 'modem-name', text: 'Huawei HG8145X6-10', side: 1, row: 2 },
  { view: 'modem', id: 'modem-fiber', text: 'Fiber in', side: 1, row: 2, back: true },
  { view: 'modem', id: 'modem-phone', text: 'Telephone', side: 1, row: 1, back: true },
  { view: 'modem', id: 'modem-ports', text: '4 gigabit ports', side: 0, row: 1, back: true },
  { view: 'recorder', id: 'recorder-name', text: 'Hikvision recorder', side: 0, row: 0 },
  { view: 'recorder', id: 'recorder-cams', text: '4 cameras', side: 1, row: 0 },
  { view: 'recorder', id: 'recorder-lights', text: 'Status lights', side: 1, row: 1 },
  { view: 'recorder', id: 'recorder-front-usb', text: 'USB', side: 1, row: 2 },
  { view: 'recorder', id: 'recorder-in', text: '4 camera inputs', side: 0, row: 0, back: true },
  { view: 'recorder', id: 'recorder-screen', text: 'HDMI and VGA', side: 0, row: 2, back: true },
  { view: 'recorder', id: 'recorder-lan', text: 'Network, 100 Mbps', side: 1, row: 0, back: true },
  { view: 'recorder', id: 'recorder-power', text: '12 V power', side: 1, row: 2, back: true },
  { view: 'router', id: 'router-chip', text: '535 MHz, 32 MB memory', side: 0, row: 0 },
  { view: 'router', id: 'router-os', text: 'Runs OpenWrt', side: 0, row: 2 },
  { view: 'router', id: 'router-wifi', text: 'Wi-Fi 4, 300 Mbps', side: 1, row: 0 },
  { view: 'router', id: 'router-name', text: 'TL-WR941ND v5', side: 1, row: 2 },
  { view: 'router', id: 'router-in', text: 'Internet port', side: 1, row: 1, back: true },
  { view: 'router', id: 'router-out', text: '4 ports, 100 Mbps', side: 0, row: 1, back: true },
  { view: 'phone', id: 'phone-chip', text: 'Snapdragon 6s Gen 4', side: 0, row: 0 },
  { view: 'phone', id: 'phone-app', text: 'Orbit, my app', side: 0, row: 2 },
  { view: 'phone', id: 'phone-screen', text: '6.83" AMOLED, 120 Hz', side: 1, row: 0 },
  { view: 'phone', id: 'phone-battery', text: '8340 mAh battery', side: 1, row: 2 },
  { view: 'phone', id: 'phone-camera', text: '50 MP camera', side: 0, row: 0, back: true },
  { view: 'phone', id: 'phone-wide', text: '8 MP ultra-wide', side: 0, row: 1, back: true },
  { view: 'phone', id: 'phone-charge', text: '67 W charging', side: 1, row: 2, back: true },
  { view: 'laptop', id: 'laptop-os', text: 'Arch Linux, Hyprland', side: 0, row: 0 },
  { view: 'laptop', id: 'laptop-chip', text: 'Core i5-12450H', side: 0, row: 1 },
  { view: 'laptop', id: 'laptop-ram', text: '16 GB memory', side: 0, row: 2 },
  { view: 'laptop', id: 'laptop-screen', text: '15.6" 1080p, 144 Hz', side: 1, row: 0 },
  { view: 'laptop', id: 'laptop-gpu', text: 'RTX 2050', side: 1, row: 1 },
  { view: 'laptop', id: 'laptop-ssd', text: '512 GB SSD', side: 1, row: 2 },
  { view: 'laptop', id: 'laptop-name', text: 'MSI Thin 15 B12UCX', side: 1, row: 0, back: true },
  { view: 'printer', id: 'printer-feeder', text: 'Feeds pages to scan', side: 0, row: 0 },
  { view: 'printer', id: 'printer-name', text: 'HP Smart Tank 750', side: 0, row: 1 },
  { view: 'printer', id: 'printer-out', text: 'Prints both sides', side: 0, row: 2 },
  { view: 'printer', id: 'printer-wifi', text: 'Wi-Fi', side: 1, row: 0 },
  { view: 'printer', id: 'printer-ink', text: 'Refillable ink tanks', side: 1, row: 2 },
  { view: 'printer', id: 'printer-usb', text: 'USB', side: 1, row: 1, back: true },
  { view: 'printer', id: 'printer-power', text: 'Power', side: 0, row: 1, back: true },
  { view: 'server', id: 'server-on', text: 'Always on', side: 0, row: 0 },
  { view: 'server', id: 'server-os', text: 'TrueNAS SCALE', side: 1, row: 0 },
  { view: 'server', id: 'server-disks', text: '12 TB, any 2 drives can fail', side: 1, row: 2 },
  { view: 'server', id: 'server-net', text: 'Gigabit network', side: 0, row: 0, back: true },
  { view: 'server', id: 'server-usb', text: 'USB', side: 0, row: 1, back: true },
  { view: 'server', id: 'server-power', text: 'Power supply', side: 0, row: 2, back: true },
  { view: 'inside', id: 'cpu', text: 'Ryzen 5 3400G', side: 0, row: 0 },
  { view: 'inside', id: 'ssd', text: '1 TB SSD', side: 0, row: 1 },
  { view: 'inside', id: 'drives', text: '4 × 3 TB drives', side: 0, row: 2 },
  { view: 'inside', id: 'ram', text: '16 GB memory', side: 1, row: 0 },
  { view: 'inside', id: 'board', text: 'B550M board', side: 1, row: 1 },
  { view: 'inside', id: 'power', text: 'Power supply', side: 1, row: 2 },
]

export default function Hardware() {
  const [view, setView] = useState<View>('all')
  const [behind, setBehind] = useState(false)
  const [failed, setFailed] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const go = useRef<(v: View, behind: boolean) => void>(() => {})
  const zoomBy = useRef<(times: number) => void>(() => {})
  const stepBy = useRef<(n: number) => void>(() => {})

  useEffect(() => {
    const el = holder.current
    const names = labels.current
    if (!el || !names) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      queueMicrotask(() => setFailed(true))
      return
    }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    el.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const light = new THREE.PMREMGenerator(renderer)
    const room = light.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = room.texture
    scene.environmentIntensity = 0.42
    const sun = new THREE.DirectionalLight('#fff3e2', 2.6)
    sun.position.set(-4, 8, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = 5
    sun.shadow.normalBias = 0.02
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, far: 26 })
    const rim = new THREE.DirectionalLight('#58bdf5', 1.5)
    rim.position.set(6, 4, -6)
    const floor = buildFloor()
    floor.position.z = -0.9
    scene.add(sun, rim, floor)

    // Two straight rows that all face forward: the tall things behind, the low ones in front
    const modem = buildModem()
    const recorder = buildRecorder()
    const router = buildRouter()
    const phone = buildPhone(`${import.meta.env.BASE_URL}shots/orbit-phone.webp`, () => ask())
    const laptop = buildLaptop(`${import.meta.env.BASE_URL}shots/ws-terminal.webp`, () => ask())
    const printer = buildPrinter()
    const server = buildServer()
    printer.position.set(-3.95, 0, -3.35)
    laptop.position.set(0.65, 0, -2.85)
    server.group.position.set(4.5, 0, -3.15)
    // The modem sits on the recorder, like on my shelf
    recorder.position.set(-3.75, 0, 2)
    modem.position.set(-3.75, 0.47, 1.95)
    phone.group.position.set(0.65, 0, 2.75)
    router.position.set(4.4, 0, 2.45)
    // The cables share a lane between the rows
    const first = buildCable([[-3.65, 0.73, 1.26], [-3.65, 0.64, 0.95], [-3.65, 0.5, 0.7], [-3.62, 0.14, 0.52], [-3.4, 0.04, 0.34], [-2.9, 0.04, 0.3], [0, 0.04, 0.3], [3.1, 0.04, 0.3], [3.7, 0.04, 0.42], [3.92, 0.05, 0.85], [3.93, 0.18, 1.4], [3.93, 0.25, 1.76]], '#d9a21b')
    const second = buildCable([[-3.45, 0.73, 1.26], [-3.45, 0.64, 0.95], [-3.45, 0.5, 0.7], [-3.42, 0.14, 0.45], [-3.2, 0.04, 0.16], [-2.7, 0.04, 0.1], [0, 0.04, 0.1], [2.2, 0.04, 0.1], [2.66, 0.04, -0.05], [2.75, 0.04, -0.6], [2.75, 0.04, -4.4], [2.95, 0.05, -5], [3.8, 0.25, -5.2], [5, 1.3, -5.1], [5.38, 1.62, -4.95], [5.43, 1.63, -4.68]], '#2f6fd0')
    const third = buildCable([[-4.05, 0.73, 1.26], [-4.08, 0.64, 0.95], [-4.15, 0.48, 0.66], [-4.4, 0.25, 0.47], [-4.66, 0.17, 0.5], [-4.735, 0.165, 0.77]], '#2f6fd0')
    scene.add(modem, recorder, router, phone.group, laptop, printer, server.group, first.cable, second.cable, third.cable)
    // Wi-Fi from the modem to the phone, the laptop and the printer
    const arc = (...p: [number, number, number][]) => new THREE.QuadraticBezierCurve3(...(p.map((q) => new THREE.Vector3(...q)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]))
    const air = [
      { path: arc([-2.85, 2.25, 1.2], [-0.9, 3.5, 2.1], [0.6, 1.85, 2.75]), dots: 18 },
      { path: arc([-2.9, 2.3, 1.15], [-1.5, 4.1, -2], [0.1, 2.5, -4.5]), dots: 22 },
      { path: arc([-4.65, 2.3, 1.15], [-4.6, 3.7, -1.2], [-4.2, 2.55, -3.2]), dots: 16 },
    ]
    const wifi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 12, 8), new THREE.MeshBasicMaterial({ color: '#8fdcff', transparent: true }), 56)
    const dot = new THREE.Object3D()
    scene.add(wifi)

    const anchors: Record<string, THREE.Object3D> = { ...server.points }
    for (const [id, parent, y] of [['modem', modem, 0.85], ['router', router, 1.25], ['phone', phone.group, 1.8], ['laptop', laptop, 2.6], ['printer', printer, 2.75], ['server', server.group, 2.5]] as const) {
      anchors[id] = new THREE.Object3D()
      anchors[id].position.y = y
      parent.add(anchors[id])
    }

    scene.traverse((o) => {
      if (o.name) anchors[o.name] = o
    })

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
    // A soft light that follows the viewer, so the dark backs stay readable
    const lamp = new THREE.DirectionalLight('#eef4fa', 0.9)
    camera.add(lamp)
    scene.add(camera)
    const controls = new OrbitControls(camera, renderer.domElement)
    // The page keeps scrolling normally, and a finger can still scroll up and down
    Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, minPolarAngle: 0.5, maxPolarAngle: 1.48 })
    renderer.domElement.style.touchAction = 'pan-y'

    let current: View = 'all'
    let opened = 0
    // How much of each thing is there, 0 to 1. Only the chosen one stays when you look closer.
    const devices = [
      { o: modem, on: 1, in: ['modem'] },
      // It stays under the modem, so the modem never floats
      { o: recorder, on: 1, in: ['recorder', 'modem'] },
      { o: router, on: 1, in: ['router'] },
      { o: phone.group, on: 1, in: ['phone'] },
      { o: laptop, on: 1, in: ['laptop'] },
      { o: printer, on: 1, in: ['printer'] },
      { o: server.group, on: 1, in: ['server', 'inside'] },
    ]
    let wired = 1
    let back = false
    let move: { t: number; swing: number; from: THREE.Spherical; to: THREE.Spherical; lookFrom: THREE.Vector3; lookTo: THREE.Vector3 } | null = null
    const ball = new THREE.Spherical()
    // 1 is the normal distance. It glides from `zoom` to `want`, toward the pointer.
    let zoom = 1
    let want = 1
    const pointer = new THREE.Vector2()
    const ray = new THREE.Raycaster()
    const plane = new THREE.Plane()
    const near = new THREE.Vector3()
    let frame = 0
    let last = 0
    let seen = false
    const v = new THREE.Vector3()

    /** Steps back on narrow screens so nothing is cut off. */
    function spot(k: View) {
      const look = new THREE.Vector3(...views[k].to)
      const from = new THREE.Vector3(...views[k].from)
      const away = Math.max(1, (k === 'all' ? 1.72 : k === 'phone' ? 1.1 : 1.45) / camera.aspect)
      // From behind, the big things are in front, so it needs more room
      from.sub(look).multiplyScalar(back && k === 'all' ? away * 1.24 : away)
      // The same height from the other side
      if (back) from.set(-from.x, from.y, -from.z)
      return { look, from: from.add(look) }
    }

    // The server is big, so less is enough
    const most = () => (current === 'all' ? 4 : current === 'server' ? 1.9 : 3)

    function zoomTo(next: number, x?: number, y?: number) {
      want = THREE.MathUtils.clamp(next, 1, most())
      pointer.set(0, 0)
      if (el && x !== undefined && y !== undefined) {
        const r = el.getBoundingClientRect()
        pointer.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2)
      }
      if (!frame) last = performance.now()
      ask()
    }

    function glide(dt: number) {
      let next = calm ? want : zoom * (want / zoom) ** (1 - Math.exp(-dt * 12))
      if (Math.abs(next - want) < 0.002) next = want
      const offset = camera.position.clone().sub(controls.target).multiplyScalar(zoom / next)
      if (next > zoom) {
        // Keep the spot under the pointer where it is
        camera.updateMatrixWorld()
        ray.setFromCamera(pointer, camera)
        plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(near), controls.target)
        if (ray.ray.intersectPlane(plane, near)) controls.target.lerp(near, 1 - zoom / next)
        controls.target.clamp(new THREE.Vector3(-6, 0.15, -4.8), new THREE.Vector3(6, 2.6, 3))
      } else {
        // Zooming out always ends at the normal view
        const home = spot(current).look
        controls.target.lerp(home, zoom > 1 ? 1 - (next - 1) / (zoom - 1) : 1)
      }
      camera.position.copy(controls.target).add(offset)
      zoom = next
    }

    function size() {
      if (!el) return
      renderer.setSize(el.clientWidth, el.clientHeight, false)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      const s = spot(current)
      move = null
      zoom = want = 1
      camera.position.copy(s.from)
      controls.target.copy(s.look)
      ask()
    }

    function draw(now: number) {
      frame = 0
      if (!el || !names) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (move) {
        move.t = Math.min(1, move.t + (calm ? 1 : dt / 1.5))
        const e = move.t < 0.5 ? 4 * move.t ** 3 : 1 - (-2 * move.t + 2) ** 3 / 2
        // Around the model, never through it. It backs off and swings a little on the way.
        const arc = Math.sin(Math.PI * e)
        const mix = (k: 'radius' | 'phi' | 'theta') => THREE.MathUtils.lerp(move!.from[k], move!.to[k], e)
        controls.target.lerpVectors(move.lookFrom, move.lookTo, e)
        camera.position.setFromSpherical(ball.set(mix('radius') * (1 + 0.16 * arc), mix('phi'), mix('theta') + move.swing * arc)).add(controls.target)
        if (move.t === 1) move = null
      } else if (zoom !== want) glide(dt)
      const goal = current === 'inside' ? 1 : 0
      if (opened !== goal) {
        opened = calm ? goal : THREE.MathUtils.clamp(opened + (goal ? dt : -dt) / 1.3, 0, 1)
        server.open(opened)
      }
      const step = calm ? 1 : dt / 0.45
      for (const p of devices) {
        p.on = THREE.MathUtils.clamp(p.on + (current === 'all' || p.in.includes(current) ? step : -step), 0, 1)
        p.o.visible = p.on > 0
        p.o.scale.setScalar(Math.max(0.001, p.on * p.on * (3 - 2 * p.on)))
      }
      const whole = current === 'all' && devices.every((p) => p.on === 1)
      wired = THREE.MathUtils.clamp(wired + (whole ? dt : -dt * 3) / (calm ? dt : 0.8), 0, 1)
      controls.update()
      if (!calm) {
        // A small sway, so the glass catches the light
        phone.turn.rotation.y = (current === 'phone' ? Math.sin(now / 1500) * 0.16 : 0)
        if (server.group.visible) for (const f of server.fans) f.rotation.y += dt * 2.2
      }
      wifi.visible = wired > 0.02
      let n = 0
      for (const { path, dots } of air) for (let i = 0; i < dots; i++) {
        const t = (i + (calm ? 0 : (now / 900) % 1)) / dots
        path.getPointAt(Math.min(1, t), dot.position)
        dot.scale.setScalar(Math.max(0.001, Math.min(1, Math.sin(t * Math.PI) * 1.6) * wired))
        dot.updateMatrix()
        wifi.setMatrixAt(n++, dot.matrix)
      }
      wifi.instanceMatrix.needsUpdate = true
      for (const [i, c] of [first, second, third].entries()) {
        c.grow(wired)
        c.pulse.visible = !calm && wired === 1
        c.curve.getPointAt((now / 2600 + i * 0.5) % 1, c.pulse.position)
      }
      renderer.render(scene, camera)
      const { clientWidth: w, clientHeight: h } = el
      const narrow = w < 560
      for (const t of names.querySelectorAll<HTMLElement>('.tag, .part')) {
        const id = t.dataset.id ?? ''
        anchors[id].getWorldPosition(v).project(camera)
        const x = ((v.x + 1) / 2) * w
        const y = ((1 - v.y) / 2) * h
        if (t.className === 'tag') {
          t.style.opacity = current === 'all' && wired > 0.9 ? '1' : '0'
          t.style.translate = `${x}px ${y}px`
          continue
        }
        // Only the labels of this view and this side, once the camera has arrived
        const on = !move && t.dataset.view === current && (t.dataset.back === 'true') === back && (current !== 'inside' || opened > 0.85) && x > 0 && x < w && y > 0 && y < h ? '1' : '0'
        const line = names.querySelector<SVGPathElement>(`[data-for=${id}]`)
        t.style.opacity = on
        if (!line) continue
        line.style.opacity = on
        if (on === '0') continue
        const side = Number(t.dataset.side)
        const row = Number(t.dataset.row)
        const left = side ? w - (narrow ? 8 : 16) - t.offsetWidth : narrow ? 8 : 16
        const top = narrow ? [8, 38, h - 82][row] : h * (0.14 + row * 0.33)
        t.style.translate = `${left}px ${top}px`
        // From the edge of the label to the part
        const sx = side ? left : left + t.offsetWidth
        const sy = top + t.offsetHeight / 2
        const bend = `L ${sx + (side ? -1 : 1) * (narrow ? 8 : 22)} ${sy}`
        line.setAttribute('d', `M ${sx} ${sy} ${bend} L ${x} ${y} m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0`)
      }
      if (seen && !document.hidden && !calm) ask()
      else if (move || zoom !== want || opened !== goal || wired !== (current === 'all' ? 1 : 0)) ask()
    }
    function ask() {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    go.current = (k, turned) => {
      const swing = k === current ? 0 : order.indexOf(k) > order.indexOf(current) ? 0.55 : -0.55
      current = k
      back = turned
      zoom = want = 1
      const s = spot(k)
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      const to = new THREE.Spherical().setFromVector3(s.from.sub(s.look))
      // The short way around
      to.theta = from.theta + Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta))
      move = { t: 0, swing, from, to, lookFrom: controls.target.clone(), lookTo: s.look }
      last = performance.now()
      ask()
    }
    const stop = () => {
      move = null
    }
    controls.addEventListener('start', stop)
    stepBy.current = (n) => {
      const k = order[(order.indexOf(current) + n + order.length) % order.length]
      setView(k)
      setBehind(false)
      go.current(k, false)
    }
    zoomBy.current = (times) => zoomTo(want * times)
    // One scroll gesture either zooms or moves the page, never both
    let wheelAt = 0
    let wheelZooms = false
    const wheel = (e: WheelEvent) => {
      const inside = el.contains(e.target as Node)
      const pinch = e.ctrlKey
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : 1)
      if (e.timeStamp - wheelAt > 220) wheelZooms = inside && (d < 0 ? want < most() : want > 1)
      wheelAt = e.timeStamp
      if (!inside || !(pinch || wheelZooms)) return
      e.preventDefault()
      zoomTo(want * Math.exp(-THREE.MathUtils.clamp(d, -130, 130) * (pinch && Math.abs(d) < 50 ? 0.01 : 0.0022)), e.clientX, e.clientY)
    }
    addEventListener('wheel', wheel, { passive: false })
    // Two fingers
    const fingers = new Map<number, PointerEvent>()
    // One quick flick goes to the next device. A slow drag still turns the model.
    let flick: { id: number; x: number; y: number; t: number } | null = null
    const apart = () => {
      const [a, b] = [...fingers.values()]
      return { gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }
    }
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      if (e.type === 'pointerdown') {
        fingers.set(e.pointerId, e)
        flick = fingers.size === 1 && e.target === renderer.domElement ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null
      } else if (e.type === 'pointerup' && flick?.id === e.pointerId) {
        fingers.delete(e.pointerId)
        const dx = e.clientX - flick.x
        if (e.timeStamp - flick.t < 380 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - flick.y) * 2) stepBy.current(dx < 0 ? 1 : -1)
        flick = null
      }
      else if (e.type !== 'pointermove') fingers.delete(e.pointerId)
      else if (fingers.has(e.pointerId)) {
        const before = fingers.size === 2 ? apart() : null
        fingers.set(e.pointerId, e)
        if (!before) return
        const now = apart()
        if (before.gap > 0) zoomTo((want * now.gap) / before.gap, now.x, now.y)
      }
    }
    const finger = (e: PointerEvent) => {
      follow(e)
      // Two fingers only zoom. Turning starts again with the next single finger.
      if (e.pointerType === 'touch' && fingers.size !== 1) controls.enableRotate = fingers.size === 0
    }
    const touches = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
    for (const t of touches) addEventListener(t, finger)
    controls.addEventListener('change', ask)
    const resize = new ResizeObserver(size)
    resize.observe(el)
    // It only runs while it is on the screen
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) ask()
    })
    watch.observe(el)
    document.addEventListener('visibilitychange', ask)
    return () => {
      cancelAnimationFrame(frame)
      frame = -1
      resize.disconnect()
      watch.disconnect()
      document.removeEventListener('visibilitychange', ask)
      removeEventListener('wheel', wheel)
      for (const t of touches) removeEventListener(t, finger)
      controls.dispose()
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.LineSegments)) return
        o.geometry.dispose()
        const m = o.material as THREE.MeshStandardMaterial
        m.map?.dispose()
        m.alphaMap?.dispose()
        m.dispose()
      })
      room.dispose()
      light.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="hardware">
      {failed ? null : (
        <div className="hardware-frame">
        <div className="hardware-view" ref={holder} role="img" aria-label="3D model of my modem, camera recorder, router, phone, laptop, printer and home server. Drag to turn it, scroll or pinch to zoom.">
          <div ref={labels} aria-hidden="true">
            <svg className="leaders">
              {specs.map((p) => (
                <path key={p.id} data-for={p.id} />
              ))}
            </svg>
            {tags.map((t) => (
              <span className="tag" key={t.id} data-id={t.id}>
                <b>{t.text}</b>
              </span>
            ))}
            {specs.map((p) => (
              <b className="part" key={p.id} data-id={p.id} data-view={p.view} data-side={p.side} data-row={p.row} data-back={!!p.back}>
                {p.text}
              </b>
            ))}
          </div>
        </div>
        <p className="zoom-hint" aria-hidden="true">Drag to turn. Scroll to zoom.</p>
        <div className="zoom">
          <button type="button" aria-label="Zoom out" onClick={() => zoomBy.current(1 / 1.5)}>−</button>
          <button type="button" aria-label="Zoom in" onClick={() => zoomBy.current(1.5)}>+</button>
        </div>
        <div className="zoom device-steps">
          <button type="button" aria-label="Previous device" onClick={() => stepBy.current(-1)}>←</button>
          <button type="button" className="device-next" onClick={() => stepBy.current(1)}>Next: {views[order[(order.indexOf(view) + 1) % order.length]].label} <span aria-hidden="true">→</span></button>
        </div>
        </div>
      )}
      <div className="hardware-foot">
        <div className="pills">
          {order.map((k) => (
            <button
              type="button"
              key={k}
              className={`filter-pill${view === k ? ' is-on' : ''}`}
              aria-pressed={view === k}
              onClick={() => {
                setView(k)
                setBehind(false)
                go.current(k, false)
              }}
            >
              {views[k].label}
            </button>
          ))}
          {view === 'inside' ? null : <button
            type="button"
            className="text-link turn"
            aria-pressed={behind}
            onClick={() => {
              setBehind(!behind)
              go.current(view, !behind)
            }}
          >
            {behind ? 'Show the front' : 'Show the back'}
          </button>}
        </div>
        <p role="status">{views[view].text}</p>
      </div>
    </div>
  )
}
