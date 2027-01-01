// Un modelo por rubro. Cada uno devuelve sus piezas (con su entrada) y su movimiento propio.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { blob, canvasTexture, clamp01, lathe, mat, mesh, mix, noise, puffs, seeded, smooth, surface, TAU, tube } from './piezas'

const V = (x, y, z) => new THREE.Vector3(x, y, z)

function group(...children) {
  const g = new THREE.Group()
  if (children.length) g.add(...children)
  return g
}

// Pieza con entrada: llega desde `from` a su sitio en el segundo `delay`.
const piece = (object, delay, from = [0, 3, 0], spin = 0) => ({ object, delay, from: V(...from), spin })

const leafGeometry = (length, width) => {
  const g = surface(20, 14, (p, u, v) => {
    const w = Math.sin(v * Math.PI) ** 0.8 * width
    p.set(Math.cos(u * TAU) * w, v * length, Math.sin(u * TAU) * 0.018 + Math.abs(Math.cos(u * TAU)) * w * 0.35 + v * v * length * 0.25)
  })
  return g
}

/* ---------- Restaurante: sartén al fuego que saltea ---------- */
const TOSS = 3

function restaurante() {
  const random = seeded(11)
  const iron = mat('#2b2624', { roughness: 0.38, metalness: 0.65, clearcoat: 0.4, clearcoatRoughness: 0.4 })
  const pan = group(
    mesh(lathe([[0, 0], [0.7, 0], [1.05, 0.04], [1.25, 0.2], [1.46, 0.5], [1.5, 0.54], [1.46, 0.55], [1.2, 0.24], [1, 0.1], [0.7, 0.07], [0, 0.07]], 72), iron),
    mesh(tube([[1.38, 0.44, 0], [1.75, 0.6, 0], [2.05, 0.7, 0]], 0.075), iron),
    mesh(new THREE.CapsuleGeometry(0.125, 0.85, 8, 20), mat('#a5622f', { roughness: 0.45, clearcoat: 0.5 }), [2.4, 0.81, 0], [0, 0, -1.28]),
  )

  const beef = mat('#6b3018', { roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25 })
  const fry = mat('#f4bb3c', { roughness: 0.5, clearcoat: 0.25 })
  const tomato = mat('#dd3322', { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 })
  const onion = mat('#b0468f', { roughness: 0.25, clearcoat: 0.8 })
  const pepper = mat('#f58a1f', { roughness: 0.2, clearcoat: 1 })
  const leaf = mat('#4b9b36', { roughness: 0.5, side: THREE.DoubleSide })
  const chunk = (k) => blob((d) => 0.2 * (1 + 0.55 * noise(d.x * 1.6 + k, d.y * 1.6, d.z * 1.6)) / Math.max(Math.abs(d.x), Math.abs(d.y) * 1.25, Math.abs(d.z)) ** 0.55, 30)
  const wedge = surface(28, 14, (p, u, v) => {
    const a = -u * TAU
    const s = Math.sin(v * Math.PI)
    p.set((v - 0.5) * 0.62, Math.sin(a) * 0.15 * s - (1 - (2 * v - 1) ** 2) * 0.12, Math.cos(a) * (Math.sin(a) > 0 ? 0.06 : 0.17) * s)
  })
  const kinds = [
    [() => new RoundedBoxGeometry(0.15, 0.15, 0.92, 4, 0.035), fry, 9],
    [chunk, beef, 9],
    [() => wedge, tomato, 6],
    [() => new THREE.TorusGeometry(0.25, 0.042, 10, 30, 3.6), onion, 7],
    [() => new THREE.TorusGeometry(0.3, 0.055, 10, 24, 1.9), pepper, 4],
    [() => leafGeometry(0.3, 0.1), leaf, 7],
  ]
  const food = []
  for (const [shape, material, count] of kinds) {
    for (let i = 0; i < count; i++) {
      const a = random() * TAU
      const r = Math.sqrt(random()) * 0.92
      const item = mesh(shape(i * 3.1), material, [Math.cos(a) * r, 0.24 + random() * 0.34, Math.sin(a) * r], [random() * 1.2 - 0.6, random() * TAU, random() * 0.8 - 0.4])
      item.userData = {
        rest: item.position.clone(),
        turn: item.rotation.clone(),
        height: 0.7 + random() * 1.55,
        late: random() * 0.14,
        drift: [(random() - 0.5) * 0.7, (random() - 0.5) * 0.6],
        flips: [random() > 0.5 ? 1 : -1, random() > 0.5 ? 1 : 0],
      }
      food.push(item)
      pan.add(item)
    }
  }

  const wood = mat('#80502c', { roughness: 0.85 })
  const core = mat('#dba76a', { roughness: 0.8 })
  const logs = group()
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3
    const log = mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.35, 18), [wood, core, core], [Math.cos(a) * 0.5, -1.62 + (i % 2) * 0.13, Math.sin(a) * 0.5], [0, -a, Math.PI / 2 - 0.22])
    logs.add(log)
  }

  const hot = new THREE.Color('#fff0a0')
  const warm = new THREE.Color('#ff9a1f')
  const red = new THREE.Color('#e8401c')
  const flames = group()
  const flameMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  for (let i = 0; i < 8; i++) {
    const a = (i / 7) * TAU
    const big = i === 7 ? 1.25 : 0.75 + random() * 0.35
    const geometry = surface(20, 18, (p, u, v, t = 0) => {
      const lick = 0.85 + 0.25 * noise(i * 7, t * 2.2)
      const r = 0.27 * big * Math.sin(Math.min(1, v * 1.02 + 0.06) ** 0.62 * Math.PI) * (1 - v * 0.25)
      const sway = v * v * 0.34
      p.set(
        Math.cos(u * TAU) * r + noise(i * 3, v * 1.6 - t * 2.1) * sway * 1.6,
        v * 1.05 * big * lick,
        -Math.sin(u * TAU) * r + noise(i * 5 + 9, v * 1.6 - t * 1.9) * sway * 1.6,
      )
    }, (c, u, v) => (v < 0.45 ? c.lerpColors(hot, warm, v / 0.45) : c.lerpColors(warm, red, (v - 0.45) / 0.55)))
    const flame = new THREE.Mesh(geometry, flameMaterial)
    if (i < 7) flame.position.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5)
    flames.add(flame)
  }
  flames.position.y = -1.72
  flames.scale.set(1.15, 1.08, 1.15)
  const glow = new THREE.PointLight('#ff8a2a', 9, 5, 1.8)
  glow.position.y = -1
  const sparks = puffs(16, '#ffb13d', (p, i, t) => {
    const u = (t * (0.32 + (i % 5) * 0.05) + i * 0.137) % 1
    p.set(Math.sin(i * 2.4) * 1.5 + noise(i, t * 0.6) * 0.5, -1.3 + u * 3.6, Math.cos(i * 2.4) * 1.1)
    return [Math.sin(u * Math.PI) * 0.95, 0.07]
  })

  pan.position.y = -0.52
  const base = group(pan)
  return {
    view: { tilt: 0.36, turn: 0.55, sway: 0.25, x: -0.34, y: -0.12, scale: 0.98 },
    pieces: [piece(logs, 0, [0, -2, 0]), piece(group(flames, glow), 0.35, [0, -0.6, 0]), piece(base, 0.15, [-3, 2, 0], 1.5), piece(sparks, 0.5, [0, 0, 0])],
    update(t) {
      for (const flame of flames.children) flame.geometry.userData.update(t)
      glow.intensity = 8 + noise(t * 5, 2) * 5
      sparks.userData.update(t)
      const s = (t + TOSS - 1.1) % TOSS
      const wind = smooth(0, 0.32, s) * (1 - smooth(0.32, 0.48, s))
      const flick = smooth(0.34, 0.5, s) * (1 - smooth(0.5, 0.95, s))
      const land = Math.exp(-Math.max(0, s - 1.75) * 7) * (s > 1.75 ? 1 : 0) * Math.sin((s - 1.75) * 22)
      pan.position.y = -0.52 - wind * 0.16 + flick * 0.34 - land * 0.09
      pan.rotation.z = -wind * 0.14 + flick * 0.3
      for (const item of food) {
        const { rest, turn, height, late, drift, flips } = item.userData
        const u = clamp01((s - 0.44 - late) / (0.85 + height * 0.3))
        const arc = 4 * u * (1 - u)
        const spin = u * u * (3 - 2 * u) * TAU
        item.position.set(rest.x + drift[0] * arc, rest.y + height * arc, rest.z + drift[1] * arc)
        item.rotation.set(turn.x + spin * flips[0], turn.y + spin * flips[1], turn.z)
      }
    },
  }
}

