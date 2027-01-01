// Herramientas para modelar: todo se genera con código, sin archivos 3D que descargar.
import * as THREE from 'three'
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'

const perlin = new ImprovedNoise()
export const TAU = Math.PI * 2
export const noise = (x, y, z = 0) => perlin.noise(x + 31.7, y + 11.3, z + 5.1)
export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Azar fijo: la escena sale igual en cada visita.
export function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export const mat = (color, options) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, ...options })

export function mesh(geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, rz)
  m.castShadow = !material.transparent
  m.receiveShadow = !material.transparent
  return m
}

// Superficie a partir de una función (u, v) -> punto. En u se cierra sobre sí misma.
export function surface(nu, nv, point, color) {
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array((nv + 1) * nu * 3)
  const colors = color && new Float32Array((nv + 1) * nu * 3)
  const index = []
  const p = new THREE.Vector3()
  const c = new THREE.Color()
  const write = (...args) => {
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i < nu; i++, k += 3) {
        point(p, i / nu, j / nv, ...args)
        p.toArray(positions, k)
        if (colors) color(c, i / nu, j / nv, p).toArray(colors, k)
      }
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * nu + i
      const b = j * nu + ((i + 1) % nu)
      index.push(a, b, a + nu, b, b + nu, a + nu)
    }
  }
  write(0)
  geometry.setIndex(index)
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  if (colors) geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  geometry.userData.update = (...args) => {
    write(...args)
    geometry.attributes.position.needsUpdate = true
    if (colors) geometry.attributes.color.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return geometry
}

// Deforma una esfera con una función radio(dirección).
export function blob(radius, detail = 48) {
  return surface(detail, Math.round(detail * 0.66), (p, u, v) => {
    const theta = v * Math.PI
    p.set(Math.cos(u * TAU) * Math.sin(theta), Math.cos(theta), Math.sin(u * TAU) * Math.sin(theta))
    p.multiplyScalar(radius(p, theta, u * TAU))
  })
}

export const lathe = (points, segments = 64) =>
  new THREE.LatheGeometry(
    new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(points.length * 8),
    segments,
  )

export const tube = (points, radius, segments = 48, sides = 12) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, radius, sides)

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

let softDot
// Mancha suave para vapor, polvo y sombra.
export function getSoftDot() {
  softDot ??= canvasTexture(128, 128, (g) => {
    const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    fill.addColorStop(0, 'rgba(255,255,255,1)')
    fill.addColorStop(0.45, 'rgba(255,255,255,.45)')
    fill.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = fill
    g.fillRect(0, 0, 128, 128)
  })
  return softDot
}

// Nube de puntos suaves (vapor, harina, chispas). place(p, i, t) mueve cada punto y devuelve su opacidad y tamaño.
export function puffs(count, color, place, blending = THREE.NormalBlending) {
  const group = new THREE.Group()
  for (let i = 0; i < count; i++) {
    group.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: getSoftDot(), color, transparent: true, depthWrite: false, blending })))
  }
  group.userData.update = (t) => group.children.forEach((sprite, i) => {
    const [opacity, size] = place(sprite.position, i, t)
    sprite.material.opacity = opacity
    sprite.scale.setScalar(size)
  })
  return group
}
