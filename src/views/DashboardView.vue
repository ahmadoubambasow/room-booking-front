
<script setup>
import { useRouter } from 'vue-router'
import { Building2, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Déconnexion et retour à la page de connexion.
function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <main class="min-h-screen bg-slate-100 flex items-center justify-center p-6">
    <section class="bg-white rounded-2xl shadow-lg p-10 max-w-lg w-full text-center">

      <Building2 :size="48" class="mx-auto text-blue-700 mb-5" />

      <h1 class="text-2xl font-bold text-slate-900">
        Connexion réussie !
      </h1>

      <p class="text-slate-500 mt-3">
        Bienvenue sur URBS. Votre espace de travail sera disponible ici.
      </p>

      <button
        @click="handleLogout"
        class="mt-8 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-lg transition"
      >
        <LogOut :size="18" />
        Se déconnecter
      </button>

    </section>
  </main>
</template>
