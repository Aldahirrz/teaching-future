<template>
  <div class="relative w-full h-[400px]">
    <div ref="container" class="w-full h-full rounded-xl overflow-hidden" />

    <!-- RSRP panels -->
    <div class="absolute top-3 left-3 flex gap-3 pointer-events-none">
      <div class="rounded-xl border px-3 py-2 text-xs backdrop-blur-sm transition-all duration-500"
           :style="{ borderColor: servingCell === 1 ? '#22d3ee88' : '#33415566', backgroundColor: servingCell === 1 ? '#22d3ee11' : '#0f172a99' }">
        <div class="font-bold mb-1 transition-colors duration-500" :style="{ color: servingCell === 1 ? '#22d3ee' : '#475569' }">
          {{ servingCell === 1 ? '▶ Serving' : '· Neighbor' }} — eNB-1
        </div>
        <div class="font-mono text-white text-sm">{{ rsrp1 }} dBm</div>
        <div class="flex items-end gap-0.5 mt-1.5 h-5">
          <div v-for="b in 5" :key="b" class="w-2 rounded-sm transition-all duration-300"
               :style="{ height: (b * 3 + 4) + 'px', backgroundColor: b <= rsrp1Bars ? '#22d3ee' : '#1e293b' }" />
        </div>
      </div>

      <div class="rounded-xl border px-3 py-2 text-xs backdrop-blur-sm transition-all duration-500"
           :style="{ borderColor: servingCell === 2 ? '#a78bfa88' : '#33415566', backgroundColor: servingCell === 2 ? '#a78bfa11' : '#0f172a99' }">
        <div class="font-bold mb-1 transition-colors duration-500" :style="{ color: servingCell === 2 ? '#a78bfa' : '#475569' }">
          {{ servingCell === 2 ? '▶ Serving' : '· Neighbor' }} — eNB-2
        </div>
        <div class="font-mono text-white text-sm">{{ rsrp2 }} dBm</div>
        <div class="flex items-end gap-0.5 mt-1.5 h-5">
          <div v-for="b in 5" :key="b" class="w-2 rounded-sm transition-all duration-300"
               :style="{ height: (b * 3 + 4) + 'px', backgroundColor: b <= rsrp2Bars ? '#a78bfa' : '#1e293b' }" />
        </div>
      </div>
    </div>

    <!-- Evento A3 -->
    <Transition name="a3">
      <div v-if="showA3" class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div class="border-2 rounded-2xl px-8 py-4 text-center" style="border-color: #fbbf24aa; background: #fbbf2418;">
          <div class="text-yellow-300 font-bold text-base">⚡ Evento A3 Disparado</div>
          <div class="text-yellow-500 text-xs mt-1 font-mono">
            RSRP(eNB-{{ servingCell === 1 ? 2 : 1 }}) &gt; RSRP(eNB-{{ servingCell }}) + 3 dB
          </div>
          <div class="text-yellow-400 text-sm mt-1 font-bold">
            Handover → eNB-{{ servingCell === 1 ? 2 : 1 }}
          </div>
        </div>
      </div>
    </Transition>

    <!-- Status bar -->
    <div class="absolute bottom-3 left-0 right-0 flex justify-center gap-6 pointer-events-none">
      <div class="text-xs rounded-lg px-4 py-1.5 font-mono" style="background: #0f172acc; color: #94a3b8; border: 1px solid #1e293b;">
        Serving Cell:
        <span class="font-bold transition-colors duration-500" :style="{ color: servingCell === 1 ? '#22d3ee' : '#a78bfa' }">
          eNB-{{ servingCell }}
        </span>
        &nbsp;·&nbsp;
        RSRP: <span class="text-white">{{ servingCell === 1 ? rsrp1 : rsrp2 }} dBm</span>
        &nbsp;·&nbsp;
        <span style="color: #64748b;">X2 Interface activa</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container   = ref<HTMLDivElement>()
const rsrp1       = ref(-65)
const rsrp2       = ref(-105)
const rsrp1Bars   = ref(5)
const rsrp2Bars   = ref(0)
const servingCell = ref<1 | 2>(1)
const showA3      = ref(false)

let renderer: THREE.WebGLRenderer
let composer: any
let animId: number

function calcRSRP(distance: number): number {
  const maxR = -65, minR = -108
  const norm = Math.min(1, distance / 16)
  return Math.round(maxR + (minR - maxR) * Math.pow(norm, 1.1))
}

function rsrpToBars(rsrp: number): number {
  if (rsrp > -75)  return 5
  if (rsrp > -84)  return 4
  if (rsrp > -91)  return 3
  if (rsrp > -98)  return 2
  if (rsrp > -104) return 1
  return 0
}

