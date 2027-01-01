
<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'

import { roomService } from '@/services/roomService'
import { reservationService } from '@/services/reservationService'
import { userService } from '@/services/userService'

import {
  DoorOpen,
  CalendarDays,
  ClipboardList,
  Users,
  Clock,
  PlusCircle
} from 'lucide-vue-next'

const authStore = useAuthStore()

// Indicateurs affichés sur le tableau de bord.
const stats = ref({
  totalRooms: null,
  activeRooms: null,
  totalReservations: null,
  pendingReservations: null,
  myReservations: null,
  totalUsers: null
})

const isLoading = ref(true)
const hasError = ref(false)

/**
 * Extrait le nombre total d'éléments d'une réponse paginée.
 * Le backend renvoie notamment totalElements.
 */
function getTotal(response) {
  return Number(response?.totalElements ?? 0)
}

/**
 * Charge les statistiques selon le rôle de l'utilisateur.
 *
 * Chaque requête est indépendante : l'échec d'un endpoint
 * ne bloque pas le chargement des autres indicateurs.
 */
async function loadDashboardStats() {
  isLoading.value = true
  hasError.value = false

  const params = {
    page: 0,
    size: 1
  }

  try {
    if (authStore.isManager) {
      const results = await Promise.allSettled([
        roomService.getAllRooms(params),
        roomService.getActiveRooms(params),
        reservationService.getAllReservations(params),
        reservationService.getReservationsByStatus('PENDING', params),
        userService.getAllUsers(params)
      ])

      const [
        roomsResult,
        activeRoomsResult,
        reservationsResult,
        pendingResult,
        usersResult
      ] = results

      // Mise à jour indépendante de chaque indicateur.
      if (roomsResult.status === 'fulfilled') {
        stats.value.totalRooms = getTotal(roomsResult.value)
      }

      if (activeRoomsResult.status === 'fulfilled') {
        stats.value.activeRooms = getTotal(activeRoomsResult.value)
      }

      if (reservationsResult.status === 'fulfilled') {
        stats.value.totalReservations = getTotal(reservationsResult.value)
      }

      if (pendingResult.status === 'fulfilled') {
        stats.value.pendingReservations = getTotal(pendingResult.value)
      }

      if (usersResult.status === 'fulfilled') {
        stats.value.totalUsers = getTotal(usersResult.value)
      }

      hasError.value = results.some(
        result => result.status === 'rejected'
      )

    } else if (authStore.isTeacher) {
      const results = await Promise.allSettled([
        roomService.getActiveRooms(params),
        reservationService.getMyReservations(params)
      ])

      const [activeRoomsResult, myReservationsResult] = results

      if (activeRoomsResult.status === 'fulfilled') {
        stats.value.activeRooms = getTotal(activeRoomsResult.value)
      }

      if (myReservationsResult.status === 'fulfilled') {
        stats.value.myReservations = getTotal(myReservationsResult.value)
      }

      hasError.value = results.some(
        result => result.status === 'rejected'
      )
    }
  } catch (error) {
    console.error('Erreur lors du chargement du dashboard :', error)
    hasError.value = true
  } finally {
    isLoading.value = false
  }
}

// Les cartes sont adaptées au rôle de l'utilisateur connecté.
const dashboardCards = computed(() => {
  if (authStore.isManager) {
    return [
      {
        title: 'Gestion des salles',
        description: 'Consulter et gérer les salles universitaires.',
        value: stats.value.totalRooms,
        detail: `${stats.value.activeRooms ?? '—'} salles actives`,
        icon: DoorOpen,
        route: '/rooms'
      },
      {
        title: 'Réservations',
        description: 'Consulter toutes les demandes de réservation.',
        value: stats.value.totalReservations,
        detail: `${stats.value.pendingReservations ?? '—'} demandes en attente`,
        icon: CalendarDays,
        route: '/reservations'
      },
      {
        title: 'Demandes en attente',
        description: 'Examiner les demandes qui nécessitent une décision.',
        value: stats.value.pendingReservations,
        detail: 'À traiter',
        icon: Clock,
        route: '/reservations'
      },
      {
        title: 'Utilisateurs',
        description: 'Consulter les utilisateurs de la plateforme.',
        value: stats.value.totalUsers,
        detail: 'Utilisateurs enregistrés',
        icon: Users,
        route: '/users'
      }
    ]
  }

  if (authStore.isTeacher) {
    return [
      {
        title: 'Salles disponibles',
        description: 'Consulter les salles actives de l’établissement.',
        value: stats.value.activeRooms,
        detail: 'Salles actives',
        icon: DoorOpen,
        route: '/rooms'
      },
      {
        title: 'Mes réservations',
        description: 'Suivre vos demandes de réservation.',
        value: stats.value.myReservations,
        detail: 'Demandes enregistrées',
        icon: ClipboardList,
        route: '/reservations'
      },
      {
        title: 'Nouvelle réservation',
        description: 'Accéder au module de création d’une demande.',
        value: null,
        detail: 'Créer une demande',
        icon: PlusCircle,
        route: '/reservations'
      }
    ]
  }

  return []
})

onMounted(loadDashboardStats)
</script>

<template>
  <DashboardLayout>
    <!-- Présentation du tableau de bord -->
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
            ? 'Gérez les salles, les réservations et les utilisateurs de votre établissement.'
            : 'Consultez les salles et gérez vos demandes de réservation.'
        }}
      </p>
    </section>

    <!-- Titre de la section -->
    <section v-if="authStore.isManager || authStore.isTeacher">
      <h2 class="text-lg font-semibold text-slate-800 mb-5">
        {{ authStore.isManager ? 'Administration' : 'Mon espace enseignant' }}
      </h2>

      <!-- Information de chargement -->
      <div
        v-if="isLoading"
        class="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500"
      >
        Chargement des statistiques...
      </div>

      <!-- Cartes interactives -->
      <div
        v-else
        class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        <RouterLink
          v-for="card in dashboardCards"
          :key="card.title"
          :to="card.route"
          class="group bg-white rounded-xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-md transition duration-200"
        >
          <div class="flex items-start justify-between">
            <div
              class="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center"
            >
              <component :is="card.icon" :size="24" />
            </div>

            <span
              class="text-slate-300 group-hover:text-blue-600 transition"
            >
              →
            </span>
          </div>

          <h3 class="font-semibold text-slate-900 mt-5">
            {{ card.title }}
          </h3>

          <p class="text-sm text-slate-500 mt-2">
            {{ card.description }}
          </p>

          <div class="mt-5 flex items-end justify-between">
            <span class="text-3xl font-bold text-slate-900">
              {{ card.value === null ? '→' : (card.value ?? '—') }}
            </span>

            <span class="text-xs text-slate-500">
              {{ card.detail }}
            </span>
          </div>
        </RouterLink>
      </div>

      <!-- Avertissement si certaines requêtes ont échoué -->
      <p
        v-if="hasError && !isLoading"
        class="mt-4 text-sm text-amber-600"
      >
        Certaines statistiques n'ont pas pu être chargées. Vérifiez votre
        connexion au serveur ou vos autorisations.
      </p>
    </section>

    <!-- Rôle non reconnu -->
    <section
      v-else
      class="bg-white p-6 rounded-xl border border-red-200"
    >
      <p class="text-red-600 font-medium">
        Votre rôle n'est pas reconnu. Veuillez vous reconnecter.
      </p>
    </section>
  </DashboardLayout>
</template>
