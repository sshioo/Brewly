import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { MODELOS } from './modelos'
import { clamp01, getSoftDot, smooth } from './piezas'

const ENTRY = 0.95
const EXIT = 0.24
// Segundo en que se tomaron las fotos de public/inicio/3d-*.webp.
const FOTO = { restaurante: 5, heladeria: 6.15, jugueria: 4.3, cafeteria: 5.6, panaderia: 6.15 }

// Llega, se pasa un poco y se acomoda.
function settle(x) {
  const k = clamp01(x) - 1
  return 1 + 2.4 * k ** 3 + 1.4 * k ** 2
}

// Lanza un error si el equipo no puede mostrar 3D; quien lo llama deja la foto.
export function createEscena(canvas, { still, onLost }) {
  // En celulares y tabletas: 30 cuadros por segundo, menos nitidez y brillo, y pausa al deslizar la página.
  const light = window.matchMedia('(pointer: coarse)').matches
  const minGap = light ? 30 : 0
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  // Revisar cada material detiene la página; solo hace falta al programar.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = !light

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.03).texture
  scene.environmentIntensity = 0.62
  room.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40)
  camera.position.set(0, 0, 10.4)

  const key = new THREE.DirectionalLight('#fff3e0', 2.3)
  key.position.set(-3.5, 6, 5)
  key.castShadow = true
  key.shadow.mapSize.setScalar(light ? 512 : 1024)
  key.shadow.radius = 5
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.03
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 16 })
  const rim = new THREE.DirectionalLight('#ffffff', 1.9)
  rim.position.set(4, 2.5, -4)
  scene.add(key, rim)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(4.9, 1.15),
    new THREE.MeshBasicMaterial({ map: getSoftDot(), transparent: true, opacity: 0.26, depthWrite: false }),
  )
  floor.position.set(0, -2.12, -1)
  scene.add(floor)

  const built = {}
  let current = null
  let leaving = null
  let frame = 0
  let last = 0
  let visible = true
  let drag = null
  let spin = 0
  let velocity = 0
  let scrolled = 0
  let slow = 0
  let tired = false
  let frames = 0
  let scrolledAt = -Infinity
  let ratio = Math.min(window.devicePixelRatio, light ? 1.5 : 2)
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }

  function build(id) {
    const model = MODELOS[id]()
    const root = new THREE.Group()
    const holders = model.pieces.map(({ object, ...entry }) => {
      const holder = new THREE.Group()
      holder.add(object)
      root.add(holder)
      return { holder, ...entry }
    })
    if (light) root.traverse(({ material }) => [material ?? []].flat().forEach((m) => { if (m.clearcoat) m.clearcoat = 0 }))
    root.visible = false
    scene.add(root)
    return { ...model, root, holders, photo: FOTO[id], ready: false }
  }

  function pose(actor, t) {
    const { view, root } = actor
    actor.update(t)
    for (const { holder, delay, from, spin: turns } of actor.holders) {
      const x = (t - delay) / ENTRY
      const k = settle(x)
      holder.visible = x > 0
      holder.position.copy(from).multiplyScalar(1 - k)
      holder.scale.setScalar(Math.max(0.001, clamp01(x * 2.2)))
      holder.rotation.y = (1 - smooth(0, 1, x)) * turns
    }
    root.rotation.set(view.tilt + pointer.sy * 0.16 + scrolled * 0.3, view.turn + Math.sin(t * 0.45) * view.sway + pointer.sx * 0.32 + spin + scrolled * 3.6, 0)
    // La sartén se corre al lado contrario de donde apunta el mango; si no, el borde lo corta.
    root.position.x = (view.x ?? 0) * Math.cos(root.rotation.y)
    root.position.y = view.y + Math.sin(t * 1.1) * 0.045
    root.scale.setScalar(view.scale)
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    if (!drag) {
      spin += velocity * dt
      velocity *= Math.exp(-dt * 1.6)
      // Después de girarlo, vuelve solo a su mejor ángulo.
      const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2
      if (Math.abs(velocity) < 0.35) spin += (home - spin) * (1 - Math.exp(-dt * 1.4))
    }
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 5))
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 5))
    // Al bajar por la página, la comida gira.
    if (!still) scrolled += (clamp01(window.scrollY / window.innerHeight) - scrolled) * (1 - Math.exp(-dt * 7))
    if (leaving) {
      leaving.out += dt / EXIT
      const k = clamp01(leaving.out)
      leaving.root.scale.setScalar(leaving.view.scale * (1 - k * k) + 0.001)
      leaving.root.rotation.y += dt * 9
      leaving.root.position.y += dt * 2.5 * k
      if (k === 1) {
        leaving.root.visible = false
        leaving = null
      }
    }
    if (current?.ready && !leaving) {
      current.root.visible = true
      current.time += dt
      pose(current, still ? current.photo : current.time)
    }
    // Las sombras cuestan otro dibujo completo: en celular se renuevan cada tres cuadros.
    if (light && frames++ % 3 === 0) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
  }

  const loop = (now) => {
    frame = requestAnimationFrame(loop)
    if (light && now - scrolledAt < 140) {
      last = now
      return
    }
    if (now - last < minGap) return
    // Si el equipo no llega a 30 cuadros por segundo (20 en celular), baja la nitidez antes que la fluidez.
    slow = now - last > (light ? 50 : 34) ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 30) {
      if (ratio > 1) {
        ratio = Math.max(1, ratio - 0.5)
        renderer.setPixelRatio(ratio)
      } else tired = light
      slow = 0
    }
    draw(now)
    // Si ni así alcanza, se queda quieta después de llegar; al tocarla vuelve a moverse.
    if (tired && !drag && !leaving && current?.time > 4 && Math.abs(velocity) < 0.35) cancelAnimationFrame(frame)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame = 0
    if (!visible || document.hidden) return
    last = performance.now()
    if (still) draw(last)
    else frame = requestAnimationFrame(loop)
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width) return
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    draw(performance.now())
  })
  resize.observe(canvas)
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  sight.observe(canvas)

  const listeners = new AbortController()
  const on = (target, name, handler) => target.addEventListener(name, handler, { signal: listeners.signal })
  on(document, 'visibilitychange', refresh)
  on(canvas, 'webglcontextlost', onLost)
  if (light) window.addEventListener('scroll', () => { scrolledAt = performance.now() }, { signal: listeners.signal, passive: true })
  if (!still) {
    on(window, 'pointermove', (event) => {
      if (event.pointerType === 'mouse') {
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1
        pointer.y = (event.clientY / window.innerHeight) * 2 - 1
      }
    })
    on(canvas, 'pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId)
      drag = { x: event.clientX, at: event.timeStamp, moved: 0 }
      velocity = 0
      if (tired) refresh()
    })
    on(canvas, 'pointermove', (event) => {
      if (!drag) return
      const turn = ((event.clientX - drag.x) / canvas.clientWidth) * 4.5
      const time = Math.max(0.008, (event.timeStamp - drag.at) / 1000)
      spin += turn
      velocity = THREE.MathUtils.clamp(velocity * 0.6 + (turn / time) * 0.4, -14, 14)
      drag = { x: event.clientX, at: event.timeStamp }
    })
    for (const name of ['pointerup', 'pointercancel']) on(canvas, name, () => { drag = null })
  }

  return {
    // Devuelve una promesa: se cumple cuando la comida está lista para verse.
    show({ id, theme }) {
      // El primero sigue desde la foto que ya se ve; los demás llegan pieza por pieza.
      const start = current ? 0 : FOTO[id]
      if (leaving) leaving.root.visible = false
      leaving = still ? null : current
      if (still && current) current.root.visible = false
      if (leaving) leaving.out = 0
      current = built[id] ??= build(id)
      if (leaving === current) leaving = null
      current.time = start
      current.root.visible = false
      spin = velocity = 0
      floor.material.color.set(theme.primary)
      rim.color.set(theme.accent)
      refresh()
      const actor = current
      // Preparar los materiales sin esperar evita que la página se trabe.
      return actor.ready ? Promise.resolve() : renderer.compileAsync(actor.root, camera, scene).then(() => {
        actor.ready = true
        // Ya dibujada antes de retirar la foto, no hay parpadeo.
        if (current === actor) draw(performance.now())
      })
    },
    destroy() {
      cancelAnimationFrame(frame)
      listeners.abort()
      resize.disconnect()
      sight.disconnect()
      scene.traverse((object) => {
        object.geometry?.dispose()
        for (const material of [object.material ?? []].flat()) {
          material.bumpMap?.dispose()
          material.map?.dispose()
          material.dispose()
        }
      })
      scene.environment.dispose()
      renderer.dispose()
    },
  }
}
