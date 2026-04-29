import { defineStore } from 'pinia'

export type AssetType = 'image' | 'video' | '3d' | 'document'
export type AssetStatus = 'uploading' | 'processing' | 'ready' | 'error'

export interface Asset {
  id: string
  name: string
  type: AssetType
  url: string
  size: number
  status: AssetStatus
  createdAt: number
  thumbnail?: string
}

export const useAssetStore = defineStore('asset', {
  state: () => ({
    assets: [] as Asset[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    totalCount: (state) => state.assets.length,
    readyAssets: (state) => state.assets.filter(a => a.status === 'ready'),
  },

  actions: {
    setAssets(assets: Asset[]) {
      this.assets = assets
    },

    addAsset(asset: Asset) {
      this.assets.unshift(asset)
    },

    updateAssetStatus(id: string, status: AssetStatus) {
      const asset = this.assets.find(a => a.id === id)
      if (asset) asset.status = status
    },

    /**
     * Generates mock data for performance testing (Virtual Scroll)
     */
    generateMockAssets(count = 1000) {
      const types: AssetType[] = ['image', 'video', '3d', 'document']
      const mocks: Asset[] = Array.from({ length: count }).map((_, i) => ({
        id: `mock-${i}`,
        name: `Enterprise_Asset_${i}.dat`,
        type: types[i % 4],
        url: `https://picsum.photos/seed/${i}/400/300`,
        size: Math.floor(Math.random() * 5000000),
        status: 'ready',
        createdAt: Date.now() - Math.random() * 10000000,
      }))
      this.assets = mocks
    }
  }
})
