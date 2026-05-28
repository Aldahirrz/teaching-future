<template>
  <div class="flex gap-6 items-start justify-center font-mono text-sm">
    <!-- Modelo TCP/IP -->
    <div class="flex flex-col gap-1 items-center">
      <span class="text-xs text-slate-500 mb-1">TCP/IP</span>
      <div
        v-for="layer in tcpip"
        :key="layer.name"
        class="w-44 py-2 px-3 rounded-lg text-center cursor-pointer transition-all duration-200 border"
        :class="hovered === layer.name
          ? 'scale-105 shadow-lg'
          : 'opacity-80 hover:opacity-100'"
        :style="{ backgroundColor: layer.color + '22', borderColor: layer.color + '88', color: layer.color }"
        @mouseenter="hovered = layer.name"
        @mouseleave="hovered = null"
      >
        <div class="font-bold text-xs">{{ layer.name }}</div>
        <div class="text-xs opacity-70 mt-0.5">{{ layer.proto }}</div>
      </div>
    </div>

    <!-- Flecha doble -->
    <div class="flex flex-col items-center justify-center h-full gap-1 pt-6">
      <div v-for="i in 4" :key="i" class="text-slate-600 text-lg">↔</div>
    </div>

    <!-- Modelo OSI -->
    <div class="flex flex-col gap-1 items-center">
      <span class="text-xs text-slate-500 mb-1">OSI (referencia)</span>
      <div
        v-for="layer in osi"
        :key="layer.name"
        class="w-44 py-1.5 px-3 rounded-lg text-center transition-all duration-200 border"
        :class="hovered === layer.map ? 'scale-105 shadow-lg opacity-100' : 'opacity-60'"
        :style="{ backgroundColor: layer.color + '22', borderColor: layer.color + '55', color: layer.color }"
      >
        <span class="text-xs">{{ layer.num }}. {{ layer.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const hovered = ref<string | null>(null)

const tcpip = [
  { name: 'Aplicación',   proto: 'HTTP · DNS · FTP · SMTP',  color: '#818cf8' },
  { name: 'Transporte',   proto: 'TCP · UDP',                color: '#34d399' },
  { name: 'Internet',     proto: 'IP · ICMP · ARP',          color: '#f59e0b' },
  { name: 'Acceso a red', proto: 'Ethernet · WiFi · 5G',     color: '#f87171' },
]

const osi = [
  { num: 7, name: 'Aplicación',   color: '#818cf8', map: 'Aplicación' },
  { num: 6, name: 'Presentación', color: '#818cf8', map: 'Aplicación' },
  { num: 5, name: 'Sesión',       color: '#818cf8', map: 'Aplicación' },
  { num: 4, name: 'Transporte',   color: '#34d399', map: 'Transporte' },
  { num: 3, name: 'Red',          color: '#f59e0b', map: 'Internet'   },
  { num: 2, name: 'Enlace',       color: '#f87171', map: 'Acceso a red' },
  { num: 1, name: 'Física',       color: '#f87171', map: 'Acceso a red' },
]
</script>
