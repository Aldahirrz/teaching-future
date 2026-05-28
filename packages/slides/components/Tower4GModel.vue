<template>
  <div class="relative w-full h-full min-h-[480px]">
    <div ref="container" class="w-full h-full rounded-xl overflow-hidden" />
    <div class="absolute bottom-3 left-0 right-0 flex justify-center pointer-events-none">
      <div class="text-xs font-mono px-3 py-1 rounded-lg" style="background:#06090fcc; color:#475569; border:1px solid #1e293b;">
        Torre 4G/LTE · 45m · Acero galvanizado &nbsp;·&nbsp; 🖱️ Arrastra · Scroll = zoom
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer
let composer: any
let controls: any
let animId: number
let beaconMesh: THREE.Mesh
let beaconLight: THREE.PointLight
let bbuLedMat: THREE.MeshStandardMaterial

// ── Helpers ───────────────────────────────────────────────────────────────────

function member(
  from: THREE.Vector3, to: THREE.Vector3,
  radius: number, mat: THREE.Material, segs = 6
): THREE.Mesh {
  const dir = to.clone().sub(from)
  const len = dir.length()
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, segs), mat)
  mesh.position.copy(from.clone().add(to).multiplyScalar(0.5))
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  mesh.castShadow = true
  return mesh
}

function box(
  w: number, h: number, d: number, mat: THREE.Material,
  x = 0, y = 0, z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

// ── Scene builders ────────────────────────────────────────────────────────────

function buildTower(scene: THREE.Scene) {
  const SECTIONS = 9
  const SEC_H    = 5
  const TOTAL_H  = SECTIONS * SEC_H  // 45m
  const BASE_R   = 1.75
  const TOP_R    = 0.40
  const LEG_R    = 0.055
  const BRACE_R  = 0.022
  const RING_R   = 0.018

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aafc0, roughness: 0.18, metalness: 0.92 })

  // Leg angles: NE, NW, SW, SE
  const legAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]

  function spreadAt(y: number) {
    return THREE.MathUtils.lerp(BASE_R, TOP_R, y / TOTAL_H)
  }
  function legPos(angle: number, y: number) {
    const s = spreadAt(y)
    return new THREE.Vector3(Math.cos(angle) * s, y, Math.sin(angle) * s)
  }

  for (let s = 0; s < SECTIONS; s++) {
    const y0 = s * SEC_H
    const y1 = (s + 1) * SEC_H

    // 4 leg segments
    for (const a of legAngles) {
      scene.add(member(legPos(a, y0), legPos(a, y1), LEG_R, steelMat))
    }

    // X-bracing on 4 faces
    for (let f = 0; f < 4; f++) {
      const a0 = legAngles[f]
      const a1 = legAngles[(f + 1) % 4]
      scene.add(member(legPos(a0, y0), legPos(a1, y1), BRACE_R, steelMat))
      scene.add(member(legPos(a0, y1), legPos(a1, y0), BRACE_R, steelMat))
    }

    // Horizontal ring at bottom of section
    for (let f = 0; f < 4; f++) {
      const a0 = legAngles[f]
      const a1 = legAngles[(f + 1) % 4]
      scene.add(member(legPos(a0, y0), legPos(a1, y0), RING_R, steelMat))
    }
  }

  // Top ring
  for (let f = 0; f < 4; f++) {
    const a0 = legAngles[f]
    const a1 = legAngles[(f + 1) % 4]
    scene.add(member(legPos(a0, TOTAL_H), legPos(a1, TOTAL_H), RING_R, steelMat))
  }

  // Platform at top
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x607080, roughness: 0.3, metalness: 0.8 })
  )
  platform.position.y = TOTAL_H + 0.04
  platform.castShadow = true
  scene.add(platform)

  return TOTAL_H
}

