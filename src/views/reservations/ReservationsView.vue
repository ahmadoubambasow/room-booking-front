
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  Plus,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  X,
  CalendarDays,
  Clock3,
  User,
  MapPin,
  Users
} from 'lucide-vue-next'

import DashboardLayout from '@/layouts/DashboardLayout.vue'

import ReservationStats from '@/components/reservations/ReservationStats.vue'
import ReservationFilters from '@/components/reservations/ReservationFilters.vue'
import ReservationTable from '@/components/reservations/ReservationTable.vue'
import ReservationPagination from '@/components/reservations/ReservationPagination.vue'
import ReservationModal from '@/components/reservations/ReservationModal.vue'
import ReservationStatusBadge from '@/components/reservations/ReservationStatusBadge.vue'

import { useAuthStore } from '@/stores/auth'
import { reservationService } from '@/services/reservationService'
import { roomService } from '@/services/roomService'

const authStore = useAuthStore()

// Données principales.
const reservations = ref([])
const rooms = ref([])

// États de chargement.
const loading = ref(false)
const roomsLoading = ref(false)

// Messages.
const errorMessage = ref('')
const successMessage = ref('')

// Filtres.
const searchQuery = ref('')
const statusFilter = ref('ALL')

// Pagination.
const currentPage = ref(0)
const pageSize = ref(10)
const totalElements = ref(0)
const totalPages = ref(0)

// Modales.
const showCreateModal = ref(false)
const showRejectModal = ref(false)
const showDetailsModal = ref(false)

const selectedReservation = ref(null)
const rejectionReason = ref('')
const rejectionLoading = ref(false)

// Statistiques de la page actuellement chargée.
const pendingReservations = computed(() =>
  reservations.value.filter(item => item.status === 'PENDING').length
)

const approvedReservations = computed(() =>
  reservations.value.filter(item => item.status === 'APPROVED').length
)

const rejectedReservations = computed(() =>
  reservations.value.filter(item => item.status === 'REJECTED').length
)

// Recherche locale sur les réservations chargées.
const filteredReservations = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return reservations.value

  return reservations.value.filter(item =>
    item.roomName?.toLowerCase().includes(query) ||
    item.roomCode?.toLowerCase().includes(query) ||
    item.requesterName?.toLowerCase().includes(query) ||
    item.purpose?.toLowerCase().includes(query)
  )
})

/**
 * Charge les réservations en fonction du rôle
 * et du filtre de statut.
 */
async function loadReservations() {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      sortBy: 'reservationDate',
      direction: 'desc'
    }

    let response

    if (authStore.isManager) {
      response = statusFilter.value === 'ALL'
        ? await reservationService.getAllReservations(params)
        : await reservationService.getReservationsByStatus(
            statusFilter.value,
            params
          )
    } else {
      // Les enseignants ne consultent que leurs propres réservations.
      response = await reservationService.getMyReservations(params)
    }

    reservations.value = response.content || []
    totalElements.value = response.totalElements || 0
    totalPages.value = response.totalPages || 0
  } catch (error) {
    console.error('Erreur de chargement des réservations :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de charger les réservations.'
  } finally {
    loading.value = false
  }
}

/**
 * Récupère les salles actives pour le formulaire.
 * Seuls les enseignants peuvent créer une réservation
 * depuis cette interface.
 */
