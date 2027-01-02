
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  Plus,
  AlertCircle,
  CheckCircle2,
  LoaderCircle
} from 'lucide-vue-next'

import DashboardLayout from '@/layouts/DashboardLayout.vue'
import RoomStats from '@/components/rooms/RoomStats.vue'
import RoomFilters from '@/components/rooms/RoomFilters.vue'
import RoomTable from '@/components/rooms/RoomTable.vue'
import RoomPagination from '@/components/rooms/RoomPagination.vue'
import RoomModal from '@/components/rooms/RoomModal.vue'
import RoomDeleteModal from '@/components/rooms/RoomDeleteModal.vue'

import { useAuthStore } from '@/stores/auth'
import { roomService } from '@/services/roomService'

const authStore = useAuthStore()

// État des données.
const rooms = ref([])
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// État des filtres.
const searchQuery = ref('')
const statusFilter = ref('ALL')

// État de la pagination.
const currentPage = ref(0)
const pageSize = ref(10)
const totalElements = ref(0)
const totalPages = ref(0)

// Gestion de la modale.
// selectedRoom = null : création.
// selectedRoom = objet : modification.
const showRoomModal = ref(false)
const selectedRoom = ref(null)

// Gestion de la modale de suppression.
const showDeleteModal = ref(false)
const roomToDelete = ref(null)
const deletingRoom = ref(false)
const deleteError = ref('')

// Statistiques calculées à partir des salles chargées.
const activeRooms = computed(() =>
  rooms.value.filter(room => room.active).length
)

const inactiveRooms = computed(() =>
  rooms.value.filter(room => !room.active).length
)

// Filtrage local des résultats de la page courante.
const filteredRooms = computed(() => {
  let result = [...rooms.value]

  const query = searchQuery.value.trim().toLowerCase()

  if (query) {
    result = result.filter(room =>
      room.code?.toLowerCase().includes(query) ||
      room.name?.toLowerCase().includes(query) ||
      room.location?.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value === 'ACTIVE') {
    result = result.filter(room => room.active)
  } else if (statusFilter.value === 'INACTIVE') {
    result = result.filter(room => !room.active)
  }

  return result
})

/**
 * Charge les salles depuis le backend.
 * Les gestionnaires voient toutes les salles.
 * Les enseignants voient uniquement les salles actives.
 */
async function loadRooms() {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      sortBy: 'id',
      direction: 'desc'
    }

    const response = authStore.isManager
      ? await roomService.getAllRooms(params)
      : await roomService.getActiveRooms(params)

    rooms.value = response.content || []
    totalElements.value = response.totalElements || 0
    totalPages.value = response.totalPages || 0
  } catch (error) {
    console.error('Erreur de chargement des salles :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de charger les salles.'
  } finally {
    loading.value = false
  }
}

/**
 * Ouvre la modale en mode création.
 */
function openCreateModal() {
  errorMessage.value = ''
  successMessage.value = ''
  selectedRoom.value = null
  showRoomModal.value = true
}

/**
 * Ouvre la modale en mode modification.
 */
function openEditModal(room) {
  if (!authStore.isManager) return

  errorMessage.value = ''
  successMessage.value = ''
  selectedRoom.value = { ...room }
  showRoomModal.value = true
}

/**
 * Ferme la modale et réinitialise la salle sélectionnée.
 */
function closeRoomModal() {
  showRoomModal.value = false
  selectedRoom.value = null
}

/**
 * Traite la création ou la modification réussie.
 */
async function handleRoomSaved(room) {
  const wasEditing = Boolean(selectedRoom.value?.id)

  closeRoomModal()

  successMessage.value = wasEditing
    ? `La salle ${room.code} a été modifiée avec succès.`
    : `La salle ${room.code} a été créée avec succès.`

  // Retour à la première page après l'opération.
  currentPage.value = 0

  await loadRooms()
}

/**
 * Ouvre la modale de confirmation de suppression.
 */
function openDeleteModal(room) {
  if (!authStore.isManager) return

  roomToDelete.value = room
  deleteError.value = ''
  showDeleteModal.value = true
}

/**
 * Ferme la modale de suppression.
 */
function closeDeleteModal() {
  if (deletingRoom.value) return

  showDeleteModal.value = false
  roomToDelete.value = null
  deleteError.value = ''
}

/**
 * Supprime définitivement la salle après confirmation.
 */
