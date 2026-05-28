# teaching-future

> Kit de presentaciones 3D interactivas para educadores de tecnología que hacen stream — porque enseñar con diapositivas estáticas ya no es suficiente.

Construido con **Slidev + Three.js + Motion Canvas**, diseñado para correr en OBS como Browser Source. El alumno entiende porque *ve* el concepto moverse — no porque lo leyó.

---

## ¿Qué incluye?

### Módulo 4G / LTE — listo para usar

| Componente | Descripción |
|---|---|
| `Tower4GModel` | Torre 4G fotorrealista de 45m con entorno urbano — edificios, calle, cobertura sectorial, beam backhaul |
| `Tower4G` | Torre interactiva con 8 componentes navegables — la cámara vuela a cada subsistema mientras el alumno explora |
| `HandoverLTE` | Handover entre dos eNBs en tiempo real — RSRP en dBm, barras de señal, Evento A3, X2 interface |

### Componentes generales

| Componente | Descripción |
|---|---|
| `Globe3D` | Globo terráqueo con arcos y partículas viajando entre ciudades |
| `Scene3D` | Nodos orbitando — útil para diagramas de arquitectura |
| `NetworkDiagram` | Topología de red con avance automático |
| `TcpIpStack` | Stack TCP/IP animado capa por capa |
| `PacketFlow` | Paquete viajando por la red en tiempo real |
| `OsiEncapsulation` | Modelo OSI con encapsulación visual |
| `NetworkTimeline` | Timeline de eventos de red |

### Stack técnico

| Herramienta | Rol |
|---|---|
| [Slidev](https://sli.dev/) ^0.49 | Motor de slides en Markdown + Vue — corre como web app |
| [Three.js](https://threejs.org/) ^0.165 | Escenas 3D con PBR, bloom, RoomEnvironment y OrbitControls |
| [Motion Canvas](https://motioncanvas.io/) ^3.15 | Animaciones programáticas exportadas como MP4 |
| [OBS Studio](https://obsproject.com/) | Browser Source apuntando a `localhost:3030` |

---

## Instalación

**Requisitos:** Node.js v18+, npm v9+

```bash
# 1. Clona o usa este template
git clone https://github.com/tu-usuario/teaching-future.git
cd teaching-future

# 2. Instala todas las dependencias (raíz + paquetes)
npm install && npm run setup

# 3. Levanta las presentaciones
npm run slides
# → http://localhost:3030
```

---

## Uso con OBS

1. Corre `npm run slides`
2. En OBS → **Fuentes** → **Navegador (Browser Source)**
3. URL: `http://localhost:3030` · Ancho: `1920` · Alto: `1080` · FPS: `60`
4. Activa **"Interact"** para poder hacer clic en los componentes 3D durante el stream

> Los componentes 3D usan WebGL. Si ves drops de FPS, reduce el Browser Source a 1280×720.

---

## Cómo crear tu propio módulo

Cada módulo educativo sigue el mismo patrón de 6 slides:

```
1. Portada del módulo
2. Slide de concepto  ← explica el "qué" y el "por qué"
3. Componente 3D      ← la simulación ocupa el 90% del slide
4. Conceptos clave    ← definiciones con tarjetas
5. Segundo 3D         ← (si aplica)
6. Cierre             ← resumen con checklist de lo aprendido
```

### Crear un componente 3D nuevo

```typescript
// packages/slides/components/MiConcepto.vue
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import * as THREE from 'three'

onMounted(async () => {
  await nextTick()  // ← siempre primero

  const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js')
  const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js')
  const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js')
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')

  // ... tu escena aquí
})
```

> ⚠️ **Importante:** No crear `vite.config.ts` en `packages/slides/` — rompe el router de Slidev.
> Siempre usar dynamic imports para `three/examples/jsm/` — los static imports fallan en SSR.

### Usar el componente en un slide

```markdown
---
layout: center
---

# Mi concepto

<MiConcepto />
```

---

## Estructura del proyecto

```
teaching-future/
├── packages/
│   ├── slides/
│   │   ├── slides.md              ← archivo principal de slides
│   │   ├── components/            ← componentes Vue + Three.js
│   │   │   ├── Tower4GModel.vue   ← torre fotorrealista con entorno
│   │   │   ├── Tower4G.vue        ← torre interactiva educativa
│   │   │   ├── HandoverLTE.vue    ← handover con RSRP en tiempo real
│   │   │   ├── Globe3D.vue
│   │   │   ├── Scene3D.vue
│   │   │   └── ...
│   │   └── public/                ← recursos estáticos (modelos GLB, texturas)
│   └── animations/
│       └── src/scenes/            ← escenas Motion Canvas (.tsx)
├── docs/
│   ├── guia-inicio.md
│   ├── integracion-obs.md
│   └── crear-animaciones.md
├── CLAUDE.md                      ← contexto del proyecto para Claude Code
├── CONTRIBUTING.md
└── package.json
```

---

## Scripts disponibles

```bash
npm run slides      # Slidev en localhost:3030
npm run animations  # Motion Canvas en localhost:9000
npm run setup       # Instala dependencias de todos los paquetes
```

---

## Módulos planificados

| Módulo | Componentes | Estado |
|---|---|---|
| **4G / LTE** | Tower4GModel, Tower4G, HandoverLTE | ✅ Completo |
| **CCNA — OSI** | OsiEncapsulation | 🔧 En progreso |
| **CCNA — TCP/IP** | TcpIpStack, PacketFlow | 🔧 En progreso |
| **CCNA — Subnetting** | SubnettingVisual | 📋 Planificado |
| **CCNA — STP** | SpanningTree | 📋 Planificado |
| **CCNA — OSPF** | OSPFRouting | 📋 Planificado |

---

## Contribuir

¿Eres educador de tecnología y quieres agregar tu propio módulo? Lee [CONTRIBUTING.md](CONTRIBUTING.md).

Ideas bienvenidas:
- Nuevos componentes 3D (BGP, MPLS, Docker networking, Kubernetes...)
- Animaciones de Motion Canvas
- Módulos completos para otras tecnologías

---

## Documentación

- [Guía de inicio rápido](docs/guia-inicio.md)
- [Integración con OBS](docs/integracion-obs.md)
- [Crear animaciones](docs/crear-animaciones.md)

---

## Licencia

[MIT](LICENSE) — libre para usar, modificar y compartir. Si lo usas en tu canal, una mención siempre se agradece.

---

*Construido para la comunidad hispanohablante de educadores de tecnología.*
*Inspirado en 3Blue1Brown, Fireship, y todos los que creen que enseñar bien es un arte.*
