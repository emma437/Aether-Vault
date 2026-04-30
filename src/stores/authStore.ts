import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '@/utils/supabase'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loading: false,
    initialized: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
  },

  actions: {
    async initialize() {
      if (this.initialized) return
      
      this.loading = true
      if (isSupabaseConfigured) {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          this.user = {
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.user_metadata.full_name || 'Enterprise User',
            avatar: session.user.user_metadata.avatar_url
          }
        }
      }
      this.initialized = true
      this.loading = false
    },

    /**
     * Mock Login for Portfolio Demonstration
     */
    async mockLogin(type: 'admin' | 'member' = 'member') {
      this.loading = true
      await new Promise(r => setTimeout(r, 800)) // Simulate network delay
      
      this.user = {
        id: type === 'admin' ? 'admin-uuid-1234' : 'member-uuid-5678',
        email: `${type}@enterprise.com`,
        name: type === 'admin' ? 'System Administrator' : 'Project Member',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${type}`
      }
      
      this.loading = false
    },

    async logout() {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut()
      }
      this.user = null
      // Clear other stores if necessary
    }
  }
})
