<template>
  <div class="flex gap-4 w-full h-[420px]">

    <!-- Canvas 3D -->
    <div class="relative flex-1 rounded-xl overflow-hidden border border-slate-800">
      <div ref="container" class="w-full h-full" />

      <!-- Etiqueta flotante del componente activo -->
      <transition name="label-fade">
        <div
          v-if="activeStep !== null && labelPos"
          class="absolute pointer-events-none px-3 py-1.5 rounded-lg text-sm font-bold border shadow-xl"
          :style="{
            left: labelPos.x + 'px',
            top: labelPos.y + 'px',
            transform: 'translate(-50%, -120%)',
            backgroundColor: steps[activeStep].color + '22',
            borderColor: steps[activeStep].color + 'aa',
            color: steps[activeStep].color,
            boxShadow: `0 0 20px ${steps[activeStep].color}44`,
          }"
        >
          {{ steps[activeStep].name }}
        </div>
      </transition>

      <!-- Controles de cámara -->
      <div class="absolute bottom-3 left-3 text-xs text-slate-600 flex gap-3">
        <span>🖱️ Arrastra para rotar</span>
        <span>🔄 Scroll = zoom</span>
      </div>
    </div>

    <!-- Panel lateral de información -->
    <div class="w-64 flex flex-col gap-3 shrink-0">

      <!-- Progreso -->
      <div class="text-xs text-slate-500 font-mono text-center">
        {{ activeStep === null ? 'Vista general' : `${activeStep + 1} / ${steps.length}` }}
      </div>

      <!-- Info del componente activo -->
      <transition name="info-slide" mode="out-in">
        <div
          v-if="activeStep !== null"
          :key="activeStep"
          class="flex-1 p-4 rounded-xl border"
          :style="{ borderColor: steps[activeStep].color + '55', backgroundColor: steps[activeStep].color + '11' }"
        >
          <div class="flex items-center gap-2 mb-3">
            <span class="text-2xl">{{ steps[activeStep].icon }}</span>
            <div>
              <div class="font-bold text-sm" :style="{ color: steps[activeStep].color }">
                {{ steps[activeStep].name }}
              </div>
              <div class="text-xs text-slate-500 font-mono">{{ steps[activeStep].tech }}</div>
            </div>
          </div>
          <p class="text-slate-300 text-xs leading-relaxed">{{ steps[activeStep].desc }}</p>

          <div class="mt-3 flex flex-wrap gap-1">
            <span
              v-for="tag in steps[activeStep].tags"
              :key="tag"
              class="text-xs px-2 py-0.5 rounded-full border"
              :style="{ borderColor: steps[activeStep].color + '44', color: steps[activeStep].color, backgroundColor: steps[activeStep].color + '11' }"
            >{{ tag }}</span>
          </div>
        </div>

        <div v-else class="flex-1 p-4 rounded-xl border border-slate-800 text-center">
          <div class="text-3xl mb-2">🗼</div>
          <div class="text-slate-400 text-sm font-bold">Torre 4G / LTE</div>
          <div class="text-slate-600 text-xs mt-2 leading-relaxed">
            Presiona los botones para explorar cada componente. La cámara se moverá automáticamente.
          </div>
        </div>
      </transition>

      <!-- Botones de navegación -->
      <div class="flex gap-2">
        <button
          @click="prevStep"
          class="flex-1 py-2 rounded-lg border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white text-sm transition-all"
          :disabled="activeStep === null || activeStep === 0"
          :class="(activeStep === null || activeStep === 0) ? 'opacity-30' : ''"
        >← Anterior</button>
        <button
          @click="nextStep"
          class="flex-1 py-2 rounded-lg border text-sm font-bold transition-all"
          :style="activeStep !== null && activeStep < steps.length - 1 ? {
            borderColor: steps[Math.min(activeStep + 1, steps.length - 1)].color + '88',
            color: steps[Math.min(activeStep + 1, steps.length - 1)].color,
            backgroundColor: steps[Math.min(activeStep + 1, steps.length - 1)].color + '11',
          } : { borderColor: '#334155', color: '#64748b' }"
        >{{ activeStep === null ? '▶ Empezar' : activeStep === steps.length - 1 ? '↺ Reiniciar' : 'Siguiente →' }}</button>
      </div>

      <!-- Miniaturas de pasos -->
      <div class="flex gap-1 flex-wrap">
        <button
          v-for="(step, i) in steps" :key="i"
          @click="goToStep(i)"
          class="w-7 h-7 rounded text-xs font-bold border transition-all"
          :style="{
            borderColor: activeStep === i ? step.color : step.color + '44',
            backgroundColor: activeStep === i ? step.color + '33' : 'transparent',
            color: activeStep === i ? step.color : step.color + '88',
          }"
          :title="step.name"
        >{{ i + 1 }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLDivElement>()
const activeStep = ref<number | null>(null)
const labelPos = ref<{ x: number; y: number } | null>(null)

const steps = [
  {
    name: 'Torre reticulada', icon: '🏗️', tech: 'Acero galvanizado',
    color: '#94a3b8',
    desc: 'Estructura de acero galvanizado de 30 a 80 metros. Diseño reticulado (celosía) para resistir vientos de 150+ km/h con mínimo material. Soporta 200-500 kg de equipos.',
    tags: ['30-80m', '150 km/h viento', 'Galvanizado', 'IEC 60826'],
    camTarget: new THREE.Vector3(0, 5, 0),
    camPos:    new THREE.Vector3(8, 5, 8),
    meshIds:   ['tower'],
  },
  {
    name: 'Antenas sectoriales', icon: '📡', tech: 'Panel array · 700-2100 MHz',
    color: '#22d3ee',
    desc: 'Tres paneles de 1.5m que cubren 120° cada uno = cobertura 360°. Cada panel opera en múltiples bandas LTE simultáneamente: 700 MHz (largo alcance), 1700 y 2100 MHz (alta capacidad).',
    tags: ['3 sectores', '120° c/u', '4G LTE', 'MIMO 4×4'],
    camTarget: new THREE.Vector3(0, 13, 0),
    camPos:    new THREE.Vector3(5, 13, 5),
    meshIds:   ['antennas'],
  },
  {
    name: 'RRU — Remote Radio Unit', icon: '📻', tech: 'Digital → RF conversion',
    color: '#818cf8',
    desc: 'Convierte la señal digital del BBU a radiofrecuencia. Montado cerca de la antena para reducir pérdida en el cable (cada metro de feeder pierde ~0.1 dB). Potencia: 20-40W por sector.',
    tags: ['20-40W', '<0.5 dB pérdida', 'CPRI link', 'IP67'],
    camTarget: new THREE.Vector3(0, 11, 0),
    camPos:    new THREE.Vector3(4, 11, 4),
    meshIds:   ['rrus'],
  },
  {
    name: 'Antena GPS', icon: '🛰️', tech: 'Sincronización temporal',
    color: '#f59e0b',
    desc: 'LTE requiere sincronización de tiempo con precisión de microsegundos entre todas las torres. El GPS provee un reloj de referencia global. Sin sincronización, el handover entre torres fallaría.',
    tags: ['±1 μs precisión', 'IEEE 1588', 'GNSS', 'Timing sync'],
    camTarget: new THREE.Vector3(0, 17, 0),
    camPos:    new THREE.Vector3(3, 18, 3),
    meshIds:   ['gps'],
  },
  {
    name: 'Microwave Backhaul', icon: '🔭', tech: 'Enlace punto a punto',
    color: '#f472b6',
    desc: 'Conecta la torre con el core de la red. Capacidad: 100-1000 Mbps. Alcance: 20-50 km. Alternativa: fibra óptica. El backhaul es el cuello de botella más común en redes 4G densas.',
    tags: ['E-band 70-80GHz', '500+ Mbps', '20-50 km', 'Latencia <1ms'],
    camTarget: new THREE.Vector3(2, 9, 0),
    camPos:    new THREE.Vector3(6, 9, 5),
    meshIds:   ['backhaul'],
  },
  {
    name: 'Feeder cables', icon: '🔌', tech: 'Coaxial · CPRI fiber',
    color: '#34d399',
    desc: 'Cables coaxiales de baja pérdida (7/8" o 1-5/8") o fibra óptica CPRI que conectan RRU con BBU. Cada 10m de coaxial pierde ~1 dB. Por eso el RRU se movió de la base a la antena en 4G.',
    tags: ['7/8" coax', 'CPRI fibra', '~0.1 dB/m', 'Grounding kit'],
    camTarget: new THREE.Vector3(0, 7, 0),
    camPos:    new THREE.Vector3(5, 7, 5),
    meshIds:   ['cables'],
  },
  {
    name: 'BBU — Baseband Unit', icon: '🖥️', tech: 'LTE signal processing',
    color: '#a78bfa',
    desc: 'El cerebro de la tower site. Procesa la señal LTE: scheduling de usuarios, HARQ retransmissions, handover entre sectores, cifrado. Conecta con el core (EPC) por IP. Un BBU puede manejar 3-6 sectores.',
    tags: ['LTE scheduler', 'HARQ', 'IP backhaul', 'eCPRI'],
    camTarget: new THREE.Vector3(0, 0.5, 0),
    camPos:    new THREE.Vector3(4, 2, 4),
    meshIds:   ['bbu'],
  },
  {
    name: 'Sistema eléctrico', icon: '⚡', tech: 'Alimentación redundante',
    color: '#fbbf24',
    desc: 'Rectificadores AC/DC (48V), baterías de respaldo (4-8 horas de autonomía), pararrayos, tierra física. Una tower site consume 2-5 kW continuos. La red eléctrica es el punto de falla más común.',
    tags: ['-48V DC', '4-8h batería', '2-5 kW', 'VRLA battery'],
    camTarget: new THREE.Vector3(-1.5, 0.5, 0),
    camPos:    new THREE.Vector3(3, 2, 5),
    meshIds:   ['power'],
  },
]

// ─── Three.js ────────────────────────────────────────────────────────────────

let renderer: THREE.WebGLRenderer
let composer: any
let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let animId: number
let meshGroups: Record<string, THREE.Object3D[]> = {}

interface SignalParticle {
  mesh: THREE.Mesh
  curve: THREE.QuadraticBezierCurve3 | THREE.CatmullRomCurve3
  t: number
  speed: number
}
let rfParticles:       SignalParticle[] = []
let cpriParticles:     SignalParticle[] = []
let backhaulParticles: SignalParticle[] = []

// Cámara orbital simple
let camSpherical = { theta: 0.7, phi: 1.1, r: 22 }
let isDragging = false, prevMouse = { x: 0, y: 0 }
let camTargetPos = new THREE.Vector3(0, 6, 0)
let camCurrentTarget = new THREE.Vector3(0, 6, 0)
let camGoalPos = new THREE.Vector3()
let camCurrentPos = new THREE.Vector3()

function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.4 })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  return m
}

