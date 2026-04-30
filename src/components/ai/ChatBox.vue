<script setup lang="ts">
import { ref, onUpdated, nextTick } from 'vue'
import { useAIStore } from '@/stores/aiStore'
import { useAI } from '@/composables/useAI'
import MessageBubble from './MessageBubble.vue'
import { Send, Sparkles, Trash2 } from 'lucide-vue-next'

const aiStore = useAIStore()
const { sendMessage, isAutoScrollEnabled } = useAI()

const userInput = ref('')
const scrollContainer = ref<HTMLElement | null>(null)

const handleSend = async () => {
  if (!userInput.value.trim() || aiStore.isTyping) return
  const query = userInput.value
  userInput.value = ''
  await sendMessage(query)
}

const scrollToBottom = () => {
  if (scrollContainer.value && isAutoScrollEnabled.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

// Simple logic to detect user scrolling up
const handleScroll = () => {
  if (!scrollContainer.value) return
  const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
  const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
  isAutoScrollEnabled.value = isAtBottom
}

onUpdated(() => {
  nextTick(() => {
    scrollToBottom()
  })
})
</script>

<template>
  <div class="flex flex-col h-full w-full bg-white border border-enterprise-200 rounded-2xl shadow-xl overflow-hidden relative">
    <!-- Texture Overlay -->
    <div class="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>

    <!-- Header -->
    <div class="px-6 py-4 bg-enterprise-900 text-white flex items-center justify-between relative z-10">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <Sparkles :size="18" class="text-white" />
        </div>
        <div>
          <div class="font-bold text-sm tracking-tight">AI Navigator</div>
          <div class="text-[10px] text-blue-400 font-medium uppercase tracking-widest">Enterprise Assistant</div>
        </div>
      </div>
      <button 
        @click="aiStore.clearHistory"
        class="p-2 hover:bg-enterprise-800 rounded-lg transition-colors text-enterprise-400 hover:text-white"
        title="Clear History"
      >
        <Trash2 :size="18" />
      </button>
    </div>

    <!-- Message List -->
    <div 
      ref="scrollContainer"
      class="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative z-10"
      @scroll="handleScroll"
    >
      <div v-if="aiStore.messages.length === 0" class="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
        <div class="w-16 h-16 bg-enterprise-50 rounded-2xl flex items-center justify-center">
          <Sparkles :size="32" class="text-enterprise-300" />
        </div>
        <div>
          <h3 class="font-bold text-enterprise-900">Welcome to Aether-Vault AI</h3>
          <p class="text-sm text-enterprise-500 max-w-[240px] mt-1">
            Ask me to filter assets, check status, or help with your upload workflow.
          </p>
        </div>
      </div>
      
      <MessageBubble 
        v-for="msg in aiStore.messages" 
        :key="msg.id" 
        :message="msg" 
      />
    </div>

    <!-- Input Area -->
    <div class="p-4 bg-enterprise-50 border-t border-enterprise-200 relative z-10">
      <div class="relative flex items-center">
        <input 
          v-model="userInput"
          @keydown.enter="handleSend"
          type="text" 
          placeholder="Type a command or ask a question..." 
          class="w-full pl-4 pr-12 py-3 bg-white border border-enterprise-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm shadow-sm"
          :disabled="aiStore.isTyping"
        />
        <button 
          @click="handleSend"
          :disabled="!userInput.trim() || aiStore.isTyping"
          class="absolute right-2 p-2 bg-enterprise-900 text-white rounded-lg hover:bg-blue-600 disabled:opacity-30 disabled:hover:bg-enterprise-900 transition-all shadow-md"
        >
          <Send :size="18" />
        </button>
      </div>
      <div class="mt-2 flex justify-between px-1">
        <span class="text-[10px] text-enterprise-400 font-medium">Ready for commands...</span>
        <span class="text-[10px] text-enterprise-400 font-medium">L3 Rules Active</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
</style>
