<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { X, Maximize2, Minimize2, Download, Box, Image as ImageIcon, ShieldCheck, AlertTriangle, Cpu, Layers } from 'lucide-vue-next'

const props = defineProps<{
  asset: {
    id: string
    url: string
    type: string
    name: string
  }
}>()

const emit = defineEmits(['close'])
const isFullscreen = ref(false)
const qaStatus = ref<'checking' | 'passed' | 'warning' | 'error'>('checking')

// QA Metrics (Mock data for demonstration)
const metrics = ref({
  polygons: 0,
  materials: 0,
  fileSize: '0 MB',
  drawCalls: 0
})

const runQA = () => {
  qaStatus.value = 'checking'
  // Simulate heavy computation in Web Worker
  setTimeout(() => {
    metrics.value = {
      polygons: props.asset.name.includes('Complex') ? 542000 : 42000,
      materials: 8,
      fileSize: '4.2 MB',
      drawCalls: 12
    }
    
    if (metrics.value.polygons > 500000) qaStatus.value = 'error'
    else if (metrics.value.polygons > 100000) qaStatus.value = 'warning'
    else qaStatus.value = 'passed'

    notifyParent('QA_COMPLETED', { id: props.asset.id, status: qaStatus.value, metrics: metrics.value })
  }, 1500)
}

// PostMessage Logic
const notifyParent = (type: string, payload = {}) => {
  window.parent.postMessage({ type, payload }, window.location.origin)
}

onMounted(() => {
  notifyParent('PREVIEWER_READY', { id: props.asset.id })
  if (props.asset.type === '3d') runQA()
})

const handleClose = () => {
  notifyParent('UI_CLOSED')
  emit('close')
}
</script>