/* ---------- Heladería: las bolas caen sobre el cono ---------- */
const SPRINKLES = ['#4cc3e0', '#ffd23f', '#ff5d8f', '#ffffff', '#7bd66b']

// Bola redonda con el borde rizado que deja la cuchara.
function scoop(radius, seed) {
  return blob((d, theta, phi) => {
    const scrape = noise(d.x * 4 + seed, d.y * 13, d.z * 4) * 0.022 + noise(d.x * 16 + seed, d.y * 22, d.z * 16) * 0.02
    const lip = 1.98 + 0.05 * Math.sin(phi * 4 + seed)
    const ruffle = Math.exp(-(((theta - lip) / 0.13) ** 2)) * (0.1 + 0.035 * Math.sin(phi * 13 + seed) + noise(d.x * 7, seed, d.z * 7) * 0.09)
    return radius * (1 + scrape + ruffle) * (1 - 0.2 * smooth(2.1, 2.9, theta))
  }, 100)
}

function heladeria() {
  const random = seeded(5)
  const waffle = (ctx, w, h, line, fill) => {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = line
    ctx.lineWidth = 11
    for (let i = -16; i <= 32; i++) {
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo((i * w) / 16, 0)
        ctx.lineTo((i * w) / 16 + (s * w) / 4, h)
        ctx.stroke()
      }
    }
  }
  const map = canvasTexture(1024, 512, (c, w, h) => waffle(c, w, h, '#b9742c', '#e9ac58'))
  const bumpMap = canvasTexture(1024, 512, (c, w, h) => waffle(c, w, h, '#fff', '#333'))
  const cone = group(
    mesh(new THREE.CylinderGeometry(0.86, 0.06, 2.2, 72, 1, true), mat('#ffffff', { map, bumpMap, bumpScale: 5, roughness: 0.65, side: THREE.DoubleSide }), [0, -1.1, 0]),
    mesh(new THREE.TorusGeometry(0.86, 0.06, 14, 72), mat('#d8943f', { roughness: 0.65 }), [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.SphereGeometry(0.075, 20, 14), mat('#c98436'), [0, -2.19, 0]),
  )
  const cream = { roughness: 0.6, sheen: 0.5, sheenRoughness: 0.5 }
  const vanilla = mesh(scoop(0.7, 3), mat('#ffe29a', cream), [-0.53, 0.44, 0.1], [0, 0, 0.16])
  const chocolate = mesh(scoop(0.7, 21), mat('#7a4528', cream), [0.55, 0.44, 0.02], [0, 1, -0.16])
  const strawberry = mesh(scoop(0.74, 40), mat('#f888ae', cream))

  const edge = (phi) => 0.94 + 0.1 * Math.sin(phi * 3 + 1) + (0.34 + 0.2 * Math.sin(phi * 2 + 1)) * smooth(-0.35, 0.75, Math.sin(phi * 6 + 0.6))
  const sauce = mesh(surface(168, 40, (p, u, v) => {
    const phi = u * TAU
    const theta = v * edge(phi)
    const r = 0.752 + 0.07 * Math.sqrt(Math.max(0, 1 - v ** 9)) + 0.05 * smooth(0.72, 0.93, v) * (1 - smooth(0.93, 1, v)) - 0.03 * v ** 20
    p.setFromSphericalCoords(r, theta, -phi)
  }), mat('#4a200f', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }))
  const top = group(strawberry, sauce)
  const capsule = new THREE.CapsuleGeometry(0.026, 0.12, 4, 10)
  for (let i = 0; i < 46; i++) {
    const phi = random() * TAU
    const theta = 0.2 + random() * 0.6
    const s = mesh(capsule, mat(SPRINKLES[i % 5], { roughness: 0.3, clearcoat: 0.6 }))
    s.position.setFromSphericalCoords(0.835, theta, phi)
    const normal = s.position.clone().normalize()
    s.quaternion.setFromUnitVectors(V(0, 1, 0), V(random() - 0.5, random() - 0.5, random() - 0.5).cross(normal).normalize())
    top.add(s)
  }
  top.position.set(0, 1.46, 0.08)
  const cherry = group(
    mesh(blob((_, theta) => 0.25 * (1 - 0.3 * Math.exp(-((theta / 0.4) ** 2))), 40), mat('#d0122f', { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 })),
    mesh(tube([[0, 0.17, 0], [0.04, 0.45, 0], [0.2, 0.74, 0.04]], 0.019, 24, 8), mat('#5f8a2c')),
  )
  cherry.position.set(0, 2.45, 0.08)
  const wafers = group(...[0, 1].map((i) => mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.5, 24), mat('#dc9a4a', { roughness: 0.6 }), [0.7 + i * 0.2, 1.62 - i * 0.14, -0.42 + i * 0.06], [-0.12, 0, -0.42 - i * 0.12])))

  const rain = group()
  for (let i = 0; i < 34; i++) {
    const s = mesh(new THREE.CapsuleGeometry(0.038, 0.17, 4, 10), mat(SPRINKLES[i % 5], { roughness: 0.3, clearcoat: 0.6 }))
    s.userData = { a: random() * TAU, r: 1.45 + random() * 0.75, y: random(), v: 0.05 + random() * 0.05 }
    rain.add(s)
  }
  return {
    view: { tilt: 0.1, turn: 0.1, sway: 0.5, y: -0.28, scale: 0.8 },
    pieces: [piece(cone, 0, [0, -3, 0], 3), piece(vanilla, 0.3), piece(chocolate, 0.48), piece(top, 0.7), piece(wafers, 0.95, [1.5, 2, 0]), piece(cherry, 1.1, [0, 2.4, 0]), piece(rain, 0.5, [0, 1.5, 0], 2)],
    update(t) {
      for (const s of rain.children) {
        const { a, r, y, v } = s.userData
        const u = (y + 1 - ((t * v) % 1)) % 1
        const angle = a + t * 0.35
        s.position.set(Math.cos(angle) * r, u * 5 - 2.4, Math.sin(angle) * r)
        s.rotation.set(t * 1.3 + a * 3, a, t * 0.9 + a)
        s.scale.setScalar(smooth(0, 0.14, u) * (1 - smooth(0.86, 1, u)) + 0.001)
      }
    },
  }
}

