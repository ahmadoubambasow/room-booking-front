
import { ref, computed } from 'vue'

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

export function useDashboardStats(authStore) {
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

  const params = {
    page: 0,
    size: 1
  }

  // Extrait le total fourni par le backend paginé.
  function getTotal(response) {
    return Number(response?.totalElements ?? 0)
  }

  async function loadDashboardStats() {
    isLoading.value = true
    hasError.value = false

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
          rooms,
          activeRooms,
          reservations,
          pending,
          users
        ] = results

        if (rooms.status === 'fulfilled') {
          stats.value.totalRooms = getTotal(rooms.value)
        }

        if (activeRooms.status === 'fulfilled') {
          stats.value.activeRooms = getTotal(activeRooms.value)
        }

        if (reservations.status === 'fulfilled') {
          stats.value.totalReservations = getTotal(reservations.value)
        }

        if (pending.status === 'fulfilled') {
          stats.value.pendingReservations = getTotal(pending.value)
        }

        if (users.status === 'fulfilled') {
          stats.value.totalUsers = getTotal(users.value)
        }

        hasError.value = results.some(
          result => result.status === 'rejected'
        )
      } else if (authStore.isTeacher) {
        const results = await Promise.allSettled([
          roomService.getActiveRooms(params),
          reservationService.getMyReservations(params)
        ])

        const [activeRooms, myReservations] = results

        if (activeRooms.status === 'fulfilled') {
          stats.value.activeRooms = getTotal(activeRooms.value)
        }

        if (myReservations.status === 'fulfilled') {
          stats.value.myReservations = getTotal(myReservations.value)
        }

        hasError.value = results.some(
          result => result.status === 'rejected'
        )
      }
    } catch (error) {
      console.error('Erreur de chargement du dashboard :', error)
      hasError.value = true
    } finally {
      isLoading.value = false
    }
  }

  // Prépare les cartes à afficher selon le rôle.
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
          description: 'Examiner les demandes nécessitant une décision.',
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

  return {
    stats,
    isLoading,
    hasError,
    dashboardCards,
    loadDashboardStats
  }
}
