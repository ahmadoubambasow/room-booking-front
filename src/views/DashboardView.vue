
<script setup>
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'
import {
  DoorOpen,
  CalendarDays,
  ClipboardList,
  Users
} from 'lucide-vue-next'

const authStore = useAuthStore()

// Les indicateurs seront alimentés par l'API dans une prochaine étape.
const managerCards = [
  {
    title: 'Gestion des salles',
    description: 'Consulter et gérer les salles universitaires.',
    icon: DoorOpen
  },
  {
    title: 'Réservations',
    description: 'Consulter et traiter les demandes de réservation.',
    icon: CalendarDays
  },
  {
    title: 'Utilisateurs',
    description: 'Consulter les utilisateurs de la plateforme.',
    icon: Users
  }
]

const teacherCards = [
  {
    title: 'Salles disponibles',
    description: 'Consulter les espaces disponibles à la réservation.',
    icon: DoorOpen
  },
  {
    title: 'Mes réservations',
    description: 'Suivre vos demandes de réservation.',
    icon: ClipboardList
  },
  {
    title: 'Nouvelle réservation',
    description: 'Préparer une nouvelle demande de réservation.',
    icon: CalendarDays
  }
]
</script>

<template>
  <DashboardLayout>

    <!-- Accueil adapté au rôle connecté -->
    <section class="mb-8">
      <p class="text-sm text-blue-600 font-semibold uppercase tracking-wide">
        {{ authStore.role }}
      </p>

      <h1 class="text-3xl font-bold text-slate-900 mt-2">
        Bienvenue sur URBS !
      </h1>

      <p class="text-slate-500 mt-2">
        {{
          authStore.isManager
            ? 'Gérez les salles et les réservations de votre établissement.'
            : 'Consultez les salles et gérez vos demandes de réservation.'
        }}
      </p>
    </section>

    <!-- Raccourcis du gestionnaire -->
    <section v-if="authStore.isManager">
      <h2 class="text-lg font-semibold text-slate-800 mb-5">
        Administration
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <article
          v-for="card in managerCards"
          :key="card.title"
          class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition"
        >
          <div class="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-5">
            <component :is="card.icon" :size="24" />
          </div>

          <h3 class="font-semibold text-slate-900">
            {{ card.title }}
          </h3>

          <p class="text-sm text-slate-500 mt-2">
            {{ card.description }}
          </p>
        </article>
      </div>
    </section>

    <!-- Raccourcis de l'enseignant -->
    <section v-else-if="authStore.isTeacher">
      <h2 class="text-lg font-semibold text-slate-800 mb-5">
        Mon espace enseignant
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <article
          v-for="card in teacherCards"
          :key="card.title"
          class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition"
        >
          <div class="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-5">
            <component :is="card.icon" :size="24" />
          </div>

          <h3 class="font-semibold text-slate-900">
            {{ card.title }}
          </h3>

          <p class="text-sm text-slate-500 mt-2">
            {{ card.description }}
          </p>
        </article>
      </div>
    </section>

    <!-- Cas d'un rôle non reconnu -->
    <section v-else class="bg-white p-6 rounded-xl border border-red-200">
      <p class="text-red-600 font-medium">
        Votre rôle n'est pas reconnu. Veuillez vous reconnecter.
      </p>
    </section>

  </DashboardLayout>
</template>