/* ---------- Juguería: el vaso se llena y la fruta gira ---------- */
function citrusTexture(rind, flesh, line) {
  return canvasTexture(512, 512, (c) => {
    c.fillStyle = rind
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = line
    c.beginPath(); c.arc(256, 256, 238, 0, TAU); c.fill()
    for (let i = 0; i < 10; i++) {
      c.save()
      c.translate(256, 256)
      c.rotate((i / 10) * TAU)
      c.fillStyle = flesh
      c.beginPath(); c.moveTo(0, -20); c.lineTo(58, -190); c.quadraticCurveTo(0, -246, -58, -190); c.closePath(); c.fill()
      c.strokeStyle = 'rgba(255,255,255,.35)'
      c.lineWidth = 3
      for (const x of [-26, -6, 16]) { c.beginPath(); c.moveTo(x * 0.5, -70 - Math.abs(x)); c.lineTo(x, -180); c.stroke() }
      c.restore()
    }
  })
}

function citrusSlice(radius, rind, flesh, line) {
  const face = mat('#ffffff', { map: citrusTexture(rind, flesh, line), roughness: 0.25, clearcoat: 0.8 })
  return mesh(new THREE.CylinderGeometry(radius, radius, 0.1, 64), [mat(rind, { roughness: 0.4, clearcoat: 0.5 }), face, face])
}

