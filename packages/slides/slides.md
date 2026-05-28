---
theme: default
background: '#0a0a16'
class: text-center
colorSchema: dark
drawings:
  persist: false
transition: slide-left
title: Módulo 1 — Redes 4G LTE
---

# Módulo 1
## Redes 4G / LTE

<div class="pt-6 text-slate-400 text-sm">
  Cómo funciona la red que conecta tu teléfono al mundo
</div>
<div class="pt-3 text-slate-600 text-xs">
  Presiona <kbd class="border border-slate-700 rounded px-1.5 py-0.5 text-slate-500">→</kbd> para avanzar
</div>

---
layout: center
class: text-center
---

# eNodeB — Estación Base 4G/LTE

<Tower4GModel />

---
layout: two-cols
---

# La Torre 4G — eNodeB

No es solo un palo de metal. Es una **estación base completa** con 8 subsistemas que trabajan juntos para conectar miles de dispositivos simultáneamente.

<div class="mt-5 space-y-2.5 text-sm">

<div class="flex items-center gap-3 p-2.5 rounded-lg border border-slate-800 bg-slate-900/40">
  <span class="text-xl">📡</span>
  <div>
    <span class="text-cyan-400 font-bold">Antenas sectoriales</span>
    <span class="text-slate-500 ml-2">3 × 120° = 360° de cobertura</span>
  </div>
</div>

<div class="flex items-center gap-3 p-2.5 rounded-lg border border-slate-800 bg-slate-900/40">
  <span class="text-xl">📻</span>
  <div>
    <span class="text-indigo-400 font-bold">RRU → BBU</span>
    <span class="text-slate-500 ml-2">RF a señal digital por fibra CPRI</span>
  </div>
</div>

<div class="flex items-center gap-3 p-2.5 rounded-lg border border-slate-800 bg-slate-900/40">
  <span class="text-xl">🔭</span>
  <div>
    <span class="text-pink-400 font-bold">Backhaul microwave</span>
    <span class="text-slate-500 ml-2">Enlace al core — 100 a 1000 Mbps</span>
  </div>
</div>

<div class="flex items-center gap-3 p-2.5 rounded-lg border border-slate-800 bg-slate-900/40">
  <span class="text-xl">🛰️</span>
  <div>
    <span class="text-yellow-400 font-bold">GPS de sincronización</span>
    <span class="text-slate-500 ml-2">Precisión ±1 μs entre todas las torres</span>
  </div>
</div>

</div>

::right::

<div class="pl-6 pt-1">

**¿Por qué importa saber esto?**

<p class="text-slate-400 text-sm mt-2">
Cuando tu teléfono pierde señal, el problema puede estar en cualquiera de estos 8 componentes. Un técnico diagnóstica el fallo siguiendo el flujo de la señal:
</p>

<div class="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-slate-300 leading-6">
  📱 Dispositivo (UE)<br>
  <span class="text-cyan-400">↑  RF inalámbrico</span><br>
  📡 Antena sectorial<br>
  <span class="text-indigo-400">↓  Fibra CPRI</span><br>
  📻 RRU → BBU<br>
  <span class="text-pink-400">→  IP / Microwave</span><br>
  🌐 Core de la red (EPC)
</div>

<p class="text-slate-500 text-xs mt-4">
  El siguiente slide tiene la torre completa — <strong class="text-slate-300">explórala componente por componente</strong>.
</p>

</div>

---
layout: center
---

<div class="text-center mb-2">
  <h1 class="text-xl font-bold text-slate-100">Torre 4G — Explora cada componente</h1>
  <p class="text-slate-500 text-xs mt-1">Usa los botones del panel · Arrastra para rotar · Scroll = zoom</p>
</div>

<Tower4G />

---

# El Handover — cambiar de torre sin cortar la llamada

<div class="grid grid-cols-3 gap-4 mt-5 text-sm">

<div class="p-4 rounded-xl border border-cyan-900/60 bg-cyan-950/20">
  <div class="text-cyan-400 font-bold mb-2">📶 RSRP</div>
  <div class="text-slate-300 text-xs leading-relaxed">Mide la potencia de la señal de referencia de cada torre en <strong class="text-white">dBm</strong>. El UE reporta este valor al eNodeB continuamente.</div>
  <div class="mt-3 text-slate-500 text-xs border-t border-slate-800 pt-2">
    −65 dBm = excelente<br>
    −100 dBm = señal débil
  </div>
