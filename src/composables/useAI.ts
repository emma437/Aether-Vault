import { ref } from 'vue'
import { useAIStore, type Message } from '@/stores/aiStore'
import { useAssetStore } from '@/stores/assetStore'

export const useAI = () => {
  const aiStore = useAIStore()
  const assetStore = useAssetStore()
  const isAutoScrollEnabled = ref(true)

  /**
   * AI Agent Middleware: Intercepts commands from the stream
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
    
    // 2. Prepare Assistant Message
    const assistantId = crypto.randomUUID()
    aiStore.addMessage({
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true
    })

    // 3. Simulate Streaming with Middleware
    const fullRawResponse = generateMockResponse(query)
    let displayedText = ''
    let rawTextBuffer = ''
    
    // Split by characters to simulate real token-level streaming
    const chars = fullRawResponse.split('')
    
    for (let i = 0; i < chars.length; i++) {
      rawTextBuffer += chars[i]
      
      // Update the clean text for the UI
      // We strip any [CMD: ...] tags from the displayed text
      displayedText = rawTextBuffer.replace(/\[CMD: (.*)\((.*)\)\]/g, '').trim()
      aiStore.updateLastMessageContent(displayedText)
      
      // Real-time Command Interception (only if we find a complete tag)
      const commandMatch = rawTextBuffer.match(/\[CMD: (.*)\((.*)\)\]/)
      if (commandMatch) {
        const action = commandMatch[1]
        const params = commandMatch[2]
        executeCommand(action, params)
        
        // Remove the processed command from the buffer to avoid re-triggering
        rawTextBuffer = rawTextBuffer.replace(commandMatch[0], '')
      }

      await new Promise(r => setTimeout(r, 10 + Math.random() * 20))
    }

    aiStore.setStreaming(assistantId, false)
    aiStore.isTyping = false
  }

  const executeCommand = (action: string, params: string) => {
    console.log(`[AI Middleware] Dispatching Action: ${action} with Params: ${params}`)
    
    switch (action) {
      case 'FILTER_TYPE':
        assetStore.setFilterType(params.toLowerCase() as any)
        break
      case 'SEARCH':
        assetStore.setSearchQuery(params)
        break
      default:
        console.warn(`[AI Middleware] Unknown command: ${action}`)
    }
  }

  const generateMockResponse = (query: string): string => {
    const q = query.toLowerCase()
    if (q.includes('3d') || q.includes('模型')) {
      return "好的，正在為您篩選所有 3D 模型資產。系統已定位相關文件並優化了展示視圖。[CMD: FILTER_TYPE(3d)]"
    }
    if (q.includes('圖片') || q.includes('image')) {
      return "已收到指令。系統正在過濾圖片類別資產，請查看右側更新後的清單。[CMD: FILTER_TYPE(image)]"
    }
    if (q.includes('重置') || q.includes('reset') || q.includes('全部')) {
      return "已重置所有過濾條件，目前展示完整的企業資產庫。[CMD: FILTER_TYPE(all)][CMD: SEARCH()]"
    }
    if (q.includes('搜尋') || q.includes('search')) {
      const match = query.match(/(?:搜尋|search)\s*(.*)/i)
      const term = match ? match[1] : ''
      return `正在為您搜尋關鍵字「${term}」的相關資產...[CMD: SEARCH(${term})]`
    }
    return "我是 Aether-Vault 企業資產管理助手。我可以協助您進行資產檢索、品質合規檢核，或是優化您的媒體運營效率。請問今天需要處理什麼類型的資產？"
  }

  return {
    sendMessage,
    isAutoScrollEnabled
  }
}
