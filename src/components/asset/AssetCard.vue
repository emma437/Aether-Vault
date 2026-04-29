<script setup lang="ts">
import { type Asset } from '@/stores/assetStore'
import { FileText, Image as ImageIcon, Box, Video, MoreVertical, ExternalLink } from 'lucide-vue-next'

const props = defineProps<{
  asset: Asset
}>()

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getIcon = (type: Asset['type']) => {
  switch (type) {
    case 'image': return ImageIcon
    case 'video': return Video
    case '3d': return Box
    default: return FileText
  }
}
const emit = defineEmits(['preview'])

const handlePreview = () => {
  if (props.asset.status === 'ready') {
    emit('preview', props.asset)
  }
}
</script>

<template>
  <div class="group relative bg-white border border-enterprise-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-300">
    <!-- Preview Area -->
    <div 
      @click="handlePreview"
      class="aspect-video bg-enterprise-100 flex items-center justify-center relative overflow-hidden cursor-pointer"
    >
      <template v-if="asset.status === 'ready'">
        <img v-if="asset.type === 'image'" :src="asset.url" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div v-else class="text-enterprise-400">
          <component :is="getIcon(asset.type)" :size="48" />
        </div>
      </template>
      
      <!-- Uploading Overlay -->
      <div v-if="asset.status === 'uploading'" class="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
        <div class="w-full h-1.5 bg-enterprise-100 rounded-full overflow-hidden mb-2">
          <div class="h-full bg-blue-500 animate-pulse w-full"></div>
        </div>
        <span class="text-xs font-medium text-enterprise-600 uppercase tracking-wider">Uploading...</span>
      </div>

      <!-- Action Overlay (Hover) -->
      <div class="absolute inset-0 bg-enterprise-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
        <button 
          @click="handlePreview"
          class="p-2 bg-white rounded-lg text-enterprise-900 hover:bg-blue-500 hover:text-white transition-colors"
        >
          <ExternalLink :size="18" />
        </button>
        <button class="p-2 bg-white rounded-lg text-enterprise-900 hover:bg-blue-500 hover:text-white transition-colors">
          <MoreVertical :size="18" />
        </button>
      </div>
    </div>

    <!-- Info Area -->
    <div class="p-4">
      <div class="flex items-start justify-between gap-2 mb-1">
        <h3 class="font-medium text-enterprise-900 truncate flex-1" :title="asset.name">
          {{ asset.name }}
        </h3>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-enterprise-100 text-enterprise-600 uppercase">
          {{ asset.type }}
        </span>
      </div>
      <div class="flex items-center justify-between text-xs text-enterprise-500">
        <span>{{ formatSize(asset.size) }}</span>
        <span>{{ new Date(asset.createdAt).toLocaleDateString() }}</span>
      </div>
    </div>
  </div>
</template>