function cylinder(rt: number, rb: number, h: number, color: number, x = 0, y = 0, z = 0, rx = 0, rz = 0) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, 8),
    new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.6 })
  )
  m.position.set(x, y, z)
  m.rotation.x = rx; m.rotation.z = rz
  m.castShadow = true
  return m
}

function buildScene() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a16)
  scene.fog = new THREE.Fog(0x0a0a16, 30, 80)

  // Suelo
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(20, 48),
    new THREE.MeshStandardMaterial({ color: 0x0f1520, roughness: 1 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // ── TORRE RETICULADA ──────────────────────────────────────────────────────
  const towerGroup = new THREE.Group()

  const legColor  = 0x8899aa
  const braceColor = 0x607080
  const legR = 0.08
  const legSpread = 0.7
  const sections = 9
  const sectionH = 1.6

  for (let leg = 0; leg < 4; leg++) {
    const angle = (leg / 4) * Math.PI * 2 + Math.PI / 4
    const topSpread = 0.25
    for (let s = 0; s < sections; s++) {
      const y0  = s * sectionH
      const y1  = (s + 1) * sectionH
      const sp0 = legSpread * (1 - s / sections * 0.45)
      const sp1 = legSpread * (1 - (s + 1) / sections * 0.45)
      const x0 = Math.cos(angle) * sp0, z0 = Math.sin(angle) * sp0
      const x1 = Math.cos(angle) * sp1, z1 = Math.sin(angle) * sp1
      const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(legR, legR, len, 5),
        new THREE.MeshStandardMaterial({ color: legColor, roughness: 0.2, metalness: 0.9 })
      )
      seg.position.set((x0 + x1) / 2, y0 + dy / 2, (z0 + z1) / 2)
      seg.lookAt(new THREE.Vector3((x0 + x1) / 2 + dx, y0 + dy / 2 + dy, (z0 + z1) / 2 + dz))
      seg.rotateX(Math.PI / 2)
      towerGroup.add(seg)
    }
  }

  // Diagonales en cada sección
  for (let s = 0; s < sections; s++) {
    const y0  = s * sectionH
    const y1  = (s + 1) * sectionH
    const sp0 = legSpread * (1 - s / sections * 0.45)
    const sp1 = legSpread * (1 - (s + 1) / sections * 0.45)
    for (let f = 0; f < 4; f++) {
      const a0 = (f / 4) * Math.PI * 2 + Math.PI / 4
      const a1 = ((f + 1) / 4) * Math.PI * 2 + Math.PI / 4
      const x0 = Math.cos(a0) * sp0, z0 = Math.sin(a0) * sp0
      const x1 = Math.cos(a1) * sp1, z1 = Math.sin(a1) * sp1
      const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const brace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, len, 4),
        new THREE.MeshStandardMaterial({ color: braceColor, roughness: 0.25, metalness: 0.85 })
      )
      brace.position.set((x0 + x1) / 2, y0 + dy / 2, (z0 + z1) / 2)
      brace.lookAt(new THREE.Vector3((x0 + x1) / 2 + dx, y0 + dy / 2 + dy, (z0 + z1) / 2 + dz))
      brace.rotateX(Math.PI / 2)
      towerGroup.add(brace)
    }
  }

  // Plataforma superior
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.1, 8),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.5 })
  )
  platform.position.y = sections * sectionH
  towerGroup.add(platform)

  scene.add(towerGroup)
  meshGroups.tower = [towerGroup]

  const towerH = sections * sectionH

  // ── ANTENAS SECTORIALES ────────────────────────────────────────────────────
  const antennaGroup = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2
    const r = 0.55
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.5, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xdde3ed, roughness: 0.1, metalness: 0.35 })
    )
    panel.position.set(Math.cos(angle) * r, towerH + 0.5, Math.sin(angle) * r)
    panel.rotation.y = -angle
    antennaGroup.add(panel)

    // Radome details
    const detail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.3, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 })
    )
    detail.position.set(Math.cos(angle) * r, towerH + 0.5, Math.sin(angle) * r)
    detail.rotation.y = -angle
    detail.position.z += Math.sin(angle) * 0.06
    detail.position.x += Math.cos(angle) * 0.06
    antennaGroup.add(detail)
  }
  scene.add(antennaGroup)
  meshGroups.antennas = [antennaGroup]

  // ── RRU ───────────────────────────────────────────────────────────────────
  const rruGroup = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + 0.25
    const r = 0.45
    const rru = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.55, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.2, metalness: 0.75 })
    )
    rru.position.set(Math.cos(angle) * r, towerH - 0.5, Math.sin(angle) * r)
    rru.rotation.y = -angle

    // Indicador LED
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 1 })
    )
    led.position.copy(rru.position)
    led.position.x += Math.cos(angle) * 0.09
    led.position.z += Math.sin(angle) * 0.09
    led.rotation.y = -angle

    rruGroup.add(rru)
    rruGroup.add(led)
  }
  scene.add(rruGroup)
  meshGroups.rrus = [rruGroup]

  // ── GPS ───────────────────────────────────────────────────────────────────
  const gpsGroup = new THREE.Group()
  const gpsDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.1 })
  )
  gpsDome.position.y = towerH + 0.2
  const gpsMount = cylinder(0.03, 0.03, 0.2, 0x475569, 0, towerH + 0.1, 0)
  gpsGroup.add(gpsDome)
  gpsGroup.add(gpsMount)
  scene.add(gpsGroup)
  meshGroups.gps = [gpsGroup]

  // ── MICROWAVE DISH ─────────────────────────────────────────────────────────
  const backhaulGroup = new THREE.Group()
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, side: THREE.DoubleSide })
  )
  dish.rotation.z = -Math.PI / 2
  dish.rotation.y = 0.3
  dish.position.set(0.5, towerH * 0.56, 0)
  const dishArm = cylinder(0.03, 0.03, 0.5, 0x64748b, 0.2, towerH * 0.56, 0, 0, Math.PI / 2)
  backhaulGroup.add(dish)
  backhaulGroup.add(dishArm)
  scene.add(backhaulGroup)
  meshGroups.backhaul = [backhaulGroup]

  // ── CABLES ────────────────────────────────────────────────────────────────
  const cablesGroup = new THREE.Group()
  const cabColors = [0x1d4ed8, 0x166534, 0x7c2d12]
  cabColors.forEach((col, i) => {
    const pts = []
    const offset = (i - 1) * 0.04
    for (let y = 0; y <= towerH; y += 0.5) {
      pts.push(new THREE.Vector3(0.35 + offset, y, 0.35 + offset * 0.5))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const cableGeo = new THREE.TubeGeometry(curve, 40, 0.015, 5)
    cablesGroup.add(new THREE.Mesh(cableGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })))
  })
  scene.add(cablesGroup)
  meshGroups.cables = [cablesGroup]

  // ── BBU CABINET ───────────────────────────────────────────────────────────
  const bbuGroup = new THREE.Group()
  const cabinet = box(0.8, 1.2, 0.5, 0x1e293b, 0, 0.6, 0)
  const door = box(0.76, 1.1, 0.02, 0x334155, 0, 0.6, 0.27)
  const ventGrid = box(0.6, 0.3, 0.03, 0x0f172a, 0, 0.9, 0.28)
  const leds = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.04, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 0.8 })
  )
  leds.position.set(0, 0.55, 0.29)
  bbuGroup.add(cabinet, door, ventGrid, leds)

  // Point light del LED del BBU
  const bbuLight = new THREE.PointLight(0x00d4ff, 2.0, 3)
  bbuLight.position.set(0, 0.55, 0.5)
  bbuGroup.add(bbuLight)

  // Base de hormigón
  const concrete = box(2.5, 0.15, 2.5, 0x374151)
  concrete.position.y = -0.08
  bbuGroup.add(concrete)
  scene.add(bbuGroup)
  meshGroups.bbu = [bbuGroup]

  // ── POWER CABINET ─────────────────────────────────────────────────────────
  const powerGroup = new THREE.Group()
  const powerCab = box(0.7, 1.0, 0.45, 0x1c1917, -1.4, 0.5, 0)
  const powerDoor = box(0.66, 0.9, 0.02, 0x292524, -1.4, 0.5, 0.24)
  const warning = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.3 })
  )
  warning.position.set(-1.4, 0.6, 0.26)
  powerGroup.add(powerCab, powerDoor, warning)
  scene.add(powerGroup)
  meshGroups.power = [powerGroup]

  // ── SEÑAL UE → ANTENA → RRU → BBU → BACKHAUL ─────────────────────────────

  // UE (dispositivo del usuario)
  const ueGroup = new THREE.Group()
  const ueBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.26, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.85 })
  )
  const ueScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.17, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.2, roughness: 0, metalness: 0 })
  )
  ueScreen.position.z = 0.026
  ueGroup.add(ueBody, ueScreen)
  ueGroup.position.set(5.0, 0.13, 4.2)
  ueGroup.rotation.y = -0.6
  scene.add(ueGroup)
  meshGroups.ue = [ueGroup]

  // Segmento 1 — RF: UE → Antena (cyan, señal inalámbrica)
  const uePos      = new THREE.Vector3(5.0, 0.5, 4.2)
  const antennaPos = new THREE.Vector3(0.55, towerH + 0.5, 0)
  const rfMid      = new THREE.Vector3(2.8, towerH * 0.55, 2.2)
  const rfCurve    = new THREE.QuadraticBezierCurve3(uePos, rfMid, antennaPos)

  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(rfCurve.getPoints(50)),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.15 })
  ))
  for (let i = 0; i < 3; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
    )
    scene.add(mesh)
    rfParticles.push({ mesh, curve: rfCurve, t: i / 3, speed: 0.007 })
  }

  // Segmento 2 — CPRI: RRU → BBU (violeta, fibra óptica)
  const cpriCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, towerH - 0.4, 0.38),
    new THREE.Vector3(0.40, towerH * 0.65, 0.40),
    new THREE.Vector3(0.40, towerH * 0.3,  0.40),
    new THREE.Vector3(0.38, 0.65, 0.38),
  ])
  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(cpriCurve.getPoints(40)),
    new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.18 })
  ))
  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x818cf8, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
    )
    scene.add(mesh)
    cpriParticles.push({ mesh, curve: cpriCurve, t: i / 4, speed: 0.009 })
  }

  // Segmento 3 — Backhaul: BBU → Dish → Red (rosa, microondas)
  const bhCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.3, 0.65, 0.0),
    new THREE.Vector3(0.5, towerH * 0.56, 0.0),
    new THREE.Vector3(3.5, towerH * 0.56 + 0.8, 0.0),
    new THREE.Vector3(16,  towerH * 0.56 + 3.0,  0.0),
  ])
  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(bhCurve.getPoints(60)),
    new THREE.LineBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.15 })
  ))
  for (let i = 0; i < 2; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xf472b6, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
    )
    scene.add(mesh)
    backhaulParticles.push({ mesh, curve: bhCurve, t: i / 2, speed: 0.005 })
  }

  // ── LUCES ─────────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x223355, 0.4))

  const sun = new THREE.DirectionalLight(0xb0ccee, 2.5)
  sun.position.set(10, 20, 10)
  sun.castShadow = true
  sun.shadow.mapSize.width  = 2048
  sun.shadow.mapSize.height = 2048
  scene.add(sun)

  // Rim light azul desde atrás — separa la torre del fondo
  const rim = new THREE.DirectionalLight(0x3a6aff, 1.2)
  rim.position.set(-10, 8, -10)
  scene.add(rim)

  // Luz de piso cálida tenue
  const groundLight = new THREE.PointLight(0x2244aa, 1.5, 12)
  groundLight.position.set(0, 0.3, 0)
  scene.add(groundLight)
}

