<template>
  <div ref="container" class="w-full h-64 rounded-xl overflow-hidden" />
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer
let composer: any
let animationId: number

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
  scene.background = new THREE.Color(0x0f0f1a)

  const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100)
  camera.position.set(0, 0, 4)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  el.appendChild(renderer.domElement)

  // Nodo central
  const nodeGeo = new THREE.SphereGeometry(0.4, 32, 32)
  const nodeMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.3, metalness: 0.6, emissive: 0x6366f1, emissiveIntensity: 0.6 })
  const centralNode = new THREE.Mesh(nodeGeo, nodeMat)
  scene.add(centralNode)

  // Nodos satélite
  const satelliteCount = 5
  const satellites: THREE.Mesh[] = []
  for (let i = 0; i < satelliteCount; i++) {
    const angle = (i / satelliteCount) * Math.PI * 2
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4, metalness: 0.5, emissive: 0x22d3ee, emissiveIntensity: 0.5 })
    )
    sat.position.set(Math.cos(angle) * 1.8, Math.sin(angle) * 1.8, 0)
    scene.add(sat)
    satellites.push(sat)

    // Línea de conexión
    const points = [centralNode.position.clone(), sat.position.clone()]
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x4f46e5, opacity: 0.5, transparent: true }))
    scene.add(line)
  }

  // Luz
  scene.add(new THREE.AmbientLight(0xffffff, 0.5))
  const point = new THREE.PointLight(0x6366f1, 2, 10)
  point.position.set(2, 2, 2)
  scene.add(point)

  // Control de mouse para rotar
  let isDragging = false
  let prevMouse = { x: 0, y: 0 }
  el.addEventListener('mousedown', (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY } })
  el.addEventListener('mouseup', () => { isDragging = false })
  el.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    const dx = e.clientX - prevMouse.x
    const dy = e.clientY - prevMouse.y
    scene.rotation.y += dx * 0.01
    scene.rotation.x += dy * 0.01
    prevMouse = { x: e.clientX, y: e.clientY }
  })

  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.8, 0.4, 0.15)
  composer.addPass(bloom)

  // Animación
  let t = 0
  const animate = () => {
    animationId = requestAnimationFrame(animate)
    t += 0.01
    satellites.forEach((sat, i) => {
      const angle = (i / satelliteCount) * Math.PI * 2 + t
      sat.position.set(Math.cos(angle) * 1.8, Math.sin(angle) * 1.8, Math.sin(t + i) * 0.3)
    })
    centralNode.rotation.y += 0.005
    composer.render()
  }
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationId)
  composer?.dispose()
  renderer?.dispose()
})
</script>
