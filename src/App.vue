<script setup lang="ts">
import { ref } from 'vue'
import { LayoutDashboard, Library, MessageSquare, Settings } from 'lucide-vue-next'
import AssetList from '@/components/asset/AssetList.vue'
import ChatBox from '@/components/ai/ChatBox.vue'

const currentView = ref('assets')
</script>

<template>
  <div class="flex h-screen bg-enterprise-50">
    <!-- Sidebar -->
    <aside class="w-64 bg-enterprise-900 text-white flex flex-col">
      <div class="p-6 text-xl font-bold border-b border-enterprise-800 flex items-center gap-2">
        <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <span class="text-xs">AV</span>
        </div>
        Aether-Vault
      </div>
      
      <nav class="flex-1 p-4 space-y-2">
        <button 
          @click="currentView = 'dashboard'"
          :class="['w-full flex items-center gap-3 p-3 rounded-lg transition-colors', currentView === 'dashboard' ? 'bg-enterprise-800 text-blue-400' : 'hover:bg-enterprise-800']"
        >
          <LayoutDashboard :size="20" />
          Dashboard
        </button>
        <button 
          @click="currentView = 'assets'"
          :class="['w-full flex items-center gap-3 p-3 rounded-lg transition-colors', currentView === 'assets' ? 'bg-enterprise-800 text-blue-400' : 'hover:bg-enterprise-800']"
        >
          <Library :size="20" />
          Asset Library
        </button>
        <button 
          @click="currentView = 'ai'"
          :class="['w-full flex items-center gap-3 p-3 rounded-lg transition-colors', currentView === 'ai' ? 'bg-enterprise-800 text-blue-400' : 'hover:bg-enterprise-800']"
        >
          <MessageSquare :size="20" />
          AI Navigator
        </button>
      </nav>

      <div class="p-4 border-t border-enterprise-800">
        <button class="w-full flex items-center gap-3 p-3 hover:bg-enterprise-800 rounded-lg transition-colors">
          <Settings :size="20" />
          Settings
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <header class="h-16 bg-white border-b border-enterprise-200 flex items-center justify-between px-8 shrink-0">
        <h2 class="text-lg font-semibold uppercase tracking-tight text-enterprise-700">
          {{ currentView === 'assets' ? 'Asset Management Hub' : 'Enterprise Insights' }}
        </h2>
        <div class="flex items-center gap-4">
          <div class="text-sm text-right">
            <div class="font-medium">Admin User</div>
            <div class="text-enterprise-500 text-xs">Enterprise Plan</div>
          </div>
          <div class="w-10 h-10 bg-enterprise-200 rounded-full flex items-center justify-center font-bold text-enterprise-600">
            AD
          </div>
        </div>
      </header>

      <!-- Content Area -->
      <section class="flex-1 overflow-hidden p-8">
        <div v-if="currentView === 'assets'" class="h-full">
          <AssetList />
        </div>
        <div v-else-if="currentView === 'ai'" class="h-full max-w-4xl mx-auto">
          <ChatBox />
        </div>
        <div v-else class="max-w-6xl mx-auto">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white p-6 rounded-xl border border-enterprise-200 shadow-sm">
              <div class="text-enterprise-500 text-sm mb-1">Total Assets</div>
              <div class="text-3xl font-bold">1,284</div>
            </div>
            <div class="bg-white p-6 rounded-xl border border-enterprise-200 shadow-sm">
              <div class="text-enterprise-500 text-sm mb-1">Storage Used</div>
              <div class="text-3xl font-bold">4.2 GB</div>
            </div>
            <div class="bg-white p-6 rounded-xl border border-enterprise-200 shadow-sm">
              <div class="text-enterprise-500 text-sm mb-1">AI Inquiries</div>
              <div class="text-3xl font-bold">85</div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-enterprise-200 shadow-sm h-96 flex flex-col items-center justify-center text-enterprise-400">
            <p class="italic mb-4">Module visualization in progress...</p>
            <button @click="currentView = 'assets'" class="text-blue-500 hover:underline">View Asset Library</button>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style>
/* Base layout styles */
</style>