function jugueria() {
  const random = seeded(8)
  const H = 2.5
  const wall = (y) => 0.705 + y * 0.113
  const glass = mesh(lathe([[0, 0], [0.62, 0], [0.71, 0.08], [0.8, 0.9], [0.9, 1.7], [1.0, H + 0.14], [0.97, H + 0.17], [0.94, H + 0.12]], 80), mat('#ffffff', { transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false }))
  glass.renderOrder = 3
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
  const shines = group(...[[2.5, 0.2], [2.85, 0.07], [5.9, 0.1]].map(([start, width]) => {
    const strip = new THREE.Mesh(new THREE.LatheGeometry([[0.79, 0.45], [0.9, 1.45], [1.01, 2.42]].map(([x, y]) => new THREE.Vector2(x, y)), 8, start, width), shine)
    strip.renderOrder = 4
    return strip
  }), mesh(new THREE.TorusGeometry(0.985, 0.022, 10, 90), mat('#ffffff', { transparent: true, opacity: 0.75, roughness: 0.05 }), [0, H + 0.16, 0], [Math.PI / 2, 0, 0]))

  const low = new THREE.Color('#f23c3c')
  const high = new THREE.Color('#ffab12')
  const juiceGeometry = surface(56, 26, (p, u, v, t, level = 0.02) => {
    const a = u * TAU
    // Los últimos anillos cierran la superficie, que ondula.
    const side = Math.min(1, v / 0.7)
    const close = clamp01((v - 0.7) / 0.3)
    const r = wall(side * level) * 0.955 * (1 - close)
    const wave = side === 1 ? (Math.sin(a + t * 2.6) * 0.045 + Math.sin(a * 2 - t * 3.3) * 0.018) * (1 - close) + Math.cos(close * 9 - t * 4) * 0.012 : 0
    p.set(Math.cos(a) * r, 0.1 + side * level + wave, -Math.sin(a) * r)
  }, (c, u, v, p) => c.lerpColors(low, high, smooth(0.1, 1.7, p.y)))
  const juice = mesh(juiceGeometry, mat('#ffffff', { vertexColors: true, roughness: 0.16, clearcoat: 0.6, emissive: '#ff6a00', emissiveIntensity: 0.14 }))

  const iceMaterial = mat('#ffffff', { transparent: true, opacity: 0.5, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.8 })
  const ice = group(...[0, 1, 2].map(() => mesh(new RoundedBoxGeometry(0.44, 0.44, 0.44, 4, 0.09), iceMaterial)))
  const stripes = canvasTexture(512, 32, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 512, 32)
    c.fillStyle = '#e8365d'
    for (let x = -64; x < 512; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 96, 32); c.lineTo(x + 64, 32); c.fill() }
  })
  stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping
  stripes.repeat.set(2, 1)
  const straw = mesh(tube([[-0.3, 0.3, 0.1], [0.1, 1.7, 0], [0.42, 2.85, -0.1], [0.55, 3.2, -0.12], [0.95, 3.38, -0.12]], 0.075, 80, 18), mat('#ffffff', { map: stripes, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }))
  const slice = citrusSlice(0.56, '#f78a12', '#ffa51f', '#ffe9bd')
  slice.position.set(-0.86, H + 0.16, 0.3)
  slice.rotation.set(Math.PI / 2, 0, 0.35)
  const mint = group(...[-0.85, 0, 0.85].map((a) => mesh(leafGeometry(0.62, 0.2), mat('#3fa648', { roughness: 0.45, side: THREE.DoubleSide }), [0, 0, 0], [-0.1, 0, a])))
  mint.position.set(-0.12, H - 0.2, 0.35)

  const peel = blob((d) => 0.48 * (1 + noise(d.x * 17, d.y * 17, d.z * 17) * 0.02 - 0.06 * Math.exp(-(((1 - d.y) / 0.03) ** 2))), 90)
  const green = mat('#4a9c3a', { roughness: 0.5, side: THREE.DoubleSide })
  const orange = group(mesh(peel, mat('#ff8f14', { roughness: 0.38, clearcoat: 0.45 })), mesh(leafGeometry(0.5, 0.15), green, [0, 0.43, 0], [0.9, 0.5, 0]))
  const berry = blob((d, theta, phi) => {
    const shape = 0.38 + 0.17 * Math.exp(-(((Math.PI - theta) / 0.75) ** 2)) - 0.04 * Math.max(0, d.y)
    const row = Math.round(theta * 5)
    return shape * (1 - 0.055 * Math.max(0, Math.cos(theta * 5 * TAU) * Math.cos((phi + (row % 2) * 0.28) * 11)) ** 2)
  }, 110)
  const strawberry = group(mesh(berry, mat('#e3203a', { roughness: 0.22, clearcoat: 0.9 })), ...[0, 1, 2, 3, 4, 5].map((i) => mesh(leafGeometry(0.3, 0.085), green, [0, 0.38, 0], [1.35, (i / 6) * TAU, 0, 'YXZ'])))
  strawberry.children.slice(1).forEach((l, i) => l.rotation.set(1.3, (i / 6) * TAU, 0, 'YXZ'))
  const lime = group(
    mesh(new THREE.SphereGeometry(0.44, 48, 24, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#5fae2e', { roughness: 0.35, clearcoat: 0.5 })),
    mesh(new THREE.CircleGeometry(0.44, 48), mat('#ffffff', { map: citrusTexture('#5fae2e', '#b7dd5a', '#f3f9d8'), roughness: 0.25, clearcoat: 0.8 }), [0, 0, 0], [-Math.PI / 2, 0, 0]),
  )
  const berries = [0, 1, 2].map((i) => mesh(blob((_, theta) => 0.17 * (1 - 0.25 * Math.exp(-((theta / 0.35) ** 2))), 30), mat(['#4a4fb5', '#3e439f', '#5459c2'][i], { roughness: 0.45, clearcoat: 0.2 })))
  const slice2 = citrusSlice(0.4, '#f78a12', '#ffa51f', '#ffe9bd')
  // [objeto, radio, altura, ángulo, inclinación]
  const orbit = [[orange, 1.75, 0.05, 0.5, 0.3], [strawberry, 1.72, 0.95, 2.5, -0.5], [lime, 1.7, -0.75, 4.1, 0.9], [slice2, 1.72, 1.35, 5.3, 1.1], [berries[0], 1.5, -0.35, 1.6, 0], [berries[1], 1.75, 1.45, 1.2, 0], [berries[2], 1.55, 0.3, 3.4, 0]]
  const fruit = group(...orbit.map(([o]) => o))

  const dropMaterial = mat('#ff9d1a', { roughness: 0.1, clearcoat: 1 })
  const drops = group(...Array.from({ length: 16 }, (_, i) => {
    const d = mesh(new THREE.SphereGeometry(0.06 + random() * 0.06, 16, 12), dropMaterial)
    d.userData = { a: (i / 16) * TAU + random(), out: 0.35 + random() * 0.55, up: 0.6 + random() * 0.75, lag: random() * 0.25 }
    return d
  }))
  const cup = group(glass, shines, juice, ice, drops)
  for (const part of [cup, straw, slice, mint]) part.position.y -= 1.55
  return {
    view: { tilt: 0.22, turn: -0.2, sway: 0.25, y: -0.1, scale: 0.84 },
    pieces: [piece(cup, 0, [0, -3, 0], 2), piece(straw, 0.75, [0.6, 3, 0]), piece(slice, 1, [-2, 1.5, 0]), piece(mint, 1.25, [0, 2, 0]), piece(fruit, 0.35, [0, 0, 0], 4)],
    update(t) {
      const level = mix(0.02, 2.12, smooth(0.35, 1.7, t))
      juiceGeometry.userData.update(t, level)
      ice.children.forEach((cube, i) => {
        const a = i * 2.1 + t * 0.25
        cube.position.set(Math.cos(a) * 0.42, 0.08 + level + Math.sin(t * 2 + i * 2) * 0.05 - 0.04, Math.sin(a) * 0.42)
        cube.rotation.set(0.5 + Math.sin(t + i) * 0.2, a + i, 0.4 * i)
        cube.scale.setScalar(smooth(0.9 + i * 0.15, 1.5 + i * 0.15, t) + 0.001)
      })
      for (const [object, r, y, a, tilt] of orbit) {
        const angle = a + t * 0.42
        object.position.set(Math.cos(angle) * r, y + Math.sin(t * 1.4 + a * 3) * 0.13, Math.sin(angle) * r)
        object.rotation.set(tilt + Math.sin(t * 0.8 + a) * 0.25, -angle + t * 0.7, tilt * 0.6)
      }
      const s = (t - 1.1) % 3.4
      for (const d of drops.children) {
        const { a, out, up, lag } = d.userData
        const u = t < 1.1 ? 1 : clamp01((s - lag) / 1.15)
        const r = 0.35 + u * out * 1.25
        d.position.set(Math.cos(a) * r, 0.1 + level + up * 4 * u * (1 - u) - u * u * 0.3, Math.sin(a) * r)
        d.scale.setScalar(Math.sin(u * Math.PI) ** 0.5 + 0.001)
      }
    },
  }
}

/* ---------- Cafetería: una cinta de café envuelve la taza ---------- */
function latteTexture() {
  return canvasTexture(512, 512, (c) => {
    const fill = c.createRadialGradient(256, 256, 90, 256, 256, 256)
    fill.addColorStop(0, '#b06f34')
    fill.addColorStop(1, '#7a4319')
    c.fillStyle = fill
    c.fillRect(0, 0, 512, 512)
    const heart = (y, s) => {
      c.beginPath()
      c.moveTo(256, y + 120 * s)
      c.bezierCurveTo(256 - 210 * s, y - 10 * s, 256 - 110 * s, y - 130 * s, 256, y - 45 * s)
      c.bezierCurveTo(256 + 110 * s, y - 130 * s, 256 + 210 * s, y - 10 * s, 256, y + 120 * s)
    }
    for (const [y, s, color] of [[262, 1.5, '#fff1d8'], [258, 1.22, '#a9662d'], [254, 1.03, '#fff1d8'], [250, 0.77, '#a9662d'], [247, 0.6, '#fff1d8']]) {
      heart(y, s)
      c.fillStyle = color
      c.fill()
    }
  })
}

const beanGeometry = () => surface(44, 30, (p, u, v) => {
  const theta = v * Math.PI
  const a = u * TAU
  p.set(Math.cos(a) * Math.sin(theta) * 0.7, Math.cos(theta), Math.sin(a) * Math.sin(theta))
  if (p.z > 0) p.z *= 0.45
  const fold = Math.sin(p.y * 2.6) * 0.07
  if (p.z > 0.01) p.z -= 0.3 * Math.exp(-(((p.x - fold) / 0.1) ** 2)) * (1 - p.y * p.y)
  p.z *= 0.62
  p.multiplyScalar(0.2)
})

function cafeteria() {
  const random = seeded(23)
  const ceramic = mat('#c9501f', { roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.12 })
  const cream = mat('#fff6e8', { roughness: 0.25, clearcoat: 0.8 })
  const cup = group(
    mesh(lathe([[0, 0], [0.5, 0], [0.56, 0.05], [0.62, 0.12], [0.96, 0.5], [1.14, 1.0], [1.2, 1.42], [1.19, 1.47]], 96), ceramic),
    mesh(lathe([[1.19, 1.47], [1.13, 1.46], [1.08, 1.05], [0.9, 0.55], [0.5, 0.18], [0, 0.14]], 96), cream),
    mesh(tube([[1.13, 1.2, 0], [1.5, 1.3, 0], [1.72, 1.02, 0], [1.55, 0.66, 0], [0.98, 0.5, 0]], 0.1, 60, 18), ceramic),
    mesh(new THREE.CircleGeometry(1.115, 72), mat('#ffffff', { map: latteTexture(), roughness: 0.3, clearcoat: 0.5 }), [0, 1.3, 0], [-Math.PI / 2, 0, 0.1]),
  )
  const saucer = mesh(lathe([[0, -0.02], [0.7, -0.02], [1.2, 0.05], [1.68, 0.2], [1.7, 0.23], [1.66, 0.24], [1.2, 0.11], [0.7, 0.05], [0, 0.05]], 96), mat('#a33c14', { roughness: 0.3, clearcoat: 0.7 }))
  saucer.castShadow = false
  const cookie = group(mesh(blob((d) => 0.36 * (1 + noise(d.x * 5, d.y * 5, d.z * 5) * 0.09), 50), mat('#d69a52', { roughness: 0.8 })))
  cookie.children[0].scale.y = 0.3
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const r = 0.1 * Math.sqrt(i)
    cookie.add(mesh(blob((d) => 0.05 * (1 + noise(d.x * 3 + i, d.y * 3) * 0.3), 14), mat('#3f2012', { roughness: 0.3 }), [Math.cos(a) * r, 0.09, Math.sin(a) * r]))
  }
  cookie.position.set(-0.75, 0.36, 1.12)
  cookie.rotation.set(0.42, 0, 0.2)

  const ribbonMaterial = mat('#7a4120', { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 })
  const ribbonGeometry = surface(18, 150, (p, u, v, t = 0, grow = 0.01) => {
    const s = v * grow
    const a = s * TAU * 1.55 + t * 0.9
    const r = 1.72 + noise(s * 4, t * 0.5) * 0.24
    const thick = (0.035 + 0.15 * Math.sin(clamp01(v) * Math.PI) ** 0.7 * (0.8 + 0.55 * noise(s * 9 - t * 0.9, 4))) * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 10))
    const w = u * TAU
    const y = 0.15 + s * 2 + noise(s * 3.5 + 8, t * 0.6) * 0.28
    const rr = r + Math.cos(w) * thick * 0.75
    p.set(Math.cos(a) * rr, y + Math.sin(w) * thick * 1.25, Math.sin(a) * rr)
  })
  const ribbon = mesh(ribbonGeometry, ribbonMaterial)
  const drops = group(...Array.from({ length: 12 }, () => {
    const d = mesh(new THREE.SphereGeometry(0.035 + random() * 0.06, 16, 12), ribbonMaterial)
    d.userData = { a: random() * TAU, r: 1.6 + random() * 0.45, y: 0.3 + random() * 2.3 }
    return d
  }))

  const bean = beanGeometry()
  const roast = [mat('#5a2f17', { roughness: 0.32, clearcoat: 0.5 }), mat('#432010', { roughness: 0.32, clearcoat: 0.5 })]
  const beans = group(...Array.from({ length: 26 }, (_, i) => {
    const b = mesh(bean, roast[i % 2])
    b.userData = { a: (i / 26) * TAU * 3, r: 1.5 + random() * 0.75, u: i / 26, size: 0.8 + random() * 0.5 }
    return b
  }))
  const steam = puffs(14, '#ffffff', (p, i, t) => {
    const u = (t * 0.2 + i / 14) % 1
    p.set(noise(i, u * 2 - t * 0.2) * 0.9 * u + Math.sin(i * 2) * 0.28, 1.4 + u * 1.9, noise(i + 9, u * 2) * 0.5)
    return [Math.sin(u * Math.PI) * 0.34, 0.5 + u * 0.9]
  })
  const all = [cup, saucer, cookie, ribbon, drops, beans, steam]
  for (const part of all) part.position.y -= 1.25
  return {
    view: { tilt: 0.42, turn: -0.45, sway: 0.3, y: 0.05, scale: 0.94 },
    pieces: [piece(saucer, 0, [0, -2.5, 0], 3), piece(cup, 0.2, [0, 3, 0], 2), piece(cookie, 0.75, [-2, 2, 1]), piece(ribbon, 0.7, [0, 0, 0]), piece(drops, 0.9, [0, 0, 0]), piece(beans, 0.4, [0, -1, 0], 5), piece(steam, 1, [0, 0, 0])],
    update(t) {
      ribbonGeometry.userData.update(t, smooth(0.7, 2.3, t) * 0.99 + 0.01)
      steam.userData.update(t)
      for (const d of drops.children) {
        const { a, r, y } = d.userData
        d.position.set(Math.cos(a + t * 0.9) * r, y + Math.sin(t * 1.7 + a * 5) * 0.14, Math.sin(a + t * 0.9) * r)
      }
      for (const b of beans.children) {
        const { a, r, u, size } = b.userData
        const k = (u + t * 0.045) % 1
        b.position.set(Math.cos(a - t * 0.35) * r, k * 3.5 - 0.5, Math.sin(a - t * 0.35) * r)
        b.rotation.set(t * 0.9 + a, t * 0.6 + a * 2, a)
        b.scale.setScalar(size * smooth(0, 0.12, k) * (1 - smooth(0.85, 1, k)) + 0.001)
      }
    },
  }
}

