---
theme: default
background: '#0f0f1a'
class: text-center
highlighter: shiki
lineNumbers: true
colorSchema: dark
transition: slide-left
title: Evolución de las Redes de Computadoras
---

# Evolución de las Redes de Computadoras

De 4 nodos universitarios a 5,000 millones de personas conectadas

<div class="pt-8 text-slate-400 text-sm">
  Presiona <kbd class="border border-slate-600 rounded px-1.5 py-0.5">→</kbd> para avanzar
</div>

---
layout: center
---

# ¿Por qué importa la historia de las redes?

<div class="grid grid-cols-3 gap-6 mt-8 text-center">
  <div class="p-4 rounded-xl border border-indigo-900 bg-slate-900/50">
    <div class="text-4xl mb-2">🤔</div>
    <div class="text-indigo-400 font-bold">Entender el diseño</div>
    <div class="text-slate-400 text-sm mt-1">Cada protocolo resuelve un problema real que existió</div>
  </div>
  <div class="p-4 rounded-xl border border-indigo-900 bg-slate-900/50">
    <div class="text-4xl mb-2">🐛</div>
    <div class="text-indigo-400 font-bold">Debuggear mejor</div>
    <div class="text-slate-400 text-sm mt-1">Conocer las capas ayuda a localizar fallos rápido</div>
  </div>
  <div class="p-4 rounded-xl border border-indigo-900 bg-slate-900/50">
    <div class="text-4xl mb-2">🔮</div>
    <div class="text-indigo-400 font-bold">Predecir el futuro</div>
    <div class="text-slate-400 text-sm mt-1">Los patrones de evolución se repiten</div>
  </div>
</div>

---
layout: center
---

# La línea del tiempo

<NetworkTimeline />

---
layout: two-cols
---

# 1969 — ARPANET

El **Departamento de Defensa de EE.UU.** quería una red que sobreviviera un ataque nuclear.

La solución: **packet switching** — dividir los datos en paquetes que toman rutas distintas.

```
29 Oct 1969 — Primer mensaje de la historia:

UCLA → SRI (Stanford)

Querían enviar: "LOGIN"
Lograron enviar: "LO"
...y el sistema colapsó.
```

<div class="mt-4 text-slate-400 text-sm">
  Ese "LO" accidental es el <strong class="text-indigo-400">"Hola Mundo"</strong> de las redes.
</div>

::right::

<div class="pl-8 pt-4">
  <div class="p-4 rounded-xl border border-slate-700 bg-slate-900/50 text-sm font-mono">
    <div class="text-slate-500 mb-3">// Red ARPANET original</div>
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <span class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">UCLA</span>
        <span class="text-slate-500">──────</span>
        <span class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">SRI</span>
      </div>
      <div class="pl-4 text-slate-500">│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│</div>
      <div class="flex items-center gap-2">
        <span class="w-8 h-8 rounded-full bg-indigo-800 flex items-center justify-center text-xs font-bold">UCSB</span>
        <span class="text-slate-500">──────</span>
        <span class="w-8 h-8 rounded-full bg-indigo-800 flex items-center justify-center text-xs font-bold">Utah</span>
      </div>
    </div>
    <div class="mt-3 text-slate-500">4 nodos · 56 Kbps · IMP routers</div>
  </div>

  <div class="mt-4 p-3 rounded-lg bg-amber-900/20 border border-amber-800/40 text-xs text-amber-300">
    💡 <strong>Dato clave:</strong> La red fue diseñada para ser <em>descentralizada</em> — ningún nodo es indispensable.
    Ese principio sigue siendo la base de Internet hoy.
  </div>
</div>

---
layout: two-cols
---

# 1983 — El día que cambió todo

El **"Flag Day"**: 1 de enero de 1983.

Toda ARPANET migró de NCP a **TCP/IP** en un solo día. Sin compatibilidad hacia atrás.

TCP/IP dividió el problema en dos:

- **IP** → ¿Cómo llego de A a B? (enrutamiento)
- **TCP** → ¿Llegaron todos los paquetes? (confiabilidad)

```python {1-4|6-10|all}
# Así funciona TCP en pseudocódigo

# 1. Three-way handshake
cliente → servidor: SYN
servidor → cliente: SYN-ACK
cliente → servidor: ACK  # conexión establecida

# 2. Transferencia
cliente → servidor: DATA [seq=1]
servidor → cliente: ACK  [ack=2]
cliente → servidor: DATA [seq=2]
```

::right::

<div class="pl-8 pt-2">

### ¿Por qué dos protocolos?

<div class="flex flex-col gap-2 mt-3 text-sm">
  <div class="p-3 rounded-lg bg-green-900/30 border border-green-800/50">
    <strong class="text-green-400">TCP (confiable)</strong>
    <div class="text-slate-400 text-xs mt-1">Web, email, archivos — no puedes perder datos</div>
  </div>
  <div class="p-3 rounded-lg bg-blue-900/30 border border-blue-800/50">
    <strong class="text-blue-400">UDP (rápido)</strong>
    <div class="text-slate-400 text-xs mt-1">Video en vivo, gaming, DNS — preferís velocidad a perfección</div>
  </div>
