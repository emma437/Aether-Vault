<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAssetStore, type Asset } from '@/stores/assetStore'
import AssetCard from './AssetCard.vue'
import PreviewerPlugin from './PreviewerPlugin.vue'
import { Search, Filter, UploadCloud } from 'lucide-vue-next'
import { useUpload } from '@/composables/useUpload'
import { useAuthStore } from '@/stores/authStore'

const assetStore = useAssetStore()
const authStore = useAuthStore()
const { uploadAsset } = useUpload()

// Search & Filter Logic linked to Store
const searchQuery = computed({
  get: () => assetStore.searchQuery,
  set: (val) => assetStore.setSearchQuery(val)
})

const selectedType = computed({
  get: () => assetStore.filterType,
  set: (val: any) => assetStore.setFilterType(val)
})

const filteredAssets = computed(() => assetStore.filteredAssets)

// Previewer Logic
const selectedAsset = ref<Asset | null>(null)
const showPreviewer = ref(false)

const handleOpenPreview = (asset: Asset) => {
  selectedAsset.value = asset
  showPreviewer.value = true
}

// Virtual Scroll Logic
const containerRef = ref<HTMLElement | null>(null)
const scrollTop = ref(0)
const containerHeight = ref(0)
const itemHeight = 280 // Estimated height of a card + gap
const columns = ref(3)

const updateDimensions = () => {
  if (containerRef.value) {
    containerHeight.value = containerRef.value.clientHeight
    // Simple responsive column logic
    const width = containerRef.value.clientWidth
    if (width < 640) columns.value = 1
    else if (width < 1024) columns.value = 2
    else columns.value = 3
  }
}

const handleScroll = (e: Event) => {
  scrollTop.value = (e.target as HTMLElement).scrollTop
}

onMounted(() => {
  updateDimensions()
  window.addEventListener('resize', updateDimensions)
  
  // Simulated RLS: Fetch assets for the current user
  if (authStore.user) {
    assetStore.generateMockAssets(1000, authStore.user.id)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', updateDimensions)
})

const visibleAssets = computed(() => {
  const rowHeight = itemHeight
  const startRow = Math.floor(scrollTop.value / rowHeight)
  const visibleRows = Math.ceil(containerHeight.value / rowHeight) + 1
  
  const startIndex = startRow * columns.value
  const endIndex = (startRow + visibleRows) * columns.value
  
  return filteredAssets.value.slice(
    Math.max(0, startIndex - columns.value * 2), // Buffer
    Math.min(filteredAssets.value.length, endIndex + columns.value * 2)
  )
})

const totalHeight = computed(() => {
  const rows = Math.ceil(filteredAssets.value.length / columns.value)
  return rows * itemHeight
})

const offsetY = computed(() => {
  const rowHeight = itemHeight
  const startRow = Math.max(0, Math.floor(scrollTop.value / rowHeight) - 2)
  return startRow * rowHeight
})

// Upload Handling
const fileInput = ref<HTMLInputElement | null>(null)
const triggerUpload = () => fileInput.value?.click()
const handleFileChange = async (e: Event) => {
  const files = (e.target as HTMLInputElement).files
  if (files && files.length > 0) {
    await uploadAsset(files[0])
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Toolbar -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-4 flex-1 max-w-xl">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-enterprise-400" :size="18" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search enterprise assets..." 
            class="w-full pl-10 pr-4 py-2 bg-white border border-enterprise-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <select 
          v-model="selectedType"
          class="flex items-center gap-2 px-4 py-2 border border-enterprise-200 rounded-lg bg-white hover:bg-enterprise-50 transition-colors outline-none text-sm"
        >
          <option value="all">All Types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="3d">3D Models</option>
          <option value="document">Documents</option>
        </select>

        <!-- AI Status Indicator -->
        <Transition name="fade">
          <div v-if="assetStore.filterType !== 'all' || assetStore.searchQuery" class="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium border border-blue-100 animate-pulse">
            <Filter :size="12" />
            AI Optimized View
            <button @click="assetStore.setFilterType('all'); assetStore.setSearchQuery('')" class="hover:text-blue-800 ml-1">✕</button>
          </div>
        </Transition>
      </div>
      
      <div class="flex items-center gap-3">
        <input type="file" ref="fileInput" class="hidden" @change="handleFileChange" />
        <button 
          @click="triggerUpload"
          class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <UploadCloud :size="20" />
          <span>Upload Asset</span>
        </button>
      </div>
    </div>

    <!-- Virtual Grid Container -->
    <div 
      ref="containerRef"
      class="flex-1 overflow-y-auto pr-2 custom-scrollbar"
      @scroll="handleScroll"
    >
      <div :style="{ height: `${totalHeight}px`, position: 'relative' }">
        <div 
          class="grid gap-6"
          :class="{
            'grid-cols-1': columns === 1,
            'grid-cols-2': columns === 2,
            'grid-cols-3': columns === 3
          }"
          :style="{ transform: `translateY(${offsetY}px)` }"
        >
          <AssetCard 
            v-for="asset in visibleAssets" 
            :key="asset.id" 
            :asset="asset" 
            @preview="handleOpenPreview"
          />
        </div>
      </div>
    </div>

    <!-- Previewer Modal (Simulation of Iframe environment) -->
    <Transition name="fade">
      <div v-if="showPreviewer && selectedAsset" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-12">
        <div class="absolute inset-0 bg-enterprise-950/80 backdrop-blur-sm" @click="showPreviewer = false"></div>
        <div class="relative w-full h-full max-w-6xl bg-enterprise-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-300">
          <PreviewerPlugin 
            :asset="{
              id: selectedAsset.id,
              url: selectedAsset.url,
              type: selectedAsset.type,
              name: selectedAsset.name
            }" 
            @close="showPreviewer = false"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>
