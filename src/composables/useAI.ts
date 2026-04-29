import { ref } from 'vue'
import { useAIStore, type Message } from '@/stores/aiStore'
import { useAssetStore } from '@/stores/assetStore'

export const useAI = () => {
  const aiStore = useAIStore()
  const assetStore = useAssetStore()
  const isAutoScrollEnabled = ref(true)

  /**
   * Mock Streaming Logic with Command Parsing
   */
  const sendMessage = async (query: string) => {
    // 1. Add User Message
    aiStore.addMessage({
      id: crypto.randomUUID(),
      role: 'user',
      content: query,
      timestamp: Date.now()
    })

    aiStore.isTyping = true
    
    // 2. Prepare Assistant Message (Empty initially)
    const assistantId = crypto.randomUUID()
    aiStore.addMessage({
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true
    })

    // 3. Simulate Streaming
    const fullResponse = generateMockResponse(query)
    let currentText = ''
    const words = fullResponse.split(' ')

    for (let i = 0; i < words.length; i++) {
      currentText += (i === 0 ? '' : ' ') + words[i]
      aiStore.updateLastMessageContent(currentText)
      
      // Variable delay for realism
      await new Promise(r => setTimeout(r, 30 + Math.random() * 50))
    }

    aiStore.setStreaming(assistantId, false)
    aiStore.isTyping = false

    // 4. Command Interception
    checkForCommands(fullResponse)
  }

  const generateMockResponse = (query: string): string => {
    const q = query.toLowerCase()
    if (q.includes('3d') || q.includes('模型')) {
      return "好的，正在為您篩選所有 3D 模型資產。系統已定位相關文件並優化了展示視圖。 [CMD: FILTER_TYPE(3d)]"
    }
    if (q.includes('圖片') || q.includes('image')) {
      return "已收到指令。系統正在過濾圖片類別資產，目前庫中共有多張符合條件的媒體文件。 [CMD: FILTER_TYPE(image)]"
    }
    return "我是 Aether-Vault 智慧助手，我可以幫您管理企業資產、篩選特定格式，或是協助您完成三段式上傳流程。請問有什麼我可以幫您的？"
  }

  const checkForCommands = (text: string) => {
    const match = text.match(/\[CMD: (.*)\((.*)\)\]/)
    if (match) {
      const action = match[1]
      const params = match[2].toLowerCase()
      
      if (action === 'FILTER_TYPE') {
        console.log(`[AI Command] Filtering by type: ${params}`)
        // Update the asset store (we add a mock filter for demonstration)
        const allMocks = assetStore.assets
        if (params === 'all') {
          assetStore.generateMockAssets(1000)
        } else {
          assetStore.setAssets(allMocks.filter(a => a.type === params))
        }
      }
    }
  }

  return {
    sendMessage,
    isAutoScrollEnabled
  }
}