function makeENB(color: number) {
  const g = new THREE.Group()

  // Mast
  for (let s = 0; s < 5; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07 - s * 0.008, 0.09 - s * 0.006, 1.4, 7),
      new THREE.MeshStandardMaterial({ color: 0x8899aa, roughness: 0.2, metalness: 0.9 })
    )
    seg.position.y = s * 1.4 + 0.7
    seg.castShadow = true
    g.add(seg)
  }

  // Antena panels ×3
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.1, 0.07),
      new THREE.MeshStandardMaterial({ color: 0xdde3ed, roughness: 0.1, metalness: 0.35 })
    )
    panel.position.set(Math.cos(angle) * 0.28, 6.5, Math.sin(angle) * 0.28)
    panel.rotation.y = -angle
    panel.castShadow = true
    g.add(panel)
  }

  // Luz de tope (beacon)
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
  )
  beacon.position.y = 7.3
  g.add(beacon)

  // Cabinet BBU
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.9, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.8 })
  )
  cab.position.set(0, 0.45, 0)
  cab.castShadow = true
  g.add(cab)

  // LED del cabinet
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.04, 0.02),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, roughness: 0, metalness: 0 })
  )
  led.position.set(0, 0.55, 0.22)
  g.add(led)

  return { group: g, beacon }
}