function buildAntennas(scene: THREE.Scene, towerH: number) {
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xdce8f0, roughness: 0.08, metalness: 0.25 })
  const rruMat   = new THREE.MeshStandardMaterial({ color: 0x1a3a6a, roughness: 0.22, metalness: 0.72 })
  const mountMat = new THREE.MeshStandardMaterial({ color: 0x6b7a8a, roughness: 0.3, metalness: 0.85 })
  const ledMat   = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 1.8, roughness: 0, metalness: 0 })

  for (let i = 0; i < 3; i++) {
    const angle   = (i / 3) * Math.PI * 2
    const outward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
    const BOOM_R  = 0.55

    const g = new THREE.Group()

    // Boom arm horizontal
    const boom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.6, 6),
      mountMat
    )
    boom.rotation.z = Math.PI / 2
    boom.position.set(Math.cos(angle) * 0.3, 0, Math.sin(angle) * 0.3)
    boom.rotation.y = -angle
    g.add(boom)

    // LTE panel (slight downtilt ~8°)
    const panel = new THREE.Group()
    const panelBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.8, 0.09), panelMat)
    panelBody.castShadow = true
    panel.add(panelBody)

    // Panel ridge detail
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.6, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xc8d8e8, roughness: 0.1, metalness: 0.2 })
    )
    ridge.position.z = 0.065
    panel.add(ridge)

    panel.position.set(Math.cos(angle) * BOOM_R, 0, Math.sin(angle) * BOOM_R)
    panel.rotation.y = -angle
    panel.rotation.x = THREE.MathUtils.degToRad(8) // downtilt
    g.add(panel)

    // RRU box below panel
    const rru = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.55, 0.14), rruMat)
    rru.position.set(Math.cos(angle) * BOOM_R, -1.2, Math.sin(angle) * BOOM_R)
    rru.rotation.y = -angle
    rru.castShadow = true
    g.add(rru)

    // RRU status LED
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), ledMat)
    led.position.set(
      Math.cos(angle) * (BOOM_R + 0.1),
      -1.0,
      Math.sin(angle) * (BOOM_R + 0.1)
    )
    led.rotation.y = -angle
    g.add(led)

    g.position.set(0, towerH + 0.2, 0)
    scene.add(g)
  }
}

function buildGPS(scene: THREE.Scene, towerH: number) {
  // Mast
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: 0x607080, roughness: 0.3, metalness: 0.8 })
  )
  mast.position.set(0, towerH + 0.35, 0)
  scene.add(mast)

  // GPS dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.15, metalness: 0.1 })
  )
  dome.position.set(0, towerH + 0.62, 0)
  scene.add(dome)

  // Beacon (aviation warning light)
  beaconMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff2200, emissiveIntensity: 4.0, roughness: 0, metalness: 0 })
  )
  beaconMesh.position.set(0, towerH + 0.78, 0)
  scene.add(beaconMesh)

  beaconLight = new THREE.PointLight(0xff2200, 0, 12)
  beaconLight.position.set(0, towerH + 0.78, 0)
  scene.add(beaconLight)
}

function buildBackhaul(scene: THREE.Scene, towerH: number) {
  const dishH  = towerH * 0.60
  const mountMat = new THREE.MeshStandardMaterial({ color: 0x7a8a9a, roughness: 0.28, metalness: 0.82 })
  const dishMat  = new THREE.MeshStandardMaterial({ color: 0xdde8f0, roughness: 0.1, metalness: 0.3, side: THREE.DoubleSide })

  // Arm
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), mountMat)
  arm.rotation.z = Math.PI / 2
  arm.position.set(0.35, dishH, 0)
  scene.add(arm)

  // Dish (parabolic - partial sphere)
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2.2),
    dishMat
  )
  dish.rotation.z = -Math.PI / 2
  dish.rotation.y = -0.4
  dish.position.set(0.72, dishH, 0)
  dish.castShadow = true
  scene.add(dish)

  // Dish rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.015, 8, 32, Math.PI * 2),
    mountMat
  )
  rim.rotation.z = -Math.PI / 2
  rim.rotation.y = -0.4
  rim.position.set(0.72, dishH, 0)
  scene.add(rim)

  // Feed horn
  const feed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.05, 0.2, 8),
    mountMat
  )
  feed.position.set(0.42, dishH, 0)
  scene.add(feed)
}

