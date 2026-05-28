# Tu objetivo — Plataforma educativa 3D interactiva

> "Quiero salir de lo tradicional y estático" — no enseñar con diapositivas. Quieres que tu alumno **sienta que está dentro del concepto**, viendo cómo funciona una red 4G como si fuera real, entendiendo un protocolo porque lo vio moverse, no porque lo leyó.

---

## El objetivo central

Crear una **plataforma educativa propia** donde enseñas tecnología (redes, 4G, protocolos, cloud) a tu comunidad a través de **presentaciones 3D interactivas y fotorrealistas** — no slides estáticos — transmitiendo en streaming, donde la simulación visual reemplaza a la pizarra.

---

## Los 3 pilares

### 1. Visualización 3D como método de enseñanza
No usar 3D como decoración — usarlo para que conceptos abstractos (una señal RF, un handover, un paquete TCP viajando por la red) sean **visibles y comprensibles**. El alumno entiende porque lo ve simulado, no porque lo memorizó.

### 2. Streaming a tu comunidad como canal educativo
Las presentaciones no son para exportar como PDF — son para correr en vivo en OBS mientras explicas. La comunidad ve la simulación en tiempo real, interactúa, hace preguntas. Tú eres el profesor, el 3D es el laboratorio.

### 3. Un sistema propio, no una herramienta de terceros
No quieres usar PowerPoint ni Canva ni Prezi. Estás construyendo tu propio motor de presentaciones con **Slidev + Three.js + Motion Canvas** — un stack que tú controlas y que nadie más tiene igual.

---

## Stack técnico — elegido y validado

### Presentaciones — `packages/slides`

| Herramienta | Versión | Rol |
|---|---|---|
| **Slidev** | ^0.49.0 | Motor de presentaciones — slides en Markdown, corre como web app, se abre en OBS como Browser Source |
| **Vue 3** | incluido | Componentes interactivos embebidos en cada slide |
| **Three.js** | ^0.165.0 | Escenas 3D en vivo — versión moderna con todos los addons disponibles |
| **TypeScript** | incluido | Tipado en los componentes Vue |

### Animaciones — `packages/animations`

| Herramienta | Versión | Rol |
|---|---|---|
| **Motion Canvas** | ^3.15.0 | Animaciones programáticas tipo 3Blue1Brown — exporta MP4 |
| **Vite** | ^5.0.0 | Dev server con hot-reload |
| **TypeScript** | ^5.0.0 | Lenguaje principal de las escenas |

### Lo que le falta — agregar para máxima calidad

| Qué | Por qué |
|---|---|
| **Blender** (free) | Modelar assets reales → exportar `.glb` → cargar con `GLTFLoader`. Esto convierte "3D de código" en fotorrealismo real |
| **GSAP** | Sincronizar animaciones de cámara con el ritmo de los slides — la cámara se mueve cuando tú avanzas |
| **EffectComposer + UnrealBloomPass** | Post-procesado: bloom en señales y luces, elimina el look plástico |
| **RoomEnvironment** | Mapa de entorno para reflexiones PBR realistas |
| **Sketchfab / Fab.com** | Assets 3D listos si no quieres modelar desde cero |

```ts
// En Scene3D.vue — Three.js 0.165, addons habilitados
import { OrbitControls }   from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader }       from 'three/addons/loaders/GLTFLoader.js'
import { EffectComposer }   from 'three/addons/postprocessing/EffectComposer.js'
import { UnrealBloomPass }  from 'three/addons/postprocessing/UnrealBloomPass.js'
import { RoomEnvironment }  from 'three/addons/environments/RoomEnvironment.js'
```

---

## Arquitectura del sistema

```
Slides (Slidev + Vue)
  └── componentes .vue usan Three.js 0.165 (WebGL en el browser)
        Scene3D.vue         → escena base reutilizable con OrbitControls + bloom
        Globe3D.vue         → globo interactivo con arcos y partículas
        NetworkDiagram.vue  → topología de red animada
        PacketFlow.vue      → paquetes viajando por la red en tiempo real
        TcpIpStack.vue      → stack de protocolos 3D interactivo

Animaciones (Motion Canvas)
  └── escenas .tsx exportadas como MP4
        handover-lte.tsx    → animación del handover entre celdas
        tcp-flow.tsx        → flujo TCP/IP explicado visualmente
        bubble-sort.tsx     → algoritmos (ya existe)

Assets (Blender → .glb)
  └── modelos fotorrealistas cargados con GLTFLoader
        torre-4g.glb        → estación base con antenas PBR
        enodeb.glb          → interior del eNodeB
        ciudad.glb          → entorno urbano de contexto
```

---

## Dónde estás ahora — roadmap

### ✅ Fase 1 — Visión y metodología
Entiendes por qué la educación 3D interactiva supera a lo tradicional. Conoces los pilares: atención, simulación, personalización, streaming.

### ✅ Fase 2 — Stack técnico elegido
Slidev + Vue 3 + Three.js 0.165 + Motion Canvas + TypeScript. Sólido, moderno, escalable.

### ▶ Fase 3 — Primer módulo completo ← **estás aquí**
Construir el primer módulo educativo end-to-end:
- Tema elegido (ej. torre 4G, handover LTE, TCP/IP)
- Slides en Slidev con Markdown
- Componente Vue + Three.js 0.165 con addons activados
- Animación en Motion Canvas para la parte más compleja
- Todo corriendo en OBS para el stream

### ⬜ Fase 4 — Fotorrealismo con assets reales
Integrar Blender → `.glb` → `GLTFLoader` + `RoomEnvironment` + `UnrealBloomPass`. El 3D deja de verse como código y empieza a verse como simulación real.

### ⬜ Fase 5 — Streaming a tu comunidad
OBS + Browser Source apuntando a Slidev en `localhost:3030`. La comunidad ve las simulaciones en vivo mientras explicas. Diferenciador total frente a otros canales tech.

### ⬜ Fase 6 — Plataforma y monetización
Cursos, membresías, workshops en vivo. Tu stack propio se convierte en ventaja competitiva — nadie más enseña tecnología así en español.

---

## Por qué este proyecto es diferente

La diferencia con lo que existe hoy en YouTube o Udemy: cuando alguien aprende sobre handover LTE contigo, no lee texto en una pantalla — ve los dos nodos eNB negociando en 3D, observa cómo la señal RSRP cambia mientras el dispositivo se mueve, entiende el evento A3 porque lo vio dispararse visualmente.

**Eso no lo hace nadie más en el ecosistema educativo de habla hispana sobre tecnología.**

---

## Próximos pasos concretos

1. **Activar addons de Three.js 0.165** en `Scene3D.vue` — OrbitControls, RoomEnvironment, UnrealBloomPass
2. **Elegir el primer módulo** — ¿torre 4G, handover LTE, TCP/IP, routing BGP?
3. **Instalar Blender** y modelar el primer asset `.glb`
4. **Configurar OBS** con Browser Source apuntando a Slidev
5. **Primer stream** a tu comunidad con el módulo completo

---

*Generado en conversación con Claude — Mayo 2026*
