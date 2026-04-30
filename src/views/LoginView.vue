<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import { ShieldCheck, Lock, User, Briefcase } from 'lucide-vue-next'

const authStore = useAuthStore()

const handleLogin = async (type: 'admin' | 'member') => {
  await authStore.mockLogin(type)
}
</script>

<template>
  <div class="min-h-screen bg-enterprise-950 flex items-center justify-center p-4">
    <!-- Decorative background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full"></div>
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full"></div>
    </div>

    <div class="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-700">
      <div class="bg-enterprise-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldCheck class="text-white" :size="32" />
          </div>
          <h1 class="text-2xl font-bold text-white tracking-tight">Aether-Vault</h1>
          <p class="text-white/40 text-sm mt-2 font-medium uppercase tracking-widest">Enterprise Access Gateway</p>
        </div>

        <div class="space-y-4">
          <button 
            @click="handleLogin('admin')"
            class="w-full group relative flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-blue-500/50 rounded-2xl transition-all"
          >
            <div class="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
              <Lock class="text-blue-400" :size="20" />
            </div>
            <div class="text-left">
              <div class="text-white font-bold">Admin Portal</div>
              <div class="text-white/30 text-xs">Full system orchestration access</div>
            </div>
            <div class="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
              <div class="px-2 py-1 bg-blue-500 text-[10px] font-bold text-white rounded uppercase">Select</div>
            </div>
          </button>

          <button 
            @click="handleLogin('member')"
            class="w-full group relative flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/50 rounded-2xl transition-all"
          >
            <div class="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
              <User class="text-purple-400" :size="20" />
            </div>
            <div class="text-left">
              <div class="text-white font-bold">Member Access</div>
              <div class="text-white/30 text-xs">Project-specific asset management</div>
            </div>
            <div class="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
              <div class="px-2 py-1 bg-purple-500 text-[10px] font-bold text-white rounded uppercase">Select</div>
            </div>
          </button>
        </div>

        <div class="mt-8 pt-6 border-t border-white/5 text-center">
          <div class="flex items-center justify-center gap-2 text-white/20 text-[10px] uppercase font-bold tracking-widest">
            <Briefcase :size="12" />
            Role-Based Access Control Active
          </div>
        </div>
      </div>

      <!-- Portfolio Note -->
      <div class="mt-6 text-center animate-in slide-in-from-bottom-4 duration-1000 delay-300 fill-mode-both">
        <p class="text-white/30 text-xs italic">
          This is a demonstration of the RLS (Row Level Security) architecture. <br/>
          Select a role to see how data boundaries are enforced.
        </p>
      </div>
    </div>
  </div>
</template>