function buildGroundSite(scene: THREE.Scene) {
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x8a9099, roughness: 0.95, metalness: 0.02 })
  const cabinetMat  = new THREE.MeshStandardMaterial({ color: 0x1e2a36, roughness: 0.18, metalness: 0.80 })
  const powerMat    = new THREE.MeshStandardMaterial({ color: 0x141c24, roughness: 0.20, metalness: 0.78 })
  const fenceMat    = new THREE.MeshStandardMaterial({ color: 0x7a8fa0, roughness: 0.35, metalness: 0.65 })
  const signMat     = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.25 })

  // Concrete pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(7, 0.22, 7), concreteMat)
  pad.position.set(0, -0.11, 0)
  pad.receiveShadow = true
  scene.add(pad)

  // Pad edge detail
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(7.1, 0.06, 7.1),
    new THREE.MeshStandardMaterial({ color: 0x6a7580, roughness: 0.9, metalness: 0.0 })
  )
  edge.position.set(0, 0.08, 0)
  scene.add(edge)

  // BBU cabinet
  const bbu = new THREE.Group()
  const bbuBody = box(0.85, 2.2, 0.55, cabinetMat, 0, 1.1, 0)
  const bbuDoor = box(0.81, 2.0, 0.02, new THREE.MeshStandardMaterial({ color: 0x253545, roughness: 0.15, metalness: 0.85 }), 0, 1.1, 0.29)
  const bbuVent = box(0.65, 0.25, 0.03, new THREE.MeshStandardMaterial({ color: 0x0f1a24, roughness: 0.5 }), 0, 1.95, 0.29)

  bbuLedMat = new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 1.5, roughness: 0, metalness: 0 })
  const bbuLed = box(0.30, 0.04, 0.02, bbuLedMat, 0, 1.45, 0.30)

  const bbuHandle = box(0.04, 0.25, 0.04, new THREE.MeshStandardMaterial({ color: 0x445566, roughness: 0.3, metalness: 0.8 }), 0.3, 1.1, 0.30)
  bbu.add(bbuBody, bbuDoor, bbuVent, bbuLed, bbuHandle)
  bbu.position.set(1.8, 0, 1.2)

  // BBU point light
  const bbuLight = new THREE.PointLight(0x00d4ff, 1.5, 3)
  bbuLight.position.set(1.8, 1.5, 1.7)
  scene.add(bbuLight)
  scene.add(bbu)

  // Power cabinet (rectificadores + baterías)
  const pwr = new THREE.Group()
  pwr.add(box(0.80, 1.9, 0.50, powerMat, 0, 0.95, 0))
  pwr.add(box(0.76, 1.75, 0.02, new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: 0.15, metalness: 0.88 }), 0, 0.95, 0.26))
  const warn = box(0.18, 0.18, 0.02, signMat, 0, 1.1, 0.27)
  pwr.add(warn)
  pwr.position.set(-1.8, 0, 1.2)
  scene.add(pwr)

  // Battery cabinet
  const bat = new THREE.Group()
  bat.add(box(0.70, 1.6, 0.45, powerMat, 0, 0.8, 0))
  bat.add(box(0.66, 1.5, 0.02, new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: 0.15, metalness: 0.88 }), 0, 0.8, 0.235))
  bat.position.set(-1.8, 0, -0.5)
  scene.add(bat)

  // ── Fence perimeter (6×6m, posts + rails) ────────────────────────────────
  const HALF = 3.2
  const postMat = new THREE.MeshStandardMaterial({ color: 0x8090a0, roughness: 0.25, metalness: 0.80 })
  const railMat = new THREE.MeshStandardMaterial({ color: 0x7a8a9a, roughness: 0.30, metalness: 0.72 })

  // Posts at corners and every 2m along each side
  const postPositions: [number, number][] = []
  for (let p = -HALF; p <= HALF; p += 2.1) {
    postPositions.push([p, -HALF])
    postPositions.push([p,  HALF])
    postPositions.push([-HALF, p])
    postPositions.push([ HALF, p])
  }
  // Deduplicate roughly (corners appear twice)
  const seen = new Set<string>()
  for (const [x, z] of postPositions) {
    const key = `${x.toFixed(1)},${z.toFixed(1)}`
    if (seen.has(key)) continue
    seen.add(key)
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), postMat)
    post.position.set(x, 1.1, z)
    post.castShadow = true
    scene.add(post)
  }

  // Horizontal rails on 4 sides at 0.5m, 1.1m, 1.8m height
  const railHeights = [0.5, 1.1, 1.8]
  const sides: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-HALF, 0, -HALF), new THREE.Vector3( HALF, 0, -HALF)],
    [new THREE.Vector3( HALF, 0, -HALF), new THREE.Vector3( HALF, 0,  HALF)],
    [new THREE.Vector3( HALF, 0,  HALF), new THREE.Vector3(-HALF, 0,  HALF)],
    [new THREE.Vector3(-HALF, 0,  HALF), new THREE.Vector3(-HALF, 0, -HALF)],
  ]
  for (const [s, e] of sides) {
    for (const ry of railHeights) {
      const from = s.clone(); from.y = ry
      const to   = e.clone(); to.y   = ry
      // Skip gate gap on south side (index 0), between -1 and 1
      if (s.z === -HALF && e.z === -HALF) {
        // South side — split around gate gap
        const gateFrom = new THREE.Vector3(-0.7, ry, -HALF)
        const gateTo   = new THREE.Vector3( 0.7, ry, -HALF)
        scene.add(member(from, gateFrom, 0.018, railMat, 5))
        scene.add(member(gateTo, to,     0.018, railMat, 5))
      } else {
        scene.add(member(from, to, 0.018, railMat, 5))
      }
    }
  }

  // Gate (two panels, slightly open)
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x8090a0, roughness: 0.3, metalness: 0.75 })
  const gateFrame = (x: number, rot: number) => {
    const g = new THREE.Group()
    g.add(box(0.02, 2.0, 0.6, gateMat, 0, 1.0, 0))
    g.position.set(x, 0, -HALF)
    g.rotation.y = rot
    scene.add(g)
  }
  gateFrame(-0.7, 0.25)
  gateFrame( 0.7, -0.25)

  // Warning sign on gate
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
  )
  sign.position.set(0, 1.4, -HALF - 0.05)
  scene.add(sign)

  // Lightning rod at top of BBU cabinet
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4),
    new THREE.MeshStandardMaterial({ color: 0xc0a020, roughness: 0.2, metalness: 0.95 })
  )
  rod.position.set(1.8, 2.4, 1.2)
  scene.add(rod)
}

