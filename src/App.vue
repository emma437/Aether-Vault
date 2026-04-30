<script setup lang="ts">
import { onMounted } from 'vue'
import { LayoutDashboard, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/authStore'
import { useAssetStore } from '@/stores/assetStore'
import AssetList from '@/components/asset/AssetList.vue'
import ChatBox from '@/components/ai/ChatBox.vue'
import LoginView from '@/views/LoginView.vue'

const authStore = useAuthStore()
const assetStore = useAssetStore()

onMounted(async () => {
  await authStore.initialize()
})

const handleLogout = async () => {
  await authStore.logout()
  assetStore.setAssets([]) 
}
</script>

<template>
  <div v-if="!authStore.isAuthenticated">
    <LoginView />
  </div>
  
  <div v-else class="flex h-screen bg-enterprise-50 animate-in fade-in duration-700">
    <!-- Sidebar -->
    <aside class="w-64 bg-enterprise-900 text-white flex flex-col">
      <div class="p-6 text-xl font-bold border-b border-enterprise-800 flex items-center gap-2">
        <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <span class="text-xs">AV</span>
        </div>
        Aether-Vault
      </div>
      
      <div class="flex-1 p-4">
        <div class="bg-enterprise-800/50 rounded-xl p-4 border border-white/5">
          <div class="text-enterprise-400 text-xs font-bold uppercase tracking-widest mb-4">Operations Hub</div>
          <div class="space-y-4">
            <div>
              <div class="text-white/30 text-[10px] uppercase font-bold">Storage Used</div>
              <div class="text-xl font-bold">4.2 GB</div>
            </div>
            <div>
              <div class="text-white/30 text-[10px] uppercase font-bold">Active Assets</div>
              <div class="text-xl font-bold">{{ assetStore.totalCount }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="p-4 border-t border-enterprise-800">
        <button 
          @click="handleLogout"
          class="w-full flex items-center gap-3 p-3 hover:bg-red-500/10 rounded-lg transition-colors text-red-400"
        >
          <LogOut :size="20" />
          Sign Out
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <header class="h-16 bg-white border-b border-enterprise-200 flex items-center justify-between px-8 shrink-0">
        <h2 class="text-lg font-semibold uppercase tracking-tight text-enterprise-700 flex items-center gap-2">
          <LayoutDashboard :size="20" />
          Enterprise Asset Hub
        </h2>
        <div class="flex items-center gap-4">
          <div class="text-sm text-right">
            <div class="font-bold text-enterprise-900">{{ authStore.user?.name }}</div>
            <div class="text-enterprise-500 text-xs">{{ authStore.user?.email }}</div>
          </div>
          <img 
            v-if="authStore.user?.avatar" 
            :src="authStore.user.avatar" 
            class="w-10 h-10 rounded-full border border-enterprise-200 bg-enterprise-100"
          />
          <div v-else class="w-10 h-10 bg-enterprise-200 rounded-full flex items-center justify-center font-bold text-enterprise-600">
            {{ authStore.user?.name.charAt(0) }}
          </div>
        </div>
      </header>

      <!-- Content Area: Integrated Hub -->
      <section class="flex-1 overflow-hidden p-8 grid grid-cols-12 gap-8 h-full">
        <!-- Asset List Section -->
        <div class="col-span-12 xl:col-span-8 h-full min-h-0">
          <AssetList />
        </div>
        <!-- AI Navigator Panel -->
        <div class="hidden xl:block xl:col-span-4 h-full min-h-0">
          <ChatBox />
        </div>
      </section>
    </main>
  </div>
</template>

<style>
/* Base layout styles */
</style>
