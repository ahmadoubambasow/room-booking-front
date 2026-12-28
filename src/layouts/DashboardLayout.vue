
<script setup>
import { useRouter } from 'vue-router'
import {
  Building2,
  LayoutDashboard,
  DoorOpen,
  CalendarDays,
  ClipboardList,
  Users,
  LogOut,
  GraduationCap,
  ShieldCheck
} from 'lucide-vue-next'

import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Les entrées du menu dépendent du rôle de l'utilisateur connecté.
const navigation = authStore.isManager
  ? [
      { label: 'Tableau de bord', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Salles', path: '/rooms', icon: DoorOpen },
      { label: 'Réservations', path: '/reservations', icon: CalendarDays },
      { label: 'Utilisateurs', path: '/users', icon: Users }
    ]
  : [
      { label: 'Tableau de bord', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Salles disponibles', path: '/rooms', icon: DoorOpen },
      { label: 'Mes réservations', path: '/reservations', icon: ClipboardList }
    ]

// Déconnexion et retour à la page de connexion.
function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex">

    <!-- Menu latéral -->
    <aside class="w-64 bg-slate-950 text-white flex flex-col shrink-0">

      <!-- Identité de l'application -->
      <div class="h-20 flex items-center gap-3 px-6 border-b border-slate-800">
        <div class="bg-blue-600 p-2 rounded-lg">
          <Building2 :size="24" />
        </div>
        <div>
          <h1 class="text-xl font-bold tracking-wide">URBS</h1>
          <p class="text-xs text-slate-400">University Room Booking</p>
        </div>
      </div>

      <!-- Informations du profil -->
      <div class="px-5 py-6 border-b border-slate-800">
        <div class="flex items-center gap-3">
          <div class="bg-slate-800 rounded-full p-3">
            <ShieldCheck v-if="authStore.isManager" :size="22" />
            <GraduationCap v-else :size="22" />
          </div>
          <div>
            <p class="font-semibold text-sm">
              {{ authStore.isManager ? 'Administrateur' : 'Enseignant' }}
            </p>
            <p class="text-xs text-slate-400">
              {{ authStore.role }}
            </p>
          </div>
        </div>
      </div>

      <!-- Navigation principale -->
      <nav class="flex-1 px-4 py-6 space-y-2">
        <p class="text-xs uppercase tracking-wider text-slate-500 px-3 mb-4">
          Navigation
        </p>

        <RouterLink
          v-for="item in navigation"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition"
          active-class="bg-blue-600 text-white hover:bg-blue-600"
        >
          <component :is="item.icon" :size="19" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- Déconnexion -->
      <div class="p-4 border-t border-slate-800">
        <button
          @click="handleLogout"
          class="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-slate-300 hover:bg-red-600 hover:text-white transition"
        >
          <LogOut :size="19" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </aside>

    <!-- Zone principale -->
    <div class="flex-1 min-w-0 flex flex-col">

      <!-- Barre supérieure -->
      <header class="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">
            Espace de travail
          </h2>
          <p class="text-sm text-slate-500">
            Gestion des espaces universitaires
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
            {{ authStore.isManager ? 'M' : 'E' }}
          </div>
          <span class="text-sm font-medium text-slate-700">
            {{ authStore.role }}
          </span>
        </div>
      </header>

      <!-- Contenu des différentes pages -->
      <main class="flex-1 p-6 md:p-8 overflow-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
