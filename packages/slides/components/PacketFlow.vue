<template>
  <div class="relative w-full h-56 select-none" ref="canvas">
    <svg class="absolute inset-0 w-full h-full">
      <!-- Líneas de conexión -->
      <line v-for="edge in edges" :key="edge.id"
        :x1="nodes[edge.from].x + '%'" :y1="nodes[edge.from].y + '%'"
        :x2="nodes[edge.to].x + '%'"   :y2="nodes[edge.to].y + '%'"
        stroke="#1e293b" stroke-width="2" />

      <!-- Paquetes animados -->
      <circle
        v-for="pkt in packets" :key="pkt.id"
        :cx="pkt.cx + '%'" :cy="pkt.cy + '%'"
        :r="pkt.size"
        :fill="pkt.color"
        :opacity="pkt.opacity"
      >
        <title>{{ pkt.label }}</title>
      </circle>
    </svg>

    <!-- Nodos -->
    <div
      v-for="node in nodes" :key="node.id"
      class="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
      :style="{ left: node.x + '%', top: node.y + '%' }"
      @click="sendPacket(node.id)"
    >
      <div
        class="w-12 h-12 rounded-xl flex items-center justify-center text-xl border-2 transition-all duration-200 group-hover:scale-110"
        :class="node.active ? 'shadow-lg' : ''"
        :style="{ backgroundColor: node.color + '33', borderColor: node.color, boxShadow: node.active ? `0 0 16px ${node.color}88` : '' }"
      >
        {{ node.icon }}
      </div>
      <span class="text-xs text-slate-400 mt-1 font-mono">{{ node.label }}</span>
    </div>

    <!-- Leyenda -->
    <div class="absolute bottom-0 right-0 flex gap-3 text-xs text-slate-500">
      <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-indigo-400 inline-block" /> TCP</span>
      <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-400 inline-block" /> UDP</span>
      <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-red-400 inline-block" /> Error</span>
    </div>

    <!-- Log de eventos -->
    <div class="absolute top-0 right-0 w-48 text-xs font-mono text-slate-500 space-y-0.5">
      <div v-for="log in logs.slice(-4)" :key="log" class="truncate">{{ log }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

const nodes = ref([
  { id: 0, label: 'Client',   icon: '💻', x: 8,  y: 50, color: '#818cf8', active: false },
  { id: 1, label: 'DNS',      icon: '🔍', x: 28, y: 20, color: '#34d399', active: false },
  { id: 2, label: 'Router',   icon: '📡', x: 50, y: 50, color: '#f59e0b', active: false },
  { id: 3, label: 'CDN',      icon: '⚡', x: 72, y: 25, color: '#f472b6', active: false },
  { id: 4, label: 'Server',   icon: '🖧',  x: 92, y: 50, color: '#22d3ee', active: false },
  { id: 5, label: 'DB',       icon: '🗄️', x: 75, y: 78, color: '#a78bfa', active: false },
])

const edges = [
  { id: 'e01', from: 0, to: 1 },
  { id: 'e02', from: 0, to: 2 },
  { id: 'e12', from: 1, to: 2 },
  { id: 'e23', from: 2, to: 3 },
  { id: 'e24', from: 2, to: 4 },
  { id: 'e34', from: 3, to: 4 },
  { id: 'e45', from: 4, to: 5 },
]

interface Packet {
  id: number
  cx: number
  cy: number
  size: number
  color: string
  opacity: number
  label: string
}

const packets = ref<Packet[]>([])
const logs = ref<string[]>(['Sistema listo...'])
let nextId = 0
let interval: ReturnType<typeof setInterval>
let animFrame: number

const PACKET_TYPES = [
  { color: '#818cf8', label: 'TCP SYN',   size: 5 },
  { color: '#34d399', label: 'TCP ACK',   size: 4 },
  { color: '#f59e0b', label: 'UDP',       size: 4 },
  { color: '#f472b6', label: 'HTTP GET',  size: 6 },
  { color: '#ef4444', label: 'Error 500', size: 5 },
]

function lerp(a: number, b: number, t: number) { return a + (b - a) * t }

function spawnPacket(fromId: number, toId: number) {
  const from = nodes.value[fromId]
  const to   = nodes.value[toId]
  const type = PACKET_TYPES[Math.floor(Math.random() * PACKET_TYPES.length)]
  const id = nextId++
  const duration = 800 + Math.random() * 600
  const start = performance.now()

  logs.value.push(`[${new Date().toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}] ${type.label}: ${from.label}→${to.label}`)

  nodes.value[fromId].active = true
  setTimeout(() => { nodes.value[fromId].active = false }, 200)

  const pkt: Packet = { id, cx: from.x, cy: from.y, size: type.size, color: type.color, opacity: 1, label: type.label }
  packets.value.push(pkt)

  function step(now: number) {
    const t = Math.min((now - start) / duration, 1)
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
    pkt.cx = lerp(from.x, to.x, ease)
    pkt.cy = lerp(from.y, to.y, ease)
    pkt.opacity = t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1

    if (t < 1) {
      animFrame = requestAnimationFrame(step)
    } else {
      nodes.value[toId].active = true
      setTimeout(() => { nodes.value[toId].active = false }, 300)
      packets.value = packets.value.filter(p => p.id !== id)
    }
  }
  animFrame = requestAnimationFrame(step)
}

function sendPacket(fromId?: number) {
  const edge = edges[Math.floor(Math.random() * edges.length)]
  const from = fromId ?? edge.from
  const to   = fromId !== undefined
    ? edges.filter(e => e.from === fromId || e.to === fromId)[Math.floor(Math.random() * 2)]?.to ?? edge.to
    : edge.to
  spawnPacket(from, to)
}

onMounted(() => {
  interval = setInterval(() => sendPacket(), 700)
})
onBeforeUnmount(() => {
  clearInterval(interval)
  cancelAnimationFrame(animFrame)
})
</script>
