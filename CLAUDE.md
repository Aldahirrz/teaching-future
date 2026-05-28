# teaching-future — contexto para Claude

## Visión y objetivo del usuario

Educador de tecnología (redes, 4G, protocolos, cloud) que enseña a su comunidad hispanohablante a través de **streaming con simulaciones 3D interactivas** — no slides estáticos. El alumno entiende porque *ve* el concepto moverse, no porque lo leyó.

**3 pilares:**
1. Visualización 3D como método de enseñanza (no decoración)
2. Streaming en vivo via OBS + Browser Source
3. Stack propio (Slidev + Three.js + Motion Canvas) — diferenciador único en español

**Roadmap:**
- ✅ Fase 1 — Visión y metodología
- ✅ Fase 2 — Stack técnico elegido
- ✅ Fase 3 — Primer módulo completo (Torre 4G + Handover LTE)
- ▶ **Fase 4 — Modelos 3D reales** ← estamos aquí
- ⬜ Fase 5 — Streaming a la comunidad
- ⬜ Fase 6 — Cursos / monetización

---

## Stack

| Paquete | Herramienta | Versión | Rol |
|---|---|---|---|
| `packages/slides` | Slidev | ^0.49 | Presentaciones en Markdown + Vue, corre en localhost:3030 |
| `packages/slides` | Three.js | ^0.165 | Escenas 3D interactivas embebidas en componentes Vue |
| `packages/slides` | Vue 3 + TypeScript | — | Componentes de los slides |
| `packages/animations` | Motion Canvas | ^3.15 | Animaciones exportadas como MP4 |

## Comandos

```bash
npm run slides      # Slidev en localhost:3030
npm run animations  # Motion Canvas en localhost:9000
npm run setup       # Instala dependencias de todos los paquetes
```

---

## Patrón de módulo educativo

Cada módulo (4G, CCNA, TCP/IP, etc.) sigue exactamente esta estructura de slides:

```
1. PORTADA DEL MÓDULO
   Título + subtítulo + instrucción de navegación

2. SLIDE DE CONCEPTO (antes del 3D)
   - ¿Qué es esto?
   - ¿Por qué importa?
   - Flujo o diagrama en texto
   - "El siguiente slide tiene la simulación"

3. SLIDE 3D INTERACTIVO
   - Título pequeño + instrucción breve (1 línea)
   - Componente Vue con Three.js ocupa el 90% del espacio

4. SLIDE DE CONCEPTOS CLAVE (antes del segundo 3D, si aplica)
   - Grid 3 columnas con tarjetas de definición
   - Cada tarjeta: nombre, descripción, dato técnico

5. SEGUNDO SLIDE 3D INTERACTIVO (si aplica)
   - Mismo patrón que #3

6. CIERRE DEL MÓDULO
   - "¿Qué aprendiste hoy?"
   - Checklist con los 4 conceptos clave
   - Preview del próximo módulo
```

### Reglas del patrón

- **Nunca poner el 3D sin contexto** — siempre hay un slide de concepto antes
- **El texto en el slide 3D es mínimo** — solo título + 1 línea de instrucción
- **El cierre refuerza** — los conceptos del cierre deben coincidir con lo que el 3D mostró
- **Colores consistentes por dominio:**
  - 4G / LTE: cyan `#22d3ee` + violeta `#a78bfa`
  - CCNA / routing: verde `#34d399` + azul `#60a5fa`
  - TCP/IP: naranja `#f97316` + azul `#38bdf8`

---

## Componentes Vue disponibles

Todos en `packages/slides/components/`:

| Componente | Módulo | Descripción |
|---|---|---|
| `Tower4G.vue` | 4G/LTE | Torre 4G con 8 componentes navegables, cámara animada, flujo de señal UE→RF→CPRI→Backhaul |
| `HandoverLTE.vue` | 4G/LTE | Handover entre dos eNBs — RSRP en tiempo real, Evento A3, X2 interface |
| `Globe3D.vue` | General | Globo terráqueo con arcos y partículas viajando entre ciudades |
| `Scene3D.vue` | General | Nodo central con satélites orbitando |
| `NetworkDiagram.vue` | CCNA | Diagrama de red con avance automático (Vue/CSS, sin Three.js) |
| `NetworkTimeline.vue` | CCNA | Timeline de eventos de red |
| `TcpIpStack.vue` | CCNA | Stack TCP/IP animado |
| `PacketFlow.vue` | CCNA | Flujo de paquetes |
| `OsiEncapsulation.vue` | CCNA | Modelo OSI con encapsulación |

---

## Reglas técnicas críticas

- **NO crear `vite.config.ts` en `packages/slides/`** — rompe el router de Slidev
- **NO usar static imports para `three/examples/jsm/`** — fallan en SSR de Slidev
- **SÍ usar dynamic imports dentro de `onMounted(async)`** — patrón obligatorio
- **SÍ agregar `await nextTick()` al inicio de `onMounted`** — evita canvas con dimensiones 0
- Three.js está hoisted en el `node_modules` raíz (npm workspaces)

## Patrón correcto para componentes Three.js

```typescript
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

onMounted(async () => {
  await nextTick()  // ← SIEMPRE primero

  const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')

  const el = container.value!
  const w = el.clientWidth  || el.offsetWidth  || 800
  const h = el.clientHeight || el.offsetHeight || 400
  if (!w || !h) return  // ← SIEMPRE validar dimensiones

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.35
  el.appendChild(renderer.domElement)

  // RoomEnvironment — reflexiones PBR realistas
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  pmrem.dispose()

  // Bloom
  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 1.2, 0.6, 0.1))
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  composer?.dispose()
  renderer?.dispose()
})
```

## Parámetros de bloom actuales

| Componente | strength | radius | threshold | exposure |
|---|---|---|---|---|
| `Tower4G.vue` | 1.2 | 0.6 | 0.12 | 1.4 |
| `HandoverLTE.vue` | 1.3 | 0.65 | 0.1 | 1.35 |
| `Globe3D.vue` | 1.2 | 0.6 | 0.05 | 1.0 |
| `Scene3D.vue` | 0.8 | 0.4 | 0.15 | 1.0 |

## Materiales metálicos estándar

```typescript
// Estructura metálica (acero galvanizado)
new THREE.MeshStandardMaterial({ color: 0x8899aa, roughness: 0.2, metalness: 0.9 })

// Paneles de antena (composite/plástico)
new THREE.MeshStandardMaterial({ color: 0xdde3ed, roughness: 0.1, metalness: 0.35 })

// Gabinetes/cabinas (acero pintado)
new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.8 })

// LEDs / indicadores (emissive)
new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 1.5, roughness: 0, metalness: 0 })
```

---

## Módulos planificados

| Módulo | Componentes clave | Estado |
|---|---|---|
| **4G / LTE** | Tower4G, HandoverLTE | ✅ Completo |
| **CCNA — OSI** | OsiEncapsulation (existente) | ⬜ Pendiente narración |
| **CCNA — TCP/IP** | TcpIpStack, PacketFlow (existentes) | ⬜ Pendiente narración |
| **CCNA — Subnetting** | Nuevo componente | ⬜ Por construir |
| **CCNA — STP** | Nuevo componente | ⬜ Por construir |
| **CCNA — OSPF** | Nuevo componente | ⬜ Por construir |