// ── Environment ───────────────────────────────────────────────────────────────

function buildEnvironment(scene: THREE.Scene, towerH: number) {
  const asphaltMat  = new THREE.MeshStandardMaterial({ color: 0x0d1520, roughness: 0.94, metalness: 0.02 })
  const markingMat  = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.12 })
  const yellowMat   = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.8, emissive: 0xf5c518, emissiveIntensity: 0.18 })
  const metalDkMat  = new THREE.MeshStandardMaterial({ color: 0x3a4550, roughness: 0.3, metalness: 0.85 })
  const woodMat     = new THREE.MeshStandardMaterial({ color: 0x4a3520, roughness: 0.9, metalness: 0.05 })
  const wireMat     = new THREE.LineBasicMaterial({ color: 0x1e2830, transparent: true, opacity: 0.7 })

  // ── Calle ─────────────────────────────────────────────────────────────────
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 9), asphaltMat)
  road.rotation.x = -Math.PI / 2
  road.position.set(-5, 0.01, -18)
  road.receiveShadow = true
  scene.add(road)

  // Línea central (amarilla punteada)
  for (let i = -38; i < 34; i += 4) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.11), yellowMat)
    dash.rotation.x = -Math.PI / 2
    dash.position.set(i, 0.02, -18)
    scene.add(dash)
  }

  // Líneas de borde (blancas)
  for (const z of [-22, -14]) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.16), markingMat)
    line.rotation.x = -Math.PI / 2
    line.position.set(-5, 0.02, z)
    scene.add(line)
  }

  // Acera frente al sitio
  const sidewalk = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x8a9099, roughness: 0.95, metalness: 0.0 })
  )
  sidewalk.rotation.x = -Math.PI / 2
  sidewalk.position.set(0, 0.03, -14.8)
  scene.add(sidewalk)

  // ── Poste de luz ──────────────────────────────────────────────────────────
  const lightPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 8.5, 7), metalDkMat)
  lightPole.position.set(14, 4.25, -20)
  lightPole.castShadow = true
  scene.add(lightPole)

  scene.add(member(new THREE.Vector3(14, 8.2, -20), new THREE.Vector3(14, 8.5, -17.3), 0.04, metalDkMat, 5))

  const luminaireMat = new THREE.MeshStandardMaterial({ color: 0xffe88a, emissive: 0xffe066, emissiveIntensity: 2.2, roughness: 0, metalness: 0 })
  const lum = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.32), luminaireMat)
  lum.position.set(14, 8.4, -17.1)
  scene.add(lum)

  const lampLight = new THREE.PointLight(0xffe066, 4.0, 24)
  lampLight.position.set(14, 8.3, -17.1)
  lampLight.castShadow = true
  scene.add(lampLight)

  // Segundo poste al otro lado
  const lightPole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 8.5, 7), metalDkMat)
  lightPole2.position.set(-24, 4.25, -20)
  lightPole2.castShadow = true
  scene.add(lightPole2)
  scene.add(member(new THREE.Vector3(-24, 8.2, -20), new THREE.Vector3(-24, 8.5, -17.3), 0.04, metalDkMat, 5))
  const lum2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.32), luminaireMat.clone())
  lum2.position.set(-24, 8.4, -17.1)
  scene.add(lum2)
  const lampLight2 = new THREE.PointLight(0xffe066, 3.5, 22)
  lampLight2.position.set(-24, 8.3, -17.1)
  scene.add(lampLight2)

  // ── Poste de energía eléctrica ────────────────────────────────────────────
  const pwrPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 11, 7), woodMat)
  pwrPole.position.set(-12, 5.5, -23)
  pwrPole.castShadow = true
  scene.add(pwrPole)

  scene.add(member(new THREE.Vector3(-15, 10.5, -23), new THREE.Vector3(-9, 10.5, -23), 0.055, woodMat, 6))

  const transformer = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.65, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x2a3540, roughness: 0.3, metalness: 0.75 })
  )
  transformer.position.set(-12, 8.8, -23)
  transformer.castShadow = true
  scene.add(transformer)

  // Cables eléctricos con catenaria (flecha natural)
  const cableSegs: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-14.5, 10.5, -23), new THREE.Vector3(-4, 5.5, -20)],
    [new THREE.Vector3(-9.5,  10.5, -23), new THREE.Vector3(-1, 5.5, -20)],
  ]
  for (const [from, to] of cableSegs) {
    const mid = from.clone().add(to).multiplyScalar(0.5)
    mid.y -= 1.4
    const pts = new THREE.QuadraticBezierCurve3(from, mid, to).getPoints(22)
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat))
  }

  // ── Conducto soterrado visible ────────────────────────────────────────────
  const conduitMat = new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: 0.8, metalness: 0.35 })
  const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 15), conduitMat)
  conduit.position.set(1.6, 0.045, -11)
  scene.add(conduit)

  const conduitEdge = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.02, 15),
    new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.7, metalness: 0.5 }))
  conduitEdge.position.set(1.6, 0.10, -11)
  scene.add(conduitEdge)

  // ── Edificios ─────────────────────────────────────────────────────────────
  function makeBuilding(
    w: number, h: number, d: number,
    wallColor: number, floors: number, winsPerRow: number, litRatio: number
  ): THREE.Group {
    const g = new THREE.Group()
    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.86, metalness: 0.05 })
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat)
    body.position.y = h / 2
    body.castShadow = true
    body.receiveShadow = true
    g.add(body)

    const floorH = h / floors
    const winW = Math.min(0.85, w / (winsPerRow + 1) * 0.72)
    const winH = Math.min(0.95, floorH * 0.52)
    const winsZ = Math.max(2, Math.round(d / (w / winsPerRow)))

    const faces = [
      { count: winsPerRow, span: w, axis: 'x' as const, off:  d / 2 + 0.02, rotY: 0 },
      { count: winsPerRow, span: w, axis: 'x' as const, off: -(d / 2 + 0.02), rotY: Math.PI },
      { count: winsZ,      span: d, axis: 'z' as const, off:  w / 2 + 0.02, rotY:  Math.PI / 2 },
      { count: winsZ,      span: d, axis: 'z' as const, off: -(w / 2 + 0.02), rotY: -Math.PI / 2 },
    ]

    for (const face of faces) {
      for (let fl = 0; fl < floors; fl++) {
        for (let col = 0; col < face.count; col++) {
          const lit = Math.random() < litRatio
          const winMat = new THREE.MeshStandardMaterial({
            color: lit ? 0xffe8aa : 0x0d1820,
            emissive: lit ? 0xffcc55 : 0x000000,
            emissiveIntensity: lit ? 0.85 : 0,
            roughness: 0, metalness: 0,
          })
          const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), winMat)
          const wy  = floorH * fl + floorH * 0.55
          const pos = -face.span / 2 + face.span / (face.count + 1) * (col + 1)
          if (face.axis === 'x') win.position.set(pos, wy, face.off)
          else                   win.position.set(face.off, wy, pos)
          win.rotation.y = face.rotY
          g.add(win)
        }
      }
    }

    // Parapeto del techo
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.38, d + 0.3),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.82 })
    )).position.y = h + 0.19

    return g
  }

  // Edificio de oficinas (4 pisos)
  const office = makeBuilding(14, 14, 11, 0x1c2d3a, 4, 5, 0.72)
  office.position.set(50, 0, 16)
  office.rotation.y = -0.3
  scene.add(office)

  // Antena de small cell en rooftop del edificio de oficinas
  const roofAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6),
    new THREE.MeshStandardMaterial({ color: 0xaabbcc, roughness: 0.2, metalness: 0.9 }))
  roofAnt.position.set(50, 15.25, 16)
  scene.add(roofAnt)
  const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff2200, emissiveIntensity: 2.0 }))
  roofBeacon.position.set(50, 16.6, 16)
  scene.add(roofBeacon)

  // Bodega 1
  const wh1 = makeBuilding(20, 7, 14, 0x29201a, 1, 4, 0.28)
  wh1.position.set(-40, 0, 36)
  wh1.rotation.y = 0.2
  scene.add(wh1)

  // Bodega 2
  const wh2 = makeBuilding(16, 6.5, 12, 0x1e1a14, 1, 3, 0.22)
  wh2.position.set(34, 0, -44)
  wh2.rotation.y = -0.5
  scene.add(wh2)

  // Edificio residencial (3 pisos)
  const res = makeBuilding(10, 10, 10, 0x24201c, 3, 3, 0.68)
  res.position.set(-44, 0, -30)
  res.rotation.y = 0.6
  scene.add(res)

  // ── Sectores de cobertura (plano de suelo) ────────────────────────────────
  const sectorHues = [0x22d3ee, 0x06b6d4, 0x0891b2]
  for (let i = 0; i < 3; i++) {
    const start = (i / 3) * Math.PI * 2 - Math.PI / 3
    const end   = start + (Math.PI * 2) / 3
    const R     = 33
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    for (let s = 0; s <= 28; s++) {
      const a = THREE.MathUtils.lerp(start, end, s / 28)
      shape.lineTo(Math.cos(a) * R, Math.sin(a) * R)
    }
    shape.lineTo(0, 0)

    const sectorMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshBasicMaterial({ color: sectorHues[i], transparent: true, opacity: 0.07, side: THREE.DoubleSide })
    )
    sectorMesh.rotation.x = -Math.PI / 2
    sectorMesh.position.y = 0.08
    scene.add(sectorMesh)

    // Líneas de límite del sector
    for (const angle of [start, end]) {
      const lGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(Math.cos(angle) * R, 0.1, Math.sin(angle) * R),
      ])
      scene.add(new THREE.Line(lGeo,
        new THREE.LineBasicMaterial({ color: sectorHues[i], transparent: true, opacity: 0.22 })
      ))
    }
  }

  // ── Beam del backhaul hacia el horizonte ──────────────────────────────────
  const bhCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.72, towerH * 0.60, 0),
    new THREE.Vector3(14,   towerH * 0.60 + 1.5, 0),
    new THREE.Vector3(40,   towerH * 0.60 + 5,   0),
    new THREE.Vector3(80,   towerH * 0.60 + 12,  0),
  ])
  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(bhCurve.getPoints(50)),
    new THREE.LineBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.38 })
  ))

  // Partículas animadas en el beam del backhaul
  const bhParts: { mesh: THREE.Mesh; t: number }[] = []
  for (let i = 0; i < 3; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xf472b6, emissiveIntensity: 3.0, roughness: 0, metalness: 0 })
    )
    scene.add(mesh)
    bhParts.push({ mesh, t: i / 3 })
  }

  return { bhCurve, bhParts }
}