/* ---------- Panadería: la masa se infla y se dora ---------- */
const crust = ['#8a430f', '#c9782a', '#eab35f', '#f8dda4'].map((c) => new THREE.Color(c))
const toast = (c, k) => {
  const x = clamp01(k) * 2.999
  return c.lerpColors(crust[Math.floor(x)], crust[Math.floor(x) + 1], x % 1)
}

function croissantGeometry() {
  const ridges = 7
  const at = (v) => {
    const s = (v - 0.5) * 2
    const f = ((v * ridges) % 1 + 1) % 1
    // Cada vuelta de masa monta sobre la siguiente, desde el centro hacia las puntas.
    const step = s < 0 ? f : 1 - f
    return { s, step, fat: Math.max(0, 1 - Math.abs(s) ** 2.2) ** 0.62 }
  }
  return surface(44, 190, (p, u, v) => {
    const { s, step, fat } = at(v)
    const a = s * 1.5
    const w = -u * TAU
    const r = (0.07 + 0.6 * fat) * (0.84 + 0.2 * step) * (1 + noise(s * 5, Math.cos(w) * 2, Math.sin(w) * 2) * 0.06)
    const R = 1.12 + Math.cos(w) * r
    p.set(Math.sin(a) * R, Math.sin(w) * r * 0.86, Math.cos(a) * R - 0.85)
  }, (c, u, v) => {
    const { step } = at(v)
    return toast(c, 0.66 - step * 0.56 + noise(v * 60, Math.cos(u * TAU) * 1.5, Math.sin(u * TAU) * 1.5) * 0.28 + Math.max(0, Math.sin(u * TAU)) * 0.2)
  })
}