async function loadActiveRooms() {
  roomsLoading.value = true

  try {
    const response = await roomService.getActiveRooms({
      page: 0,
      size: 100,
      sortBy: 'id',
      direction: 'asc'
    })

    rooms.value = response.content || []
  } catch (error) {
    console.error('Erreur de chargement des salles :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de charger les salles disponibles.'
  } finally {
    roomsLoading.value = false
  }
}

/**
 * Ouvre le formulaire de création.
 */
async function openCreateModal() {
  errorMessage.value = ''
  successMessage.value = ''

  showCreateModal.value = true

  await loadActiveRooms()
}

/**
 * Après création réussie.
 */
async function handleReservationCreated(reservation) {
  showCreateModal.value = false

  successMessage.value =
    `Votre demande pour la salle ${reservation.roomCode || reservation.roomName} a été envoyée.`

  currentPage.value = 0
  await loadReservations()
}

/**
 * Approuve une réservation.
 */
async function approveReservation(reservation) {
  const confirmed = window.confirm(
    `Voulez-vous approuver la réservation de ${reservation.requesterName} pour la salle ${reservation.roomName} ?`
  )

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''

  try {
    await reservationService.approveReservation(reservation.id)

    successMessage.value = 'La réservation a été approuvée avec succès.'

    await loadReservations()
  } catch (error) {
    console.error('Erreur lors de l’approbation :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible d’approuver cette réservation.'
  }
}

/**
 * Ouvre la fenêtre de refus.
 */
function openRejectModal(reservation) {
  selectedReservation.value = reservation
  rejectionReason.value = ''
  errorMessage.value = ''
  showRejectModal.value = true
}

/**
 * Refuse une réservation avec un motif obligatoire.
 */
async function rejectReservation() {
  if (!rejectionReason.value.trim()) {
    errorMessage.value = 'Veuillez indiquer le motif du refus.'
    return
  }

  if (rejectionReason.value.trim().length > 500) {
    errorMessage.value = 'Le motif ne doit pas dépasser 500 caractères.'
    return
  }

  if (!selectedReservation.value) return

  rejectionLoading.value = true
  errorMessage.value = ''

  try {
    await reservationService.rejectReservation(
      selectedReservation.value.id,
      rejectionReason.value.trim()
    )

    showRejectModal.value = false
    successMessage.value = 'La réservation a été refusée.'

    await loadReservations()
  } catch (error) {
    console.error('Erreur lors du refus :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de refuser cette réservation.'
  } finally {
    rejectionLoading.value = false
  }
}

/**
 * Annule une réservation appartenant à l'enseignant connecté.
 */
async function cancelReservation(reservation) {
  const confirmed = window.confirm(
    `Voulez-vous vraiment annuler votre réservation pour la salle ${reservation.roomName} ?`
  )

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''

  try {
    await reservationService.cancelReservation(reservation.id)

    successMessage.value = 'La réservation a été annulée avec succès.'

    await loadReservations()
  } catch (error) {
    console.error('Erreur lors de l’annulation :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible d’annuler cette réservation.'
  }
}

/**
 * Affiche les détails d'une réservation.
 */
async function viewReservation(reservation) {
  errorMessage.value = ''

  try {
    selectedReservation.value =
      await reservationService.getReservationById(reservation.id)

    showDetailsModal.value = true
  } catch (error) {
    console.error('Erreur lors de la consultation :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de consulter cette réservation.'
  }
}

/**
 * Pagination.
 */
async function previousPage() {
  if (currentPage.value > 0) {
    currentPage.value--
    await loadReservations()
  }
}

async function nextPage() {
  if (currentPage.value < totalPages.value - 1) {
    currentPage.value++
    await loadReservations()
  }
}

async function changePageSize(size) {
  pageSize.value = size
  currentPage.value = 0
  await loadReservations()
}

/**
 * Actualisation manuelle.
 */
async function refreshReservations() {
  successMessage.value = ''
  await loadReservations()
}

// Le changement de statut recharge les données depuis le backend.
watch(statusFilter, async () => {
  currentPage.value = 0

  // Le filtre de statut n'est disponible que pour le gestionnaire.
  if (authStore.isManager) {
    await loadReservations()
  }
})

// Chargement initial.
onMounted(loadReservations)
</script>

<template>
  <DashboardLayout>
    <div class="space-y-6">

      <!-- En-tête -->
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            Gestion des réservations
          </h1>

          <p class="mt-1 text-sm text-gray-500">
            Consultez et gérez les demandes de réservation des salles.
          </p>
        </div>

        <button
          v-if="authStore.isTeacher"
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          @click="openCreateModal"
        >
          <Plus class="h-5 w-5" />
          Nouvelle réservation
        </button>
      </div>

      <!-- Messages -->
      <div
        v-if="successMessage"
        class="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
      >
        <CheckCircle2 class="h-5 w-5 shrink-0" />
        {{ successMessage }}
      </div>

      <div
        v-if="errorMessage"
        class="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        role="alert"
      >
        <AlertCircle class="h-5 w-5 shrink-0" />
        {{ errorMessage }}
      </div>

      <!-- Statistiques -->
      <ReservationStats
        :total="totalElements"
        :pending="pendingReservations"
        :approved="approvedReservations"
        :rejected="rejectedReservations"
      />

      <!-- Liste des réservations -->
      <div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <ReservationFilters
          :search-query="searchQuery"
          :status-filter="statusFilter"
          :loading="loading"
          @update:search-query="searchQuery = $event"
          @update:status-filter="statusFilter = $event"
          @refresh="refreshReservations"
        />

        <div
          v-if="loading"
          class="flex items-center justify-center gap-2 py-12 text-sm text-gray-500"
        >
          <LoaderCircle class="h-5 w-5 animate-spin" />
          Chargement des réservations...
        </div>

        <ReservationTable
          v-else
          :reservations="filteredReservations"
          :is-manager="authStore.isManager"
          @approve="approveReservation"
          @reject="openRejectModal"
          @cancel="cancelReservation"
          @view="viewReservation"
        />

        <ReservationPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :page-size="pageSize"
          @previous="previousPage"
          @next="nextPage"
          @change-size="changePageSize"
        />
      </div>
    </div>

    <!-- Modal de création -->
    <ReservationModal
      v-if="showCreateModal"
      :rooms="rooms"
      @close="showCreateModal = false"
      @created="handleReservationCreated"
    />

    <!-- Modal de refus -->
    <div
      v-if="showRejectModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="showRejectModal = false"
    >
      <div class="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">
            Refuser la réservation
          </h2>

          <button
            type="button"
            aria-label="Fermer"
            :disabled="rejectionLoading"
            class="rounded-lg p-2 text-gray-400 hover:bg-gray-100 disabled:opacity-50"
            @click="showRejectModal = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <p class="mb-4 text-sm text-gray-600">
          Indiquez le motif du refus de cette demande.
        </p>

        <textarea
          v-model="rejectionReason"
          rows="4"
          maxlength="500"
          placeholder="Motif du refus..."
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p class="mt-1 text-right text-xs text-gray-400">
          {{ rejectionReason.length }}/500 caractères
        </p>

        <div class="mt-5 flex justify-end gap-3">
          <button
            type="button"
            :disabled="rejectionLoading"
            class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            @click="showRejectModal = false"
          >
            Annuler
          </button>

          <button
            type="button"
            :disabled="rejectionLoading || !rejectionReason.trim()"
            class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            @click="rejectReservation"
          >
            <LoaderCircle
              v-if="rejectionLoading"
              class="h-4 w-4 animate-spin"
            />
            Confirmer le refus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal des détails -->
    <div
      v-if="showDetailsModal && selectedReservation"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      @click.self="showDetailsModal = false"
    >
      <div class="my-auto w-full max-w-xl rounded-xl bg-white shadow-xl">

        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 class="text-lg font-semibold text-gray-900">
            Détails de la réservation
          </h2>

          <button
            type="button"
            aria-label="Fermer"
            class="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
            @click="showDetailsModal = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <div class="space-y-5 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs text-gray-500">Réservation n°</p>
              <p class="font-semibold text-gray-900">
                #{{ selectedReservation.id }}
              </p>
            </div>

            <ReservationStatusBadge
              :status="selectedReservation.status"
            />
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p class="text-xs text-gray-500">Salle</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.roomName }}
              </p>
              <p class="text-xs text-gray-500">
                {{ selectedReservation.roomCode }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Demandeur</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.requesterName }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Date</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.reservationDate }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Horaires</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.startTime?.substring(0, 5) }}
                -
                {{ selectedReservation.endTime?.substring(0, 5) }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Participants</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.participantCount }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Traitée par</p>
              <p class="mt-1 font-medium text-gray-900">
                {{ selectedReservation.processedByName || 'Non traitée' }}
              </p>
            </div>
          </div>

          <div>
            <p class="text-xs text-gray-500">Motif</p>
            <p class="mt-1 whitespace-pre-wrap text-sm text-gray-800">
              {{ selectedReservation.purpose }}
            </p>
          </div>

          <div
            v-if="selectedReservation.rejectionReason"
            class="rounded-lg border border-red-200 bg-red-50 p-3"
          >
            <p class="text-xs font-semibold text-red-700">
              Motif du refus
            </p>
            <p class="mt-1 text-sm text-red-700">
              {{ selectedReservation.rejectionReason }}
            </p>
          </div>
        </div>

        <div class="flex justify-end border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            class="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            @click="showDetailsModal = false"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>
