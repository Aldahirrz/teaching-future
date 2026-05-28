# Guía de inicio rápido

De cero a presentación 3D corriendo en OBS en menos de 10 minutos.

---

## 1. Instalación

```bash
git clone https://github.com/tu-usuario/teaching-future.git
cd teaching-future
npm install && npm run setup
```

---

## 2. Levantar las presentaciones

```bash
npm run slides
# → http://localhost:3030
```

Verás el módulo demo completo de 4G/LTE con 7 slides:

| Slide | Contenido |
|---|---|
| 1 | Torre 4G fotorrealista — modelo 3D con entorno urbano |
| 2 | Concepto: arquitectura de la torre (texto + diagrama) |
| 3 | Torre 4G interactiva — explora los 8 subsistemas |
| 4 | Concepto: RSRP, Evento A3, X2 interface |
| 5 | Handover LTE — RSRP en tiempo real + Evento A3 |
| 6 | Cierre — resumen de conceptos aprendidos |

---

## 3. Conectar a OBS

1. En OBS → **Fuentes (+)** → **Navegador**
2. Configura:
   - URL: `http://localhost:3030`
   - Ancho: `1920` · Alto: `1080` · FPS: `60`
   - ✅ Actualizar al activarse
3. Activa **"Interact"** para controlar los slides desde OBS

Navega con `→` / `←` del teclado.

---

## 4. Crear tu propio módulo

### Paso 1 — Crea tus slides en `packages/slides/slides.md`

Sigue el patrón de 6 slides:

```markdown
---
layout: center
class: text-center
---

# Módulo X — Título

---
layout: two-cols
---

# El concepto

Explicación del "qué" y el "por qué"...

::right::

Flujo o diagrama en texto

---
layout: center
---

<div class="text-center mb-2">
  <h1>Mi Componente 3D</h1>
  <p class="text-slate-500 text-xs">Instrucción breve</p>
</div>

<MiComponente />

---

# Conceptos clave

<div class="grid grid-cols-3 gap-4 mt-5">
  <!-- tarjetas de definición -->
</div>

---
layout: center
class: text-center
---

# ¿Qué aprendiste?

<!-- checklist de conceptos -->
```

### Paso 2 — Crea el componente 3D

```typescript
// packages/slides/components/MiConcepto.vue
<template>
  <div ref="container" class="w-full h-[400px] rounded-xl overflow-hidden" />
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer
let composer: any
let animId: number

onMounted(async () => {
  await nextTick()  // ← SIEMPRE primero

  const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')

  const el = container.value!
  const w = el.clientWidth  || el.offsetWidth  || 800
  const h = el.clientHeight || el.offsetHeight || 400
  if (!w || !h) return

  const scene  = new THREE.Scene()
  scene.background = new THREE.Color(0x060a10)

  const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 200)
  camera.position.set(0, 5, 10)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.35
  el.appendChild(renderer.domElement)

  // PBR environment — reflexiones realistas
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  pmrem.dispose()

  // Tu escena aquí...

  // Post-processing
  composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 1.2, 0.6, 0.1))

  const animate = () => {
    animId = requestAnimationFrame(animate)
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
```

### Paso 3 — Úsalo en el slide

```markdown
<MiConcepto />
```

Slidev auto-registra todos los componentes en `packages/slides/components/`.

---

## Reglas importantes

| ❌ No hacer | ✅ Hacer |
|---|---|
| `import { X } from 'three/examples/jsm/...'` (static) | `await import('three/examples/jsm/...')` dentro de `onMounted` |
| Crear `vite.config.ts` en `packages/slides/` | Usar la configuración por defecto de Slidev |
| Acceder a `clientWidth` antes de `nextTick()` | Siempre `await nextTick()` al inicio de `onMounted` |

---

## Paleta de colores por dominio

| Dominio | Color primario | Color secundario |
|---|---|---|
| 4G / LTE | `#22d3ee` (cyan) | `#a78bfa` (violeta) |
| CCNA / routing | `#34d399` (verde) | `#60a5fa` (azul) |
| TCP/IP | `#f97316` (naranja) | `#38bdf8` (azul claro) |
| Seguridad | `#f87171` (rojo) | `#fbbf24` (amarillo) |

---

## Más recursos

- [Integración con OBS](integracion-obs.md)
- [Crear animaciones con Motion Canvas](crear-animaciones.md)
- [Documentación de Slidev](https://sli.dev)
- [Documentación de Three.js](https://threejs.org/docs)