onMounted(async () => {
  await nextTick()

  const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')

  const el = container.value!
  const w = el.clientWidth  || el.offsetWidth  || 800
  const h = el.clientHeight || el.offsetHeight || 400
  if (!w || !h) return

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x06090f)
  scene.fog = new THREE.FogExp2(0x06090f, 0.028)

  const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 200)
  camera.position.set(0, 14, 18)
  camera.lookAt(0, 2, 0)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.35
  el.appendChild(renderer.domElement)

  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  pmrem.dispose()

  // Suelo
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x08111e, roughness: 0.95, metalness: 0.02 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const grid = new THREE.GridHelper(50, 25, 0x0f2235, 0x091828)
  grid.position.y = 0.01
  scene.add(grid)

  // Torres
  const enb1 = makeENB(0x22d3ee)
  enb1.group.position.set(-10, 0, 0)
  scene.add(enb1.group)

  const enb2 = makeENB(0xa78bfa)
  enb2.group.position.set(10, 0, 0)
  scene.add(enb2.group)

  // Coverage rings
  const mkRing = (x: number, color: number) => {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 13, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.05, side: THREE.DoubleSide })
    )
    r.rotation.x = -Math.PI / 2
    r.position.set(x, 0.02, 0)
    scene.add(r)
  }
  mkRing(-10, 0x22d3ee)
  mkRing( 10, 0xa78bfa)

  // X2 interface entre torres (linea punteada en altura)
  const x2Geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-10, 5, 0),
    new THREE.Vector3( 10, 5, 0),
  ])
  const x2Line = new THREE.Line(x2Geo,
    new THREE.LineDashedMaterial({ color: 0x334155, dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0.45 })
  )
  x2Line.computeLineDistances()
  scene.add(x2Line)

  // Nodo X2 central
  const x2Node = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x475569, emissiveIntensity: 1.0 })
  )
  x2Node.position.set(0, 5, 0)
  scene.add(x2Node)

  // UE (teléfono)
  const ueGroup = new THREE.Group()
  const ueBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.38, 0.055),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.9 })
  )
  const ueScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.26, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5, roughness: 0, metalness: 0 })
  )
  ueScreen.position.z = 0.033
  ueGroup.add(ueBody, ueScreen)
  scene.add(ueGroup)

  // Beam lines: torre → UE (se actualizan cada frame)
  const mkBeam = (color: number) => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0,0,0, 0,0,0], 3))
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 })
    const line = new THREE.Line(geo, mat)
    scene.add(line)
    return { line, mat }
  }
  const beam1 = mkBeam(0x22d3ee)
  const beam2 = mkBeam(0xa78bfa)

  // Partículas del beam activo
  const beamParts: { mesh: THREE.Mesh; t: number }[] = []
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
    )
    scene.add(mesh)
    beamParts.push({ mesh, t: i / 5 })
  }

  // Luces
  scene.add(new THREE.AmbientLight(0x1a2a3a, 0.6))
  const sun = new THREE.DirectionalLight(0xaaccff, 1.8)
  sun.position.set(5, 18, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(sun)

  const ptLight1 = new THREE.PointLight(0x22d3ee, 3.0, 10)
  ptLight1.position.set(-10, 5, 0)
  scene.add(ptLight1)

  const ptLight2 = new THREE.PointLight(0xa78bfa, 3.0, 10)
  ptLight2.position.set(10, 5, 0)
  scene.add(ptLight2)

  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 1.3, 0.65, 0.1))

  // Trayectoria del UE — loop entre las dos torres
  const uePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8,  0.22,  1.5),
    new THREE.Vector3(-4,  0.22,  2.5),
    new THREE.Vector3( 0,  0.22,  2.0),
    new THREE.Vector3( 4,  0.22,  2.5),
    new THREE.Vector3( 8,  0.22,  1.5),
    new THREE.Vector3( 4,  0.22, -0.5),
    new THREE.Vector3( 0,  0.22, -2.0),
    new THREE.Vector3(-4,  0.22, -0.5),
  ], true)

  const enb1Pos = new THREE.Vector3(-10, 6.5, 0)
  const enb2Pos = new THREE.Vector3( 10, 6.5, 0)

  const updateBeam = (beam: { line: THREE.Line; mat: THREE.LineBasicMaterial }, from: THREE.Vector3, to: THREE.Vector3) => {
    const pos = beam.line.geometry.attributes.position as THREE.BufferAttribute
    pos.setXYZ(0, from.x, from.y, from.z)
    pos.setXYZ(1, to.x,   to.y,   to.z)
    pos.needsUpdate = true
  }

  let ueT = 0
  let a3Cooldown = 0
  let beamT = 0

  const animate = () => {
    animId = requestAnimationFrame(animate)
    ueT    = (ueT + 0.00075) % 1
    beamT += 0.016

    const uePos = uePath.getPoint(ueT)
    ueGroup.position.copy(uePos)

    // Orientar el UE en la dirección del movimiento
    const ueTangent = uePath.getTangent(ueT)
    ueGroup.rotation.y = Math.atan2(ueTangent.x, ueTangent.z)

    const ueTop = uePos.clone(); ueTop.y += 0.5

    const d1 = uePos.distanceTo(enb1Pos)
    const d2 = uePos.distanceTo(enb2Pos)

    const r1 = calcRSRP(d1)
    const r2 = calcRSRP(d2)
    rsrp1.value     = r1
    rsrp2.value     = r2
    rsrp1Bars.value = rsrpToBars(r1)
    rsrp2Bars.value = rsrpToBars(r2)

    // A3: RSRP_neighbor > RSRP_serving + 3 dB → handover
    a3Cooldown = Math.max(0, a3Cooldown - 1)
    if (a3Cooldown === 0 && !showA3.value) {
      if (servingCell.value === 1 && r2 > r1 + 3) {
        showA3.value = true
        a3Cooldown = 200
        setTimeout(() => { servingCell.value = 2; showA3.value = false }, 1800)
      } else if (servingCell.value === 2 && r1 > r2 + 3) {
        showA3.value = true
        a3Cooldown = 200
        setTimeout(() => { servingCell.value = 1; showA3.value = false }, 1800)
      }
    }

    // Beams
    updateBeam(beam1, enb1Pos, ueTop)
    updateBeam(beam2, enb2Pos, ueTop)

    const norm1 = Math.max(0, (r1 + 108) / 43)
    const norm2 = Math.max(0, (r2 + 108) / 43)

    beam1.mat.opacity = servingCell.value === 1 ? 0.3 + norm1 * 0.65 : norm1 * 0.15
    beam2.mat.opacity = servingCell.value === 2 ? 0.3 + norm2 * 0.65 : norm2 * 0.15

    // Partículas viajan desde torre activa al UE
    const servingPos = servingCell.value === 1 ? enb1Pos : enb2Pos
    const servCol    = servingCell.value === 1 ? 0x22d3ee : 0xa78bfa
    beamParts.forEach((p, i) => {
      const tt = ((beamT * 0.8 + i / beamParts.length)) % 1
      p.mesh.position.lerpVectors(servingPos, ueTop, tt)
      ;(p.mesh.material as THREE.MeshStandardMaterial).color.setHex(servCol)
      ;(p.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(servCol)
      ;(p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.0 + Math.sin(tt * Math.PI) * 2.5
    })

    // Pulso de los beacons
    const t = Date.now() * 0.003
    ;(enb1.beacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
      servingCell.value === 1 ? 3.0 + Math.sin(t) * 0.8 : 1.2
    ;(enb2.beacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
      servingCell.value === 2 ? 3.0 + Math.sin(t) * 0.8 : 1.2

    ptLight1.intensity = servingCell.value === 1 ? 3.0 + norm1 * 1.5 : 1.0
    ptLight2.intensity = servingCell.value === 2 ? 3.0 + norm2 * 1.5 : 1.0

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

<style scoped>
.a3-enter-active { animation: a3pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.a3-leave-active { animation: a3pop 0.25s ease-in reverse; }
@keyframes a3pop {
  from { opacity: 0; transform: scale(0.8); }
  to   { opacity: 1; transform: scale(1); }
}
</style>
