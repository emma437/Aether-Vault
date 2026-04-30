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
    searchQuery: '',
    filterType: 'all' as AssetType | 'all',
  }),

  getters: {
    totalCount: (state) => state.assets.length,
    readyAssets: (state) => state.assets.filter(a => a.status === 'ready'),
    filteredAssets: (state) => {
      return state.assets.filter(asset => {
        const matchesSearch = asset.name.toLowerCase().includes(state.searchQuery.toLowerCase())
        const matchesType = state.filterType === 'all' || asset.type === state.filterType
        return matchesSearch && matchesType
      })
    }
  },

  actions: {
    setSearchQuery(query: string) {
      this.searchQuery = query
    },

    setFilterType(type: AssetType | 'all') {
      this.filterType = type
    },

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
     * Simulates RLS by using the userId as a seed for data generation.
     */
    generateMockAssets(count = 1000, userId = 'guest') {
      const types: AssetType[] = ['image', 'video', '3d', 'document']
      const mocks: Asset[] = Array.from({ length: count }).map((_, i) => {
        // Use userId to vary the data (e.g., prefixing name)
        const userPrefix = userId.split('-')[0].toUpperCase()
        return {
          id: `mock-${userId}-${i}`,
          name: `${userPrefix}_Asset_${i}.dat`,
          type: types[i % 4],
          url: `https://picsum.photos/seed/${userId}-${i}/400/300`,
          size: Math.floor(Math.random() * 5000000),
          status: 'ready',
          createdAt: Date.now() - Math.random() * 10000000,
        }
      })
      this.assets = mocks
    }
  }
})