// ── Highlight ────────────────────────────────────────────────────────────────
function setHighlight(stepIndex: number | null) {
  const allIds = Object.keys(meshGroups)
  allIds.forEach(id => {
    meshGroups[id].forEach(obj => {
      obj.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return
        const mat = child.material as THREE.MeshStandardMaterial
        if (stepIndex === null) {
          mat.emissive?.set(0x000000)
          mat.emissiveIntensity = 0
          mat.opacity = 1
          mat.transparent = false
        } else {
          const activeIds = steps[stepIndex].meshIds
          const isActive = activeIds.includes(id)
          if (isActive) {
            const col = new THREE.Color(steps[stepIndex].color)
            mat.emissive = col
            mat.emissiveIntensity = 0.25
            mat.opacity = 1
            mat.transparent = false
          } else {
            mat.emissive?.set(0x000000)
            mat.emissiveIntensity = 0
            mat.opacity = 0.18
            mat.transparent = true
          }
        }
      })
    })
  })
}

// ── Camera animation ─────────────────────────────────────────────────────────
function setCameraGoal(stepIndex: number | null) {
  if (stepIndex === null) {
    camGoalPos.set(14, 10, 14)
    camTargetPos.set(0, 6, 0)
  } else {
    camGoalPos.copy(steps[stepIndex].camPos)
    camTargetPos.copy(steps[stepIndex].camTarget)
  }
}

