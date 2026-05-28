<template>
  <div class="flex items-center justify-center gap-0 font-mono text-sm select-none">
    <div
      v-for="(node, i) in nodes"
      :key="node.label"
      class="flex items-center"
    >
      <!-- Nodo -->
      <div
        class="flex flex-col items-center cursor-pointer"
        @click="activate(i)"
      >
        <div
          class="w-14 h-14 rounded-full flex items-center justify-center font-bold text-white transition-all duration-300 border-2"
          :class="activeIndex === i
            ? 'bg-indigo-500 border-indigo-300 scale-110 shadow-lg shadow-indigo-500/50'
            : 'bg-slate-700 border-slate-500'"
        >
          {{ node.label }}
        </div>
        <span class="mt-1 text-xs text-gray-400">{{ node.name }}</span>
      </div>

      <!-- Flecha entre nodos -->
      <div
        v-if="i < nodes.length - 1"
        class="mx-2 text-slate-500 text-xl transition-colors duration-300"
        :class="activeIndex > i ? 'text-indigo-400' : ''"
      >
        →
      </div>
    </div>
  </div>

  <div class="mt-6 text-center text-gray-300 text-sm min-h-8 transition-all duration-300">
    {{ nodes[activeIndex]?.description }}
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const nodes = [
  { label: 'C', name: 'Cliente',    description: 'El cliente inicia la petición HTTP' },
  { label: 'DNS', name: 'DNS',      description: 'Resuelve el dominio a una IP' },
  { label: 'LB', name: 'Load Bal', description: 'Distribuye el tráfico entre servidores' },
  { label: 'S', name: 'Servidor',   description: 'Procesa la lógica y consulta la base de datos' },
  { label: 'DB', name: 'Base datos',description: 'Almacena y devuelve los datos' },
]

const activeIndex = ref(0)

function activate(i: number) {
  activeIndex.value = i
}

// Avance automático
let interval: ReturnType<typeof setInterval>
interval = setInterval(() => {
  activeIndex.value = (activeIndex.value + 1) % nodes.length
}, 2000)
</script>
