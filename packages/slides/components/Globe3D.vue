<template>
  <div ref="container" class="w-full h-72 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing" />
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer
let composer: any
let animId: number
let isDragging = false
let prevMouse = { x: 0, y: 0 }

// Ciudades con coordenadas lat/lon
const CITIES = [
  { name: 'Nueva York',   lat:  40.7, lon:  -74.0 },
  { name: 'Londres',      lat:  51.5, lon:   -0.1 },
  { name: 'Tokio',        lat:  35.7, lon:  139.7 },
  { name: 'São Paulo',    lat: -23.5, lon:  -46.6 },
  { name: 'Shanghái',     lat:  31.2, lon:  121.5 },
  { name: 'Lagos',        lat:   6.5, lon:    3.4 },
  { name: 'Sídney',       lat: -33.9, lon:  151.2 },
  { name: 'Mumbai',       lat:  19.1, lon:   72.9 },
  { name: 'Ciudad de Méx',lat:  19.4, lon:  -99.1 },
  { name: 'Moscú',        lat:  55.8, lon:   37.6 },
]

const CONNECTIONS = [
  [0,1],[0,2],[0,3],[0,8],[1,2],[1,5],[2,7],[2,6],[3,5],[4,2],[4,7],[5,1],[6,7],[7,4],[8,0],[9,1]
]

function latLonToVec3(lat: number, lon: number, r: number) {
  const phi   = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  )
}

function createArc(from: THREE.Vector3, to: THREE.Vector3, color: THREE.Color) {
  const mid = from.clone().add(to).multiplyScalar(0.5).normalize().multiplyScalar(1.4)
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
  const points = curve.getPoints(40)
  const geo = new THREE.BufferGeometry().setFromPoints(points)
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 }))
}

// Partícula viajando por un arco
interface TravelParticle {
  mesh: THREE.Mesh
  curve: THREE.QuadraticBezierCurve3
  t: number
  speed: number
}

onMounted(async () => {
  await nextTick()
  const { EffectComposer } = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }     = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')

  const el = container.value!
  const w = el.clientWidth || el.offsetWidth || 600
  const h = el.clientHeight || el.offsetHeight || 300
  if (!w || !h) return

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a14)

  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
  camera.position.z = 3.2

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  el.appendChild(renderer.domElement)

  // Globo base (wireframe)
  const globe = new THREE.Group()
  scene.add(globe)

  // Esfera sólida oscura
  const sphereGeo = new THREE.SphereGeometry(1, 64, 64)
  const sphereMat = new THREE.MeshPhongMaterial({ color: 0x0d1b2e, transparent: true, opacity: 0.95 })
  globe.add(new THREE.Mesh(sphereGeo, sphereMat))

  // Wireframe de latitud/longitud
  const wireGeo = new THREE.SphereGeometry(1.001, 24, 24)
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e3a5f, wireframe: true, transparent: true, opacity: 0.15 })
  globe.add(new THREE.Mesh(wireGeo, wireMat))

  // Puntos de ciudades
  const cityPositions = CITIES.map(c => latLonToVec3(c.lat, c.lon, 1.01))
  cityPositions.forEach(pos => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.5, roughness: 0, metalness: 0 })
    )
    dot.position.copy(pos)
    globe.add(dot)

    // Halo pulsante
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.018, 0.028, 16),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    )
    ring.position.copy(pos)
    ring.lookAt(0, 0, 0)
    globe.add(ring)
  })

  // Arcos de conexión
  const arcColors = [new THREE.Color(0x6366f1), new THREE.Color(0x22d3ee), new THREE.Color(0xf472b6)]
  const arcs: { curve: THREE.QuadraticBezierCurve3; color: THREE.Color }[] = []

  CONNECTIONS.forEach(([a, b], i) => {
    const color = arcColors[i % arcColors.length]
    const arc = createArc(cityPositions[a], cityPositions[b], color)
    globe.add(arc)
    const mid = cityPositions[a].clone().add(cityPositions[b]).multiplyScalar(0.5).normalize().multiplyScalar(1.4)
    arcs.push({ curve: new THREE.QuadraticBezierCurve3(cityPositions[a], mid, cityPositions[b]), color })
  })

  // Partículas viajeras
  const particles: TravelParticle[] = arcs.map(({ curve, color }) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 6, 6),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.0, roughness: 0, metalness: 0 })
    )
    globe.add(mesh)
    return { mesh, curve, t: Math.random(), speed: 0.004 + Math.random() * 0.005 }
  })

  // Atmósfera (glow)
  const atmoGeo = new THREE.SphereGeometry(1.08, 32, 32)
  const atmoMat = new THREE.MeshPhongMaterial({
    color: 0x1a4a8a, transparent: true, opacity: 0.08, side: THREE.FrontSide
  })
  scene.add(new THREE.Mesh(atmoGeo, atmoMat))

  // Luces
  scene.add(new THREE.AmbientLight(0x334466, 0.8))
  const sun = new THREE.DirectionalLight(0x6699ff, 1.2)
  sun.position.set(3, 2, 3)
  scene.add(sun)

  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 1.2, 0.6, 0.05)
  composer.addPass(bloom)

  // Mouse drag
  el.addEventListener('mousedown', e => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY } })
  window.addEventListener('mouseup', () => { isDragging = false })
  window.addEventListener('mousemove', e => {
    if (!isDragging) return
    globe.rotation.y += (e.clientX - prevMouse.x) * 0.005
    globe.rotation.x += (e.clientY - prevMouse.y) * 0.005
    prevMouse = { x: e.clientX, y: e.clientY }
  })

  let t = 0
  const animate = () => {
    animId = requestAnimationFrame(animate)
    t += 0.003
    if (!isDragging) globe.rotation.y += 0.002

    particles.forEach(p => {
      p.t = (p.t + p.speed) % 1
      const pos = p.curve.getPoint(p.t)
      p.mesh.position.copy(pos)
      ;(p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.0 + 1.0 * Math.sin(p.t * Math.PI)
    })

    composer.render()
  }
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  composer?.dispose()
  renderer?.dispose()
})
</script>