</div>

<div class="mt-4 p-3 rounded-lg bg-amber-900/20 border border-amber-800/40 text-xs text-amber-300">
  💡 <strong>Hoy en 2024:</strong> HTTP/3 usa <strong>QUIC</strong> — un protocolo sobre UDP que reimplementa las garantías de TCP. La historia se repite.
</div>

</div>

---
layout: center
---

# Las capas de red — TCP/IP vs OSI

<TcpIpStack />

<div class="mt-4 text-slate-500 text-xs text-center">
  Pasa el mouse sobre cada capa TCP/IP para ver la correspondencia con OSI
</div>

---
layout: two-cols
---

# 1991 — La Web cambia todo

Tim Berners-Lee, trabajando en el **CERN**, tenía un problema: los físicos no podían compartir documentos fácilmente.

Su solución fue tan simple que parece obvia ahora:

- **URL** → una dirección única para cada recurso
- **HTTP** → protocolo para pedir y entregar recursos
- **HTML** → formato para mostrar y enlazar documentos

```http {1-3|5-8|all}
# La primera petición HTTP de la historia (1991)
GET /TheProject.html HTTP/1.0
Host: info.cern.ch

# La respuesta
HTTP/1.0 200 OK
Content-Type: text/html

<TITLE>The World Wide Web project</TITLE>
```

::right::

<div class="pl-8 pt-2 text-sm">

### Del CERN al mundo

<div class="flex flex-col gap-3 mt-3">
  <div class="flex items-center gap-3">
    <span class="text-2xl font-bold text-indigo-400 w-16 text-right">1991</span>
    <span class="text-slate-400">1 sitio web (info.cern.ch)</span>
  </div>
  <div class="flex items-center gap-3">
    <span class="text-2xl font-bold text-indigo-400 w-16 text-right">1994</span>
    <span class="text-slate-400">2,738 sitios</span>
  </div>
  <div class="flex items-center gap-3">
    <span class="text-2xl font-bold text-indigo-400 w-16 text-right">2000</span>
    <span class="text-slate-400">17 millones de sitios</span>
  </div>
  <div class="flex items-center gap-3">
    <span class="text-2xl font-bold text-indigo-400 w-16 text-right">2024</span>
    <span class="text-slate-400 font-bold">1,100 millones de sitios</span>
  </div>
</div>

<div class="mt-4 p-3 rounded-lg bg-indigo-900/30 border border-indigo-800/50 text-xs text-indigo-300">
  🌐 Berners-Lee <strong>no patentó</strong> la Web. La dejó libre para que cualquiera la usara.
  Fue la decisión que cambió la civilización.
</div>

</div>

---
layout: center
---

# La explosión: de Kbps a Gbps

<div class="grid grid-cols-2 gap-6 mt-6 text-sm">
  <div class="flex flex-col gap-2">
    <div class="text-slate-400 text-xs mb-1 font-mono">VELOCIDAD MÁXIMA POR ERA</div>
    <div v-for="item in []" />
    <div class="flex items-center gap-3 p-2 rounded bg-slate-800/50">
      <span class="text-slate-500 font-mono w-12 text-right text-xs">1969</span>
      <div class="h-2 rounded bg-indigo-900" style="width: 1px" />
      <span class="text-slate-400 text-xs">56 Kbps (ARPANET)</span>
    </div>
    <div class="flex items-center gap-3 p-2 rounded bg-slate-800/50">
      <span class="text-slate-500 font-mono w-12 text-right text-xs">1983</span>
      <div class="h-2 rounded bg-indigo-800" style="width: 8px" />
      <span class="text-slate-400 text-xs">10 Mbps (Ethernet)</span>
    </div>
    <div class="flex items-center gap-3 p-2 rounded bg-slate-800/50">
      <span class="text-slate-500 font-mono w-12 text-right text-xs">1999</span>
      <div class="h-2 rounded bg-indigo-600" style="width: 30px" />
      <span class="text-slate-400 text-xs">100 Mbps (Fast Ethernet)</span>
    </div>
    <div class="flex items-center gap-3 p-2 rounded bg-slate-800/50">
      <span class="text-slate-500 font-mono w-12 text-right text-xs">2010</span>
      <div class="h-2 rounded bg-indigo-500" style="width: 80px" />
      <span class="text-slate-400 text-xs">1 Gbps (Gigabit)</span>
    </div>
    <div class="flex items-center gap-3 p-2 rounded bg-slate-800/50">
      <span class="text-slate-500 font-mono w-12 text-right text-xs">2024</span>
      <div class="h-2 rounded bg-indigo-400" style="width: 200px" />
      <span class="text-slate-400 text-xs">400 Gbps (Datacenters)</span>
    </div>
  </div>

  <div class="flex flex-col gap-3">
    <div class="text-slate-400 text-xs mb-1 font-mono">USUARIOS DE INTERNET</div>
    <div class="p-4 rounded-xl border border-indigo-900 bg-slate-900/50 text-center">
      <div class="text-5xl font-bold text-indigo-400">5.4B</div>
      <div class="text-slate-400 text-sm mt-1">personas conectadas en 2024</div>
      <div class="text-slate-600 text-xs mt-1">67% de la población mundial</div>
    </div>
    <div class="p-3 rounded-lg bg-amber-900/20 border border-amber-800/40 text-xs text-amber-300">
      💡 En 1993 solo el <strong>1%</strong> del tráfico de telecomunicaciones viajaba por Internet.
      En 2000 ya era el <strong>51%</strong>.
    </div>
  </div>