function project3DToScreen(pos3d: THREE.Vector3): { x: number; y: number } | null {
  if (!renderer || !camera) return null
  const v = pos3d.clone().project(camera)
  const el = container.value!
  return {
    x: (v.x *  0.5 + 0.5) * el.clientWidth,
    y: (v.y * -0.5 + 0.5) * el.clientHeight,
  }
}

// ── Controls ─────────────────────────────────────────────────────────────────
function nextStep() {
  if (activeStep.value === null) goToStep(0)
  else if (activeStep.value < steps.length - 1) goToStep(activeStep.value + 1)
  else { activeStep.value = null; setHighlight(null); setCameraGoal(null) }
}
function prevStep() {
  if (activeStep.value !== null && activeStep.value > 0) goToStep(activeStep.value - 1)
}
function goToStep(i: number) {
  activeStep.value = i
  setHighlight(i)
  setCameraGoal(i)
}

// ── Mount ─────────────────────────────────────────────────────────────────────
onMounted(async () => {
  await nextTick()
  const { EffectComposer } = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }     = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')

  const el = container.value!
  const w = el.clientWidth || el.offsetWidth || 800
  const h = el.clientHeight || el.offsetHeight || 420
  if (!w || !h) return

  camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 200)
  camera.position.set(14, 10, 14)
  camCurrentPos.copy(camera.position)
  camGoalPos.copy(camera.position)

  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.4
  el.appendChild(renderer.domElement)

  buildScene()

  // RoomEnvironment: da reflexiones PBR realistas a todos los materiales metálicos
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  pmrem.dispose()

  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 1.2, 0.6, 0.12)
  composer.addPass(bloom)

  // Mouse controls
  const onDown = (e: MouseEvent) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY } }
  const onUp   = () => { isDragging = false }
  const onMove = (e: MouseEvent) => {
    if (!isDragging) return
    camSpherical.theta -= (e.clientX - prevMouse.x) * 0.008
    camSpherical.phi    = Math.max(0.2, Math.min(1.55, camSpherical.phi + (e.clientY - prevMouse.y) * 0.008))
    prevMouse = { x: e.clientX, y: e.clientY }
    const t = camTargetPos
    camGoalPos.set(
      t.x + camSpherical.r * Math.sin(camSpherical.phi) * Math.cos(camSpherical.theta),
      t.y + camSpherical.r * Math.cos(camSpherical.phi),
      t.z + camSpherical.r * Math.sin(camSpherical.phi) * Math.sin(camSpherical.theta)
    )
  }
  const onWheel = (e: WheelEvent) => {
    camSpherical.r = Math.max(3, Math.min(40, camSpherical.r + e.deltaY * 0.02))
  }
  el.addEventListener('mousedown', onDown)
  window.addEventListener('mouseup', onUp)
  window.addEventListener('mousemove', onMove)
  el.addEventListener('wheel', onWheel, { passive: true })

  let pulseT = 0
  const animate = () => {
    animId = requestAnimationFrame(animate)
    pulseT += 0.03

    // Smooth camera
    camCurrentPos.lerp(camGoalPos, 0.06)
    camCurrentTarget.lerp(camTargetPos, 0.06)
    camera.position.copy(camCurrentPos)
    camera.lookAt(camCurrentTarget)

    // Pulse highlight
    if (activeStep.value !== null) {
      steps[activeStep.value].meshIds.forEach(id => {
        meshGroups[id]?.forEach(obj => {
          obj.traverse(child => {
            if (!(child instanceof THREE.Mesh)) return
            const mat = child.material as THREE.MeshStandardMaterial
            mat.emissiveIntensity = 0.5 + Math.sin(pulseT) * 0.35
          })
        })
      })

      // Update label position
      const target = steps[activeStep.value].camTarget
      labelPos.value = project3DToScreen(target)
    } else {
      labelPos.value = null
    }

    // Animación del flujo de señal
    ;[...rfParticles, ...cpriParticles, ...backhaulParticles].forEach(p => {
      p.t = (p.t + p.speed) % 1
      p.mesh.position.copy(p.curve.getPoint(p.t))
      const fade = Math.sin(p.t * Math.PI)
      ;(p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.0 + fade * 2.5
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

<style scoped>
.label-fade-enter-active, .label-fade-leave-active { transition: opacity 0.3s, transform 0.3s; }
.label-fade-enter-from, .label-fade-leave-to { opacity: 0; transform: translate(-50%, -130%); }

.info-slide-enter-active, .info-slide-leave-active { transition: all 0.25s ease; }
.info-slide-enter-from { opacity: 0; transform: translateY(8px); }
.info-slide-leave-to   { opacity: 0; transform: translateY(-8px); }
</style>