</div>

<div class="p-4 rounded-xl border border-yellow-900/60 bg-yellow-950/20">
  <div class="text-yellow-400 font-bold mb-2">⚡ Evento A3</div>
  <div class="text-slate-300 text-xs leading-relaxed">Se dispara cuando la torre vecina supera a la actual por <strong class="text-white">más de 3 dB</strong> durante el tiempo TTT.</div>
  <div class="mt-3 text-slate-500 text-xs border-t border-slate-800 pt-2">
    TTT = Time-To-Trigger<br>
    Evita handovers falsos por ruido
  </div>
</div>

<div class="p-4 rounded-xl border border-purple-900/60 bg-purple-950/20">
  <div class="text-purple-400 font-bold mb-2">🔗 Interfaz X2</div>
  <div class="text-slate-300 text-xs leading-relaxed">Enlace directo entre eNodeBs para coordinar el handover <strong class="text-white">sin pasar por el core</strong>. Mantiene el contexto del UE.</div>
  <div class="mt-3 text-slate-500 text-xs border-t border-slate-800 pt-2">
    Latencia &lt;10 ms<br>
    El UE no pierde la sesión
  </div>
</div>

</div>

---
layout: center
---

<div class="text-center mb-2">
  <h1 class="text-xl font-bold text-slate-100">Handover LTE — Evento A3 en tiempo real</h1>
  <p class="text-slate-500 text-xs mt-1">El UE se mueve entre torres · Las barras RSRP cambian · El Evento A3 aparece cuando las señales se cruzan</p>
</div>

<HandoverLTE />

---
layout: center
class: text-center
---

# ¿Qué aprendiste en este módulo?

<div class="grid grid-cols-2 gap-5 mt-6 text-left max-w-2xl mx-auto text-sm">

<div class="space-y-3">
  <div class="flex gap-2 items-start">
    <span class="text-green-400 mt-0.5 shrink-0">✓</span>
    <span class="text-slate-300">Una torre 4G tiene <strong class="text-white">8 subsistemas</strong> — cada uno con una función específica en el camino de la señal</span>
  </div>
  <div class="flex gap-2 items-start">
    <span class="text-green-400 mt-0.5 shrink-0">✓</span>
    <span class="text-slate-300">La señal viaja como <strong class="text-white">RF → CPRI → IP</strong> antes de salir al core de la red</span>
  </div>
</div>

<div class="space-y-3">
  <div class="flex gap-2 items-start">
    <span class="text-green-400 mt-0.5 shrink-0">✓</span>
    <span class="text-slate-300">El <strong class="text-white">RSRP</strong> mide la señal en dBm — más cercano a cero significa mejor señal</span>
  </div>
  <div class="flex gap-2 items-start">
    <span class="text-green-400 mt-0.5 shrink-0">✓</span>
    <span class="text-slate-300">El <strong class="text-white">Evento A3</strong> dispara el handover cuando la vecina supera a la actual por 3 dB durante el TTT</span>
  </div>
</div>

</div>

<div class="mt-8 text-slate-600 text-xs">
  Próximo módulo: <span class="text-slate-500">TCP/IP — cómo viaja un paquete de tu teléfono a un servidor</span>
</div>

<style>
:root { --slidev-theme-background: #0a0a16; }
.slidev-layout { background-color: #0a0a16 !important; color: #e2e8f0; }
.slidev-layout h1, .slidev-layout h2, .slidev-layout h3 { color: #f1f5f9; }
.slidev-layout p, .slidev-layout li { color: #cbd5e1; }
.slidev-layout table { color: #cbd5e1; }
.slidev-layout th { color: #f1f5f9; border-bottom-color: #334155; }
.slidev-layout td { border-bottom-color: #1e293b; }
.slidev-layout code:not(pre code) {
  background-color: #1e293b; color: #7dd3fc;
  border-radius: 4px; padding: 0.1em 0.4em;
}
</style>