</div>

---
layout: two-cols
---

# 5G y el futuro

5G no es solo "4G más rápido". Es una arquitectura nueva con tres modos:

| Modo | Velocidad | Latencia | Para |
|---|---|---|---|
| **eMBB** | 10 Gbps | ~10ms | Streaming 8K, AR/VR |
| **mMTC** | baja | — | IoT, sensores masivos |
| **URLLC** | media | **1ms** | Cirugías remotas, autos |

```bash
# Lo que 1ms de latencia hace posible:
# La luz viaja ~300 km en 1ms
# Un auto a 120 km/h avanza 3.3 cm en 1ms
# Un robot quirúrgico puede reaccionar "instantáneo"
```

::right::

<div class="pl-8 pt-2">

### ¿Qué sigue?

<div class="flex flex-col gap-3 mt-3 text-sm">
  <div class="p-3 rounded-lg border border-slate-700 bg-slate-900/50">
    <strong class="text-cyan-400">6G (2030)</strong>
    <div class="text-slate-400 text-xs mt-1">1 Tbps · sub-milisecond · comunicación terahertz</div>
  </div>
  <div class="p-3 rounded-lg border border-slate-700 bg-slate-900/50">
    <strong class="text-purple-400">Internet cuántico</strong>
    <div class="text-slate-400 text-xs mt-1">Comunicación 100% inviolable con entrelazamiento cuántico</div>
  </div>
  <div class="p-3 rounded-lg border border-slate-700 bg-slate-900/50">
    <strong class="text-green-400">Internet satelital (Starlink)</strong>
    <div class="text-slate-400 text-xs mt-1">Cobertura global sin infraestructura terrestre</div>
  </div>
</div>

<div class="mt-4 p-3 rounded-lg bg-indigo-900/30 border border-indigo-800/50 text-xs text-indigo-300">
  🔮 El patrón se repite: cada era resuelve los límites de la anterior y crea problemas nuevos.
</div>

</div>

---
layout: center
---

# Flujo de paquetes en tiempo real

<PacketFlow />

<div class="text-center text-xs text-slate-500 mt-2">Haz clic en un nodo para enviar un paquete desde él</div>

---
layout: center
---

# Internet es una red global

<Globe3D />

<div class="text-center text-xs text-slate-500 mt-2">Arrastra para rotar · las partículas son conexiones reales entre datacenters</div>

---
layout: center
---

# ¿Cómo viajan los datos? — Encapsulación OSI

<OsiEncapsulation />

---
layout: center
class: text-center
---

# Resumen

<div class="grid grid-cols-4 gap-4 mt-8 text-sm">
  <div class="p-3 rounded-xl border border-slate-700 bg-slate-900/50">
    <div class="text-2xl mb-2">🔌</div>
    <div class="text-indigo-400 font-bold">Conectividad</div>
    <div class="text-slate-500 text-xs mt-1">De cables coaxiales a ondas de radio globales</div>
  </div>
  <div class="p-3 rounded-xl border border-slate-700 bg-slate-900/50">
    <div class="text-2xl mb-2">📦</div>
    <div class="text-indigo-400 font-bold">Protocolos</div>
    <div class="text-slate-500 text-xs mt-1">TCP/IP como lingua franca universal</div>
  </div>
  <div class="p-3 rounded-xl border border-slate-700 bg-slate-900/50">
    <div class="text-2xl mb-2">⚡</div>
    <div class="text-indigo-400 font-bold">Velocidad</div>
    <div class="text-slate-500 text-xs mt-1">56 Kbps → 400 Gbps en 55 años</div>
  </div>
  <div class="p-3 rounded-xl border border-slate-700 bg-slate-900/50">
    <div class="text-2xl mb-2">🌍</div>
    <div class="text-indigo-400 font-bold">Impacto</div>
    <div class="text-slate-500 text-xs mt-1">La infraestructura más importante de la humanidad</div>
  </div>
</div>

<div class="mt-8 text-slate-500 text-sm">
  Próxima clase → <span class="text-indigo-400">Cómo funciona DNS: el directorio telefónico de Internet</span>
</div>

<style>
.slidev-layout { background-color: #0f0f1a !important; color: #e2e8f0; }
.slidev-layout h1, .slidev-layout h2, .slidev-layout h3 { color: #f1f5f9; }
.slidev-layout p, .slidev-layout li { color: #cbd5e1; }
.slidev-layout table { color: #cbd5e1; }
.slidev-layout th { color: #f1f5f9; border-bottom-color: #334155; }
.slidev-layout td { border-bottom-color: #1e293b; }
.slidev-layout code:not(pre code) { background-color: #1e293b; color: #7dd3fc; border-radius: 4px; padding: 0.1em 0.4em; }
</style>