// Pan alargado con cortes en diagonal que se abren.
function baguetteGeometry(length, radius, cuts) {
  const cut = (x, w) => {
    const top = Math.max(0, Math.sin(w))
    const f = (((x * cuts + Math.cos(w) * 0.55) % 1) + 1) % 1
    return Math.exp(-(((f - 0.5) / 0.19) ** 2)) * smooth(0.45, 0.85, top) * smooth(0.04, 0.14, x) * (1 - smooth(0.86, 0.96, x))
  }
  return surface(48, 170, (p, u, v) => {
    const w = -u * TAU
    const end = Math.max(0, 1 - Math.abs(2 * v - 1) ** 7) ** 0.5
    const r = radius * end * (1 + noise(v * 12, Math.cos(w) * 2, Math.sin(w) * 2) * 0.07 + 0.1 * cut(v, w))
    p.set((v - 0.5) * length, Math.sin(w) * r * 0.86, Math.cos(w) * r)
  }, (c, u, v) => toast(c, 0.33 + noise(v * 16, Math.cos(u * TAU) * 2, Math.sin(u * TAU) * 2) * 0.3 + cut(v, -u * TAU) * 0.62 + Math.max(0, Math.sin(u * TAU)) * 0.15))
}

function loafGeometry() {
  const cut = (x, z) => {
    const line = (d, l) => Math.exp(-((d / 0.085) ** 2)) * (1 - smooth(0.55, 0.75, Math.abs(l)))
    return Math.max(line(x + z * z * 0.25, z), line(z - 0.12, x), line(z + 0.38, x), line(z - 0.58, x))
  }
  const color = (d) => (d.y > 0 ? cut(d.x, d.z) : 0)
  return surface(150, 90, (p, u, v) => {
    const theta = v * Math.PI
    p.set(Math.cos(u * TAU) * Math.sin(theta), Math.cos(theta), Math.sin(u * TAU) * Math.sin(theta))
    const r = 0.98 * (1 - 0.075 * color(p) + noise(p.x * 3, p.y * 3, p.z * 3) * 0.05 + noise(p.x * 14, p.y * 14, p.z * 14) * 0.012)
    p.multiplyScalar(r)
    p.y *= p.y > 0 ? 0.72 : 0.42
  }, (c, u, v) => {
    const theta = v * Math.PI
    const d = V(Math.cos(u * TAU) * Math.sin(theta), Math.cos(theta), Math.sin(u * TAU) * Math.sin(theta))
    return toast(c, 0.3 + color(d) * 0.72 + noise(d.x * 6, d.y * 6, d.z * 6) * 0.35 + smooth(0.35, 0.8, noise(d.x * 24, d.y * 24, d.z * 24) + d.y * 0.4) * 0.3)
  })
}

