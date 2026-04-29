import { ref } from 'vue'
import { supabase, handleSupabaseError, isSupabaseConfigured } from '@/utils/supabase'
import { useAssetStore, type Asset } from '@/stores/assetStore'
import { checkFileIntegrity, validateFileSize } from '@/utils/validators'

export const useUpload = () => {
  const assetStore = useAssetStore()
  const isUploading = ref(false)
  const uploadProgress = ref(0)

  /**
   * Three-Step Upload Flow (With Mock Fallback)
   */
  const uploadAsset = async (file: File) => {
    try {
      isUploading.value = true
      uploadProgress.value = 0

      // 0. Pre-validation (Security)
      if (!validateFileSize(file)) throw new Error('File size exceeds 5MB limit.')
      const isValid = await checkFileIntegrity(file)
      if (!isValid) throw new Error('File integrity check failed (Magic Bytes mismatch).')

      // Step 1: Initialize local state (UI Feedback)
      const tempId = crypto.randomUUID()
      const newAsset: Asset = {
        id: tempId,
        name: file.name,
        type: getAssetType(file),
        url: '', 
        size: file.size,
        status: 'uploading',
        createdAt: Date.now(),
      }
      assetStore.addAsset(newAsset)

      let finalUrl = ''

      if (isSupabaseConfigured) {
        // Real Supabase Flow
        const filePath = `${Date.now()}_${file.name}`
        const { data, error } = await supabase.storage
          .from('assets')
          .upload(filePath, file)

        if (error) throw error
        const { data: { publicUrl } } = supabase.storage.from('assets').getPublicUrl(data.path)
        finalUrl = publicUrl
      } else {
        // Mock Flow for demo
        console.log('[Mock Upload] Starting simulation...')
        for (let p = 0; p <= 100; p += 20) {
          uploadProgress.value = p
          await new Promise(r => setTimeout(r, 200))
        }
        finalUrl = URL.createObjectURL(file)
      }

      // Step 3: Registration & Finalize
      assetStore.updateAssetStatus(tempId, 'ready')
      const asset = assetStore.assets.find(a => a.id === tempId)
      if (asset) asset.url = finalUrl

      return { success: true, url: finalUrl }
    } catch (err: any) {
      handleSupabaseError(err)
      return { success: false, error: err.message }
    } finally {
      isUploading.value = false
      uploadProgress.value = 0
    }
  }

  const getAssetType = (file: File): Asset['type'] => {
    if (file.type.startsWith('image/')) return 'image'
    if (file.type.startsWith('video/')) return 'video'
    if (file.name.endsWith('.glb') || file.name.endsWith('.gltf')) return '3d'
    return 'document'
  }

  return {
    uploadAsset,
    isUploading,
    uploadProgress
  }
}
