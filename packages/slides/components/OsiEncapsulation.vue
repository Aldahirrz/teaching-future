<template>
  <div class="w-full font-mono text-xs select-none">
    <!-- Botón trigger -->
    <div class="flex items-center gap-4 mb-4">
      <button
        @click="sendData"
        class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all active:scale-95"
        :disabled="running"
      >
        {{ running ? '⏳ Enviando...' : '▶ Enviar datos' }}
      </button>
      <span class="text-slate-500">{{ statusMsg }}</span>
    </div>

    <div class="flex gap-4">
      <!-- Lado emisor -->
      <div class="flex-1">
        <div class="text-center text-slate-500 mb-2 text-xs">EMISOR — encapsulando ↓</div>
        <div
          v-for="(layer, i) in layers"
          :key="'tx-' + i"
          class="mb-1 rounded-lg border transition-all duration-300 overflow-hidden"
          :style="{
            borderColor: layer.color + (txStep >= i ? 'aa' : '22'),
            backgroundColor: layer.color + (txStep === i ? '33' : txStep > i ? '11' : '08'),
            transform: txStep === i ? 'scale(1.02)' : 'scale(1)',
            boxShadow: txStep === i ? `0 0 12px ${layer.color}55` : 'none',
          }"
        >
          <div class="flex items-center gap-2 px-3 py-2">
            <span class="text-base">{{ layer.icon }}</span>
            <span :style="{ color: layer.color }" class="font-bold">{{ layer.num }}. {{ layer.name }}</span>
            <transition name="slide-in">
              <span v-if="txStep >= i" class="ml-auto text-slate-400 truncate max-w-32">
                {{ layer.txAction }}
              </span>
            </transition>
          </div>
          <!-- Header que se agrega -->
          <transition name="expand">
            <div v-if="txStep >= i" class="px-3 pb-2 flex gap-1 flex-wrap">
              <span
                v-for="h in layers.slice(i).map(l => l.header)"
                :key="h"
                class="px-1.5 py-0.5 rounded text-xs"
                :style="{ backgroundColor: layers[layers.length - 1 - layers.slice(i).indexOf(layers.find(ll => ll.header === h)!)].color + '33',
                          color: layers[layers.length - 1 - layers.slice(i).indexOf(layers.find(ll => ll.header === h)!)].color }"
              >{{ h }}</span>
              <span class="px-1.5 py-0.5 rounded bg-slate-700 text-slate-300">DATA</span>
            </div>
          </transition>
        </div>
      </div>

      <!-- Animación central -->
      <div class="flex flex-col items-center justify-center w-12 relative">
        <div class="h-full w-0.5 bg-slate-800 absolute" />
        <transition name="packet-travel">
          <div
            v-if="traveling"
            class="w-8 h-8 rounded-full flex items-center justify-center text-lg z-10 absolute"
            :style="{ backgroundColor: '#6366f133', border: '2px solid #6366f1', top: travelY + '%', transform: 'translateY(-50%)' }"
          >
            📦
          </div>
        </transition>
      </div>

      <!-- Lado receptor -->
      <div class="flex-1">
        <div class="text-center text-slate-500 mb-2 text-xs">RECEPTOR — desencapsulando ↑</div>
        <div
          v-for="(layer, i) in [...layers].reverse()"
          :key="'rx-' + i"
          class="mb-1 rounded-lg border transition-all duration-300 overflow-hidden"
          :style="{
            borderColor: layer.color + (rxStep >= (layers.length - 1 - i) ? 'aa' : '22'),
            backgroundColor: layer.color + (rxStep === (layers.length - 1 - i) ? '33' : rxStep > (layers.length - 1 - i) ? '11' : '08'),
            transform: rxStep === (layers.length - 1 - i) ? 'scale(1.02)' : 'scale(1)',
            boxShadow: rxStep === (layers.length - 1 - i) ? `0 0 12px ${layer.color}55` : 'none',
          }"
        >
          <div class="flex items-center gap-2 px-3 py-2">
            <span class="text-base">{{ layer.icon }}</span>
            <span :style="{ color: layer.color }" class="font-bold">{{ layer.num }}. {{ layer.name }}</span>
            <transition name="slide-in">
              <span v-if="rxStep >= (layers.length - 1 - i)" class="ml-auto text-slate-400 truncate max-w-32">
                {{ layer.rxAction }}
              </span>
            </transition>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const txStep = ref(-1)
const rxStep = ref(-1)
const running = ref(false)
const traveling = ref(false)
const travelY = ref(0)
const statusMsg = ref('Listo para enviar')

const layers = [
  { num: 7, name: 'Aplicación', icon: '🌐', color: '#818cf8', header: '[HTTP]',  txAction: 'Agrega header HTTP', rxAction: 'Lee respuesta HTTP' },
  { num: 4, name: 'Transporte', icon: '🚚', color: '#34d399', header: '[TCP]',   txAction: 'Agrega puerto/seq',  rxAction: 'Reensambla segmentos' },
  { num: 3, name: 'Red',        icon: '🗺️', color: '#f59e0b', header: '[IP]',    txAction: 'Agrega IP src/dst',  rxAction: 'Verifica IP destino' },
  { num: 2, name: 'Enlace',     icon: '🔗', color: '#f472b6', header: '[ETH]',   txAction: 'Agrega MAC frame',   rxAction: 'Verifica MAC' },
]

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

async function sendData() {
  if (running.value) return
  running.value = true
  txStep.value = -1
  rxStep.value = -1
  traveling.value = false

  // Encapsulación (bajando capas en emisor)
  statusMsg.value = '📤 Encapsulando datos...'
  for (let i = 0; i < layers.length; i++) {
    txStep.value = i
    await delay(500)
  }

  // Viaje por la red
  statusMsg.value = '📡 Viajando por la red...'
  traveling.value = true
  travelY.value = 5
  await delay(200)
  for (let y = 5; y <= 95; y += 3) {
    travelY.value = y
    await delay(40)
  }
  traveling.value = false
  await delay(200)

  // Desencapsulación (subiendo capas en receptor)
  statusMsg.value = '📥 Desencapsulando...'
  for (let i = 0; i < layers.length; i++) {
    rxStep.value = i
    await delay(500)
  }

  statusMsg.value = '✅ Datos recibidos correctamente'
  running.value = false

  // Reset después de 3s
  await delay(3000)
  txStep.value = -1
  rxStep.value = -1
  statusMsg.value = 'Listo para enviar'
}
</script>

<style scoped>
.slide-in-enter-active { transition: all 0.3s ease; }
.slide-in-enter-from   { opacity: 0; transform: translateX(10px); }
.expand-enter-active   { transition: all 0.3s ease; }
.expand-enter-from     { opacity: 0; max-height: 0; }
</style>