function wheat() {
  const gold = mat('#e2ab3e', { roughness: 0.55 })
  const ear = group(mesh(tube([[0, -1.5, 0], [0.05, -0.4, 0], [0, 0.75, 0]], 0.026, 30, 8), mat('#c9983a')))
  const grain = blob((d) => 0.115 * (1 - 0.35 * Math.max(0, d.y) ** 2), 20)
  for (let i = 0; i < 21; i++) {
    const a = (i % 3) * (TAU / 3) + Math.floor(i / 3) * 0.5
    const g = mesh(grain, gold, [Math.cos(a) * 0.1, -0.35 + Math.floor(i / 3) * 0.19, Math.sin(a) * 0.1], [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45])
    g.scale.set(0.72, 1.75, 0.72)
    ear.add(g)
    const beard = mesh(new THREE.ConeGeometry(0.009, 0.5, 5), gold, [Math.cos(a) * 0.24, -0.02 + Math.floor(i / 3) * 0.19, Math.sin(a) * 0.24], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35])
    ear.add(beard)
  }
  return ear
}

function panaderia() {
  const raw = new THREE.Color('#fff3dc').multiplyScalar(1.15)
  const baked = new THREE.Color('#ffffff')
  const breadMaterial = () => mat('#ffffff', { vertexColors: true, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45, emissive: '#f7deb0', emissiveIntensity: 0 })
  const bread = (geometry, position, rotation) => mesh(geometry, breadMaterial(), position, rotation)
  const croissant = bread(croissantGeometry(), [0.1, -0.62, 1.05], [0.5, 0.1, 0.06])
  const loaf = bread(loafGeometry(), [-0.68, 0.02, -0.15], [0.32, 0.5, 0.1])
  const long = baguetteGeometry(3.3, 0.33, 5)
  const baguettes = [bread(long, [0.82, 0.62, -0.5], [0.25, 0.1, 1.15]), bread(long, [0.35, 0.72, -0.95], [0.1, -0.1, 1.62])]
  const ears = [wheat(), wheat(), wheat()]
  ears[0].position.set(1.75, 0.15, -0.1); ears[0].rotation.set(0, 0, -0.5)
  ears[1].position.set(-1.7, 0.75, -0.6); ears[1].rotation.set(0, 1, 0.42)
  ears[2].position.set(-1.25, 1.05, -0.9); ears[2].rotation.set(0, 2, 0.2)
  const grainMap = canvasTexture(512, 512, (c) => {
    c.fillStyle = '#a06a3c'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = i % 3 ? 'rgba(110,62,25,.28)' : 'rgba(235,180,120,.3)'
      c.lineWidth = 1 + (i % 4)
      c.beginPath()
      for (let x = 0; x <= 512; x += 32) c.lineTo(x, i * 5.8 + noise(x * 0.008, i * 0.13) * 34)
      c.stroke()
    }
  })
  const side = mat('#a5682f', { roughness: 0.6 })
  const top = mat('#ffffff', { map: grainMap, roughness: 0.55, clearcoat: 0.25 })
  const board = mesh(new THREE.CylinderGeometry(1.95, 1.9, 0.16, 96), [side, top, side], [0, -1.28, 0.1])
  const flour = puffs(26, '#fffdf6', (p, i, t) => {
    const u = (t * 0.07 + i * 0.381) % 1
    p.set(Math.sin(i * 2.4 + t * 0.15) * (0.9 + (i % 4) * 0.38), 2.3 - u * 3.7, Math.cos(i * 2.4 + t * 0.15) * 1.5)
    return [Math.sin(u * Math.PI) * 0.9, 0.06 + (i % 3) * 0.03]
  })
  const breads = [[loaf, 0.25], [baguettes[0], 0.5], [baguettes[1], 0.65], [croissant, 0.85]]
  return {
    view: { tilt: 0.3, turn: -0.12, sway: 0.34, y: 0, scale: 0.88 },
    pieces: [piece(board, 0, [0, -2.5, 0], 3), ...breads.map(([b, d]) => piece(b, d, [0, 2.6, 0], 1.2)), ...ears.map((e, i) => piece(e, 1.1 + i * 0.15, [0, -2, 0])), piece(flour, 0.6, [0, 0, 0])],
    update(t) {
      flour.userData.update(t)
      breads.forEach(([b, delay], i) => {
        const k = smooth(delay + 0.5, delay + 2.1, t)
        const breathe = 1 + Math.sin(t * 1.6 + i * 1.7) * 0.008
        b.material.color.lerpColors(raw, baked, k)
        b.material.emissiveIntensity = (1 - k) * 0.4
        b.scale.setScalar(mix(0.76, 1, k) * breathe)
      })
      ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 1.2 + i) * 0.07 })
    },
  }
}

export const MODELOS = { restaurante, heladeria, jugueria, cafeteria, panaderia }
