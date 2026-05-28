<template>
  <div class="w-full overflow-x-auto">
    <div class="flex items-start gap-0 min-w-max px-4 py-2">
      <div
        v-for="(era, i) in eras"
        :key="era.year"
        class="flex flex-col items-center cursor-pointer"
        @click="selected = i"
      >
        <!-- Conector -->
        <div class="flex items-center w-full">
          <div class="h-0.5 flex-1" :class="i === 0 ? 'bg-transparent' : 'bg-indigo-800'" />
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2 transition-all duration-300 z-10 shrink-0"
            :class="selected === i
              ? 'bg-indigo-500 border-indigo-300 scale-125 shadow-lg shadow-indigo-500/50'
              : 'bg-slate-800 border-slate-600 hover:border-indigo-500'"
          >
            {{ era.icon }}
          </div>
          <div class="h-0.5 flex-1" :class="i === eras.length - 1 ? 'bg-transparent' : 'bg-indigo-800'" />
        </div>

        <!-- Año -->
        <span class="text-xs font-mono mt-1" :class="selected === i ? 'text-indigo-400' : 'text-slate-500'">
          {{ era.year }}
        </span>

        <!-- Nombre corto -->
        <span class="text-xs text-center mt-0.5 w-20" :class="selected === i ? 'text-white' : 'text-slate-400'">
          {{ era.name }}
        </span>
      </div>
    </div>

    <!-- Detalle del era seleccionado -->
    <transition name="fade" mode="out-in">
      <div :key="selected" class="mt-4 mx-4 p-4 rounded-xl border border-indigo-900 bg-slate-900/50">
        <div class="flex items-start gap-4">
          <span class="text-3xl">{{ eras[selected].icon }}</span>
          <div>
            <h3 class="text-indigo-400 font-bold text-base">{{ eras[selected].year }} — {{ eras[selected].name }}</h3>
            <p class="text-slate-300 text-sm mt-1">{{ eras[selected].desc }}</p>
            <div class="flex gap-2 mt-2 flex-wrap">
              <span
                v-for="tag in eras[selected].tags"
                :key="tag"
                class="text-xs px-2 py-0.5 rounded-full bg-indigo-900/60 text-indigo-300 border border-indigo-800"
              >{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const selected = ref(0)

const eras = [
  {
    year: '1969', icon: '🔌', name: 'ARPANET',
    desc: 'El Departamento de Defensa de EE.UU. conecta 4 universidades. El primer mensaje fue "LO" — intentaban escribir "LOGIN" pero el sistema colapsó. La resiliencia ante fallos fue el principio de diseño central.',
    tags: ['4 nodos', '56 Kbps', 'Packet switching', 'UCLA → Stanford'],
  },
  {
    year: '1973', icon: '🖧', name: 'Ethernet',
    desc: 'Bob Metcalfe inventa Ethernet en Xerox PARC. Permite que múltiples computadoras compartan un mismo cable usando CSMA/CD para evitar colisiones. Base de todas las LANs modernas.',
    tags: ['10 Mbps', 'CSMA/CD', 'Coaxial', 'LAN'],
  },
  {
    year: '1983', icon: '📡', name: 'TCP/IP',
    desc: '"Flag Day": toda ARPANET migra a TCP/IP en un solo día. Este protocolo de dos capas — TCP para confiabilidad e IP para enrutamiento — se convierte en el lenguaje universal de Internet.',
    tags: ['IPv4', '4 capas', 'Flag Day', 'RFC 793'],
  },
  {
    year: '1991', icon: '🌐', name: 'Web',
    desc: 'Tim Berners-Lee publica la primera página web desde el CERN. HTTP + HTML + URLs crean la World Wide Web, transformando Internet de herramienta académica a fenómeno global.',
    tags: ['HTTP/1.0', 'HTML', 'CERN', 'Tim Berners-Lee'],
  },
  {
    year: '1999', icon: '📶', name: 'WiFi',
    desc: 'El estándar 802.11b (WiFi) se masifica. Por primera vez las computadoras pueden conectarse sin cables. Se liberan las redes de la física del cableado estructurado.',
    tags: ['802.11b', '11 Mbps', '2.4 GHz', 'Sin cables'],
  },
  {
    year: '2008', icon: '📱', name: '4G / LTE',
    desc: 'LTE lleva banda ancha real al celular: 100 Mbps en movimiento. Nace el paradigma mobile-first. Por primera vez más personas acceden a Internet desde el celular que desde una PC.',
    tags: ['100 Mbps', 'LTE', 'OFDM', 'Mobile-first'],
  },
  {
    year: '2020', icon: '🚀', name: '5G & Hoy',
    desc: '5G promete 10 Gbps y latencia de 1ms. Habilita IoT masivo, cirugías remotas y vehículos autónomos. Más de 5,000 millones de personas conectadas. La red se vuelve infraestructura crítica global.',
    tags: ['10 Gbps', '1ms latencia', 'IoT', 'Edge Computing'],
  },
]
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s, transform 0.2s; }
.fade-enter-from { opacity: 0; transform: translateY(6px); }
.fade-leave-to  { opacity: 0; transform: translateY(-6px); }
</style>
