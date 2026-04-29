<script setup lang="ts">
import { type Message } from '@/stores/aiStore'
import { User, Bot } from 'lucide-vue-next'

defineProps<{
  message: Message
}>()
</script>

<template>
  <div 
    :class="[
      'flex gap-4 p-4 rounded-2xl transition-all duration-500 animate-in fade-in slide-in-from-bottom-4',
      message.role === 'assistant' ? 'bg-enterprise-100/50 mr-12' : 'bg-blue-600 text-white ml-12'
    ]"
  >
    <div :class="['w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm', message.role === 'assistant' ? 'bg-white text-blue-600' : 'bg-blue-500 text-white']">
      <Bot v-if="message.role === 'assistant'" :size="18" />
      <User v-else :size="18" />
    </div>
    
    <div class="flex-1 space-y-1 overflow-hidden">
      <div class="text-[10px] uppercase tracking-widest font-bold opacity-50 mb-1">
        {{ message.role === 'assistant' ? 'AI Navigator' : 'Enterprise User' }}
      </div>
      <div class="text-sm leading-relaxed whitespace-pre-wrap break-words">
        {{ message.content }}
        <span v-if="message.isStreaming" class="inline-block w-1.5 h-4 bg-blue-500 ml-1 animate-pulse align-middle"></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-in {
  animation-fill-mode: forwards;
}
</style>