async function confirmRoomDelete() {
  if (!roomToDelete.value || deletingRoom.value) return

  deletingRoom.value = true
  deleteError.value = ''

  const room = roomToDelete.value

  try {
    await roomService.deleteRoom(room.id)

    showDeleteModal.value = false
    roomToDelete.value = null

    successMessage.value =
      `La salle ${room.code} a été supprimée avec succès.`

    // Actualise la liste après suppression.
    await loadRooms()

    // Si la page est devenue vide, revenir à la précédente.
    if (rooms.value.length === 0 && currentPage.value > 0) {
      currentPage.value--
      await loadRooms()
    }
  } catch (error) {
    console.error('Erreur de suppression de salle :', error)

    deleteError.value =
      error.response?.data?.message ||
      'Impossible de supprimer cette salle. Elle possède peut-être des réservations.'
  } finally {
    deletingRoom.value = false
  }
}

/**
 * Active ou désactive une salle.
 */
async function toggleRoomStatus(room) {
  if (!authStore.isManager) return

  const action = room.active ? 'désactiver' : 'activer'

  if (!window.confirm(
    `Voulez-vous vraiment ${action} la salle ${room.name} ?`
  )) {
    return
  }

  errorMessage.value = ''
  successMessage.value = ''

  try {
    if (room.active) {
      await roomService.deactivateRoom(room.id)
    } else {
      await roomService.activateRoom(room.id)
    }

    successMessage.value = room.active
      ? 'La salle a été désactivée avec succès.'
      : 'La salle a été activée avec succès.'

    await loadRooms()
  } catch (error) {
    console.error('Erreur de modification du statut :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de modifier le statut de la salle.'
  }
}

/**
 * Navigation vers la page précédente.
 */
async function previousPage() {
  if (currentPage.value > 0) {
    currentPage.value--
    await loadRooms()
  }
}

/**
 * Navigation vers la page suivante.
 */
async function nextPage() {
  if (currentPage.value < totalPages.value - 1) {
    currentPage.value++
    await loadRooms()
  }
}

/**
 * Modification du nombre d'éléments par page.
 */
async function changePageSize(size) {
  pageSize.value = size
  currentPage.value = 0
  await loadRooms()
}

/**
 * Actualisation manuelle.
 */
async function refreshRooms() {
  successMessage.value = ''
  await loadRooms()
}

// Rechargement après modification des filtres.
watch([searchQuery, statusFilter], () => {
  currentPage.value = 0
  loadRooms()
})

// Chargement initial.
onMounted(loadRooms)
</script>

<template>
  <DashboardLayout>
    <div class="space-y-6">

      <!-- En-tête -->
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            Salles universitaires
          </h1>

          <p class="mt-1 text-sm text-gray-500">
            Consultez et gérez les salles de l'université.
          </p>
        </div>

        <button
          v-if="authStore.isManager"
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          @click="openCreateModal"
        >
          <Plus class="h-5 w-5" />
          Ajouter une salle
        </button>
      </div>

      <!-- Messages de succès -->
      <div
        v-if="successMessage"
        class="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
      >
        <CheckCircle2 class="h-5 w-5 shrink-0" />
        {{ successMessage }}
      </div>

      <!-- Messages d'erreur -->
      <div
        v-if="errorMessage"
        class="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        role="alert"
      >
        <AlertCircle class="h-5 w-5 shrink-0" />
        {{ errorMessage }}
      </div>

      <!-- Statistiques -->
      <RoomStats
        :total="totalElements"
        :active="activeRooms"
        :inactive="inactiveRooms"
      />

      <!-- Bloc principal -->
      <div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <!-- Recherche et filtres -->
        <RoomFilters
          :search-query="searchQuery"
          :status-filter="statusFilter"
          :loading="loading"
          @update:search-query="searchQuery = $event"
          @update:status-filter="statusFilter = $event"
          @refresh="refreshRooms"
        />

        <!-- Chargement -->
        <div
          v-if="loading"
          class="flex items-center justify-center gap-2 py-12 text-sm text-gray-500"
        >
          <LoaderCircle class="h-5 w-5 animate-spin" />
          Chargement des salles...
        </div>

        <!-- Tableau -->
        <RoomTable
          v-else
          :rooms="filteredRooms"
          :loading="loading"
          :is-manager="authStore.isManager"
          @toggle-status="toggleRoomStatus"
          @edit="openEditModal"
          @delete="openDeleteModal"
        />

        <!-- Pagination -->
        <RoomPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :page-size="pageSize"
          @previous="previousPage"
          @next="nextPage"
          @change-size="changePageSize"
        />
      </div>
    </div>

    <!-- Modale de création et de modification -->
    <RoomModal
      v-if="showRoomModal"
      :room="selectedRoom"
      @close="closeRoomModal"
      @saved="handleRoomSaved"
    />

    <!-- Modale de confirmation de suppression -->
    <RoomDeleteModal
      v-if="showDeleteModal && roomToDelete"
      :room="roomToDelete"
      :deleting="deletingRoom"
      :error-message="deleteError"
      @confirm="confirmRoomDelete"
      @cancel="closeDeleteModal"
    />

  </DashboardLayout>
</template>
