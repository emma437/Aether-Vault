<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { X, Maximize2, Minimize2, Download, Box, Image as ImageIcon } from 'lucide-vue-next'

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

// PostMessage Logic
const notifyParent = (type: string, payload = {}) => {
  window.parent.postMessage({ type, payload }, window.location.origin)
}

onMounted(() => {
  notifyParent('PREVIEWER_READY', { id: props.asset.id })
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
    <main class="flex-1 relative flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-enterprise-900 via-enterprise-950 to-black">
      <!-- High-end placeholder for 3D/Image -->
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
            <h3 class="text-xl font-bold text-white/90 uppercase tracking-tighter">3D Model Previewer</h3>
            <p class="text-xs text-white/40 max-w-[260px] mx-auto leading-relaxed">
              Establishing spatial coordinate system... <br/>
              Ready for &lt;model-viewer&gt; integration.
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