// ── Main ──────────────────────────────────────────────────────────────────────

onMounted(async () => {
  await nextTick()

  const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
  const { OrbitControls }   = await import('three/examples/jsm/controls/OrbitControls.js')

  const el = container.value!
  const w = el.clientWidth  || el.offsetWidth  || 900
  const h = el.clientHeight || el.offsetHeight || 480
  if (!w || !h) return

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x060a10)
  scene.fog = new THREE.FogExp2(0x060a10, 0.012)

  const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 300)
  camera.position.set(32, 26, 32)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.4
  el.appendChild(renderer.domElement)

  // PBR environment
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  pmrem.dispose()

  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x06101a, roughness: 0.95, metalness: 0.0 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.01
  ground.receiveShadow = true
  scene.add(ground)

  // Subtle grid
  const grid = new THREE.GridHelper(80, 40, 0x0c1a28, 0x080f18)
  grid.position.y = 0.005
  scene.add(grid)

  // Build all parts
  const towerH = buildTower(scene)
  buildAntennas(scene, towerH)
  buildGPS(scene, towerH)
  buildBackhaul(scene, towerH)
  buildGroundSite(scene)
  const { bhCurve, bhParts } = buildEnvironment(scene, towerH)

  // Lighting
  scene.add(new THREE.AmbientLight(0x1a2a3a, 0.5))

  const sun = new THREE.DirectionalLight(0xb8d0ee, 2.8)
  sun.position.set(15, 35, 20)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.near = 0.5
  sun.shadow.camera.far  = 120
  sun.shadow.camera.left = sun.shadow.camera.bottom = -30
  sun.shadow.camera.right = sun.shadow.camera.top   =  30
  scene.add(sun)

  // Rim light — blue from back
  const rim = new THREE.DirectionalLight(0x2244aa, 1.4)
  rim.position.set(-20, 15, -20)
  scene.add(rim)

  // Ground bounce
  const bounce = new THREE.HemisphereLight(0x0a1a2a, 0x040810, 0.4)
  scene.add(bounce)

  // OrbitControls
  controls = new OrbitControls(camera, el)
  controls.enableDamping  = true
  controls.dampingFactor  = 0.06
  controls.minDistance    = 6
  controls.maxDistance    = 90
  controls.maxPolarAngle  = Math.PI * 0.88
  controls.target.set(0, 18, 0)
  controls.update()

  // Post-processing
  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 1.1, 0.55, 0.12))

  // Animate
  const animate = () => {
    animId = requestAnimationFrame(animate)
    controls.update()

    // Aviation beacon — double flash cada ~2s
    const phase = (Date.now() % 2000) / 2000
    let intensity = 0
    if      (phase < 0.06) intensity = phase / 0.06
    else if (phase < 0.12) intensity = (0.12 - phase) / 0.06
    else if (phase < 0.18) intensity = (phase - 0.12) / 0.06
    else if (phase < 0.24) intensity = (0.24 - phase) / 0.06
    ;(beaconMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.0 + intensity * 4.0
    beaconLight.intensity = intensity * 6.0

    // BBU LED pulse suave
    const bbuPulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.002)
    bbuLedMat.emissiveIntensity = 0.8 + bbuPulse * 0.8

    // Partículas del beam backhaul
    const bhT = (Date.now() % 3000) / 3000
    bhParts.forEach((p, i) => {
      const t = (bhT + i / bhParts.length) % 1
      p.mesh.position.copy(bhCurve.getPoint(t))
      ;(p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(t * Math.PI) * 3.0
    })

    composer.render()
  }
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  controls?.dispose()
  composer?.dispose()
  renderer?.dispose()
})
</script>