<template>
  <div class="h-full w-full bg-enterprise-950 flex flex-col text-white font-sans overflow-hidden">
    <!-- Previewer Header -->
    <header class="h-14 px-6 border-b border-white/10 flex items-center justify-between bg-enterprise-900/50 backdrop-blur-md z-20">
      <div class="flex items-center gap-3">
        <div class="p-1.5 bg-blue-500/20 rounded text-blue-400">
          <Box v-if="asset.type === '3d'" :size="16" />
          <ImageIcon v-else :size="16" />
        </div>
        <span class="text-xs font-bold tracking-widest uppercase opacity-70 truncate max-w-[200px]">
          {{ asset.name }}
        </span>
      </div>
      
      <div class="flex items-center gap-2">
        <button class="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-white">
          <Download :size="18" />
        </button>
        <button @click="isFullscreen = !isFullscreen" class="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-white">
          <Maximize2 v-if="!isFullscreen" :size="18" />
          <Minimize2 v-else :size="18" />
        </button>
        <div class="w-px h-6 bg-white/10 mx-2"></div>
        <button @click="handleClose" class="p-2 bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white rounded-lg transition-all">
          <X :size="18" />
        </button>
      </div>
    </header>

    <!-- Content Area -->
    <main class="flex-1 relative flex overflow-hidden bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-enterprise-900 via-enterprise-950 to-black">
      <!-- Viewer Section -->
      <div class="flex-1 relative flex items-center justify-center p-8">
        <div class="relative group">
          <div class="absolute -inset-4 bg-blue-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          
          <img 
            v-if="asset.type === 'image'" 
            :src="asset.url" 
            class="max-w-full max-h-[70vh] rounded-lg shadow-2xl border border-white/5 relative z-10 animate-in zoom-in duration-500"
          />
          
          <div v-else class="text-center space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div class="w-32 h-32 mx-auto bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/30">
              <Box :size="64" class="text-blue-400 animate-pulse" />
            </div>
            <div class="space-y-1">
              <h3 class="text-xl font-bold text-white/90 uppercase tracking-tighter">3D Model Pipeline</h3>
              <p class="text-xs text-white/40 max-w-[260px] mx-auto leading-relaxed">
                {{ qaStatus === 'checking' ? 'Analyzing asset topology & textures...' : 'Secure rendering session established.' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Bottom Status Bar -->
        <div class="absolute bottom-6 left-6 flex items-center gap-6">
          <div class="flex flex-col">
            <span class="text-[10px] uppercase font-bold text-white/30 tracking-widest">Resolution</span>
            <span class="text-xs font-medium text-white/80">4K Render Mode</span>
          </div>
          <div class="w-px h-6 bg-white/10"></div>
          <div class="flex flex-col">
            <span class="text-[10px] uppercase font-bold text-white/30 tracking-widest">Protocol</span>
            <span class="text-xs font-medium text-blue-400">Secure postMessage (v1)</span>
          </div>
        </div>
      </div>

      <!-- QA Engine Sidebar (The Highlight) -->
      <aside v-if="asset.type === '3d'" class="w-80 border-l border-white/10 bg-enterprise-900/30 backdrop-blur-md p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-500">
        <div class="space-y-1">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold uppercase tracking-widest text-white/50">QA Engine Status</h4>
            <div :class="['px-2 py-0.5 rounded text-[10px] font-bold uppercase', 
              qaStatus === 'passed' ? 'bg-green-500/20 text-green-400' : 
              qaStatus === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
              qaStatus === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
            ]">
              {{ qaStatus }}
            </div>
          </div>
          <div class="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              class="h-full bg-blue-500 transition-all duration-1000" 
              :style="{ width: qaStatus === 'checking' ? '60%' : '100%' }"
            ></div>
          </div>
        </div>

        <!-- Metrics Grid -->
        <div class="grid grid-cols-1 gap-4">
          <div class="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
            <div class="flex items-center gap-3 text-blue-400">
              <Cpu :size="18" />
              <span class="text-sm font-medium text-white/90">Asset Topology</span>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <div class="text-[10px] uppercase text-white/30 font-bold">Polygons</div>
                <div class="text-lg font-bold tracking-tighter">{{ metrics.polygons.toLocaleString() }}</div>
              </div>
              <div>
                <div class="text-[10px] uppercase text-white/30 font-bold">Materials</div>
                <div class="text-lg font-bold tracking-tighter">{{ metrics.materials }}</div>
              </div>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
            <div class="flex items-center gap-3 text-purple-400">
              <Layers :size="18" />
              <span class="text-sm font-medium text-white/90">Resource Impact</span>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <div class="text-[10px] uppercase text-white/30 font-bold">File Size</div>
                <div class="text-lg font-bold tracking-tighter">{{ metrics.fileSize }}</div>
              </div>
              <div>
                <div class="text-[10px] uppercase text-white/30 font-bold">Draw Calls</div>
                <div class="text-lg font-bold tracking-tighter">{{ metrics.drawCalls }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Validation Messages -->
        <div class="flex-1 space-y-3">
          <div v-if="qaStatus === 'passed'" class="flex gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-300">
            <ShieldCheck :size="16" class="shrink-0" />
            <span>Asset meets enterprise performance standards for mobile & web.</span>
          </div>
          <div v-if="qaStatus === 'warning'" class="flex gap-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-xs text-yellow-300">
            <AlertTriangle :size="16" class="shrink-0" />
            <span>High polygon count detected. May impact performance on mobile devices.</span>
          </div>
          <div v-if="qaStatus === 'error'" class="flex gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300">
            <AlertTriangle :size="16" class="shrink-0" />
            <span>Critical polygon limit exceeded. Asset rejected from production pipeline.</span>
          </div>
        </div>

        <button 
          :disabled="qaStatus === 'checking'"
          class="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-500/20"
        >
          {{ qaStatus === 'error' ? 'Request Topology Optimization' : 'Approve for Production' }}
        </button>
      </aside>
    </main>

    <!-- Texture Overlay -->
    <div class="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-dark.png')]"></div>
  </div>
</template>

<style scoped>
.animate-in {
  animation-fill-mode: forwards;
}
</style>
