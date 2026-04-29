import { defineStore } from 'pinia'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isStreaming?: boolean
}

export const useAIStore = defineStore('ai', {
  state: () => ({
    messages: [] as Message[],
    isTyping: false,
    currentQuery: '',
  }),

  actions: {
    addMessage(message: Message) {
      this.messages.push(message)
    },
    
    updateLastMessageContent(content: string) {
      if (this.messages.length > 0) {
        this.messages[this.messages.length - 1].content = content
      }
    },

    setStreaming(id: string, isStreaming: boolean) {
      const msg = this.messages.find(m => m.id === id)
      if (msg) msg.isStreaming = isStreaming
    },

    clearHistory() {
      this.messages = []
    }
  }
})
