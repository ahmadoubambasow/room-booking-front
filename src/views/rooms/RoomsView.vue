
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  Search,
  Plus,
  DoorOpen,
  MapPin,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  AlertCircle
} from 'lucide-vue-next'

import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { roomService } from '@/services/roomService'

const authStore = useAuthStore()

// État des données et du chargement.
const rooms = ref([])
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Paramètres de recherche et de pagination.
const searchQuery = ref('')
const statusFilter = ref('ALL')
const currentPage = ref(0)
const pageSize = ref(10)

// Métadonnées retournées par le backend.
const totalElements = ref(0)
const totalPages = ref(0)

// Permet de déterminer si des filtres sont actifs.
const hasFilters = computed(() =>
  searchQuery.value.trim() !== '' || statusFilter.value !== 'ALL'
)

// Chargement des salles depuis le backend.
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

    // Le professeur ne consulte que les salles actives.
    const response = authStore.isManager
      ? await roomService.getAllRooms(params)
      : await roomService.getActiveRooms(params)

    // Le backend retourne un PageResult.
    rooms.value = response.content
    totalElements.value = response.totalElements
    totalPages.value = response.totalPages

  } catch (error) {
    console.error('Erreur de chargement des salles :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de charger les salles. Vérifiez votre connexion.'

  } finally {
    loading.value = false
  }
}

// Recherche et filtrage côté frontend sur la page chargée.
const filteredRooms = computed(() => {
  let result = rooms.value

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

// Réinitialise la pagination lorsque les filtres changent.
watch([searchQuery, statusFilter], () => {
  currentPage.value = 0
  if (currentPage.value === 0) {
    loadRooms()
  }
})

// Navigation vers la page suivante.
function nextPage() {
  if (currentPage.value < totalPages.value - 1) {
    currentPage.value++
    loadRooms()
  }
}

// Navigation vers la page précédente.
function previousPage() {
  if (currentPage.value > 0) {
    currentPage.value--
    loadRooms()
  }
}

// Changement du nombre de salles affichées par page.
function changePageSize(event) {
  pageSize.value = Number(event.target.value)
  currentPage.value = 0
  loadRooms()
}

// Activation ou désactivation d'une salle.
async function toggleRoomStatus(room) {
  const action = room.active ? 'désactiver' : 'activer'

  const confirmed = window.confirm(
    `Voulez-vous vraiment ${action} la salle ${room.code} ?`
  )

  if (!confirmed) return

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    if (room.active) {
      await roomService.deactivateRoom(room.id)
      successMessage.value = `La salle ${room.code} a été désactivée.`
    } else {
      await roomService.activateRoom(room.id)
      successMessage.value = `La salle ${room.code} a été activée.`
    }

    // Actualise les données après l'opération.
    await loadRooms()

  } catch (error) {
    console.error('Erreur de modification du statut :', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Impossible de modifier le statut de cette salle.'

  } finally {
    loading.value = false
  }
}

// Préparation de la future fonctionnalité de création.
function goToCreateRoom() {
  // La navigation sera activée lorsque le formulaire sera créé.
  console.info('Fonctionnalité de création à intégrer.')
}

// Chargement initial.
onMounted(loadRooms)
</script>

<template>
  <DashboardLayout>

    <!-- En-tête de la page -->
    <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

      <div>
        <div class="flex items-center gap-2 text-blue-600 mb-2">
          <DoorOpen :size="20" />
          <span class="text-sm font-semibold uppercase tracking-wide">
            Gestion des salles
          </span>
        </div>

        <h1 class="text-3xl font-bold text-slate-900">
          Salles universitaires
        </h1>

        <p class="text-slate-500 mt-2">
          Consultez les espaces et leurs disponibilités.
        </p>
      </div>

      <!-- Création réservée au gestionnaire -->
      <button
        v-if="authStore.isManager"
        @click="goToCreateRoom"
        class="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium transition"
      >
        <Plus :size="19" />
        Ajouter une salle
      </button>

    </section>

    <!-- Messages de retour -->
    <div
      v-if="successMessage"
      class="mb-5 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
    >
      <CheckCircle2 :size="20" />
      {{ successMessage }}
    </div>

    <div
      v-if="errorMessage"
      class="mb-5 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
    >
      <AlertCircle :size="20" />
      {{ errorMessage }}
    </div>

    <!-- Indicateurs -->
    <section class="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">

      <article class="bg-white rounded-xl border border-slate-200 p-5">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Salles affichées</p>
            <p class="text-2xl font-bold text-slate-900 mt-2">
              {{ filteredRooms.length }}
            </p>
          </div>

          <div class="p-3 bg-blue-100 text-blue-700 rounded-xl">
            <DoorOpen :size="24" />
          </div>
        </div>
      </article>

      <article class="bg-white rounded-xl border border-slate-200 p-5">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Nombre total de salles</p>
            <p class="text-2xl font-bold text-slate-900 mt-2">
              {{ totalElements }}
            </p>
          </div>

          <div class="p-3 bg-indigo-100 text-indigo-700 rounded-xl">
            <Users :size="24" />
          </div>
        </div>
      </article>

    </section>

    <!-- Tableau principal -->
    <section class="bg-white border border-slate-200 rounded-xl shadow-sm">

      <!-- Barre de recherche et filtres -->
      <div class="p-5 border-b border-slate-200 flex flex-col lg:flex-row gap-4 justify-between">

        <div class="relative w-full lg:max-w-md">
          <Search
            :size="19"
            class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher une salle..."
            class="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div class="flex flex-col sm:flex-row gap-3">

          <select
            v-model="statusFilter"
            class="border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="ACTIVE">Actives</option>
            <option value="INACTIVE">Inactives</option>
          </select>

          <button
            @click="loadRooms"
            :disabled="loading"
            class="inline-flex items-center justify-center gap-2 border border-slate-300 rounded-lg px-4 py-3 text-sm hover:bg-slate-50 transition disabled:opacity-50"
          >
            <RefreshCw :size="17" :class="{ 'animate-spin': loading }" />
            Actualiser
          </button>

        </div>
      </div>

      <!-- Tableau -->
      <div class="overflow-x-auto">

        <table class="w-full text-left">

          <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th class="px-6 py-4 font-semibold">Salle</th>
              <th class="px-6 py-4 font-semibold">Localisation</th>
              <th class="px-6 py-4 font-semibold">Capacité</th>
              <th class="px-6 py-4 font-semibold">Statut</th>
              <th
                v-if="authStore.isManager"
                class="px-6 py-4 font-semibold text-right"
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">

            <!-- Chargement -->
            <tr v-if="loading">
              <td :colspan="authStore.isManager ? 5 : 4" class="py-16 text-center">
                <LoaderCircle
                  :size="32"
                  class="animate-spin text-blue-600 mx-auto"
                />
                <p class="text-sm text-slate-500 mt-3">
                  Chargement des salles...
                </p>
              </td>
            </tr>

            <!-- Aucun résultat -->
            <tr v-else-if="filteredRooms.length === 0">
              <td :colspan="authStore.isManager ? 5 : 4" class="py-16 text-center">
                <DoorOpen :size="36" class="mx-auto text-slate-300" />
                <p class="font-medium text-slate-700 mt-3">
                  Aucune salle trouvée
                </p>
                <p class="text-sm text-slate-400 mt-1">
                  Modifiez vos critères de recherche.
                </p>
              </td>
            </tr>

            <!-- Liste des salles -->
            <tr
              v-for="room in filteredRooms"
              v-else
              :key="room.id"
              class="hover:bg-slate-50 transition"
            >

              <td class="px-6 py-4">
                <p class="font-semibold text-slate-900">
                  {{ room.name }}
                </p>
                <p class="text-sm text-slate-500 mt-1">
                  {{ room.code }}
                </p>
              </td>

              <td class="px-6 py-4">
                <div class="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin :size="16" class="text-slate-400" />
                  {{ room.location }}
                </div>
              </td>

              <td class="px-6 py-4">
                <div class="flex items-center gap-2 text-sm text-slate-600">
                  <Users :size="16" class="text-slate-400" />
                  {{ room.capacity }} places
                </div>
              </td>

              <td class="px-6 py-4">
                <span
                  v-if="room.active"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700"
                >
                  <CheckCircle2 :size="14" />
                  Active
                </span>

                <span
                  v-else
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"
                >
                  <XCircle :size="14" />
                  Inactive
                </span>
              </td>

              <td
                v-if="authStore.isManager"
                class="px-6 py-4 text-right"
              >
                <button
                  @click="toggleRoomStatus(room)"
                  :disabled="loading"
                  :class="room.active
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-green-600 hover:bg-green-50'"
                  class="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                >
                  <component
                    :is="room.active ? XCircle : CheckCircle2"
                    :size="17"
                  />
                  {{ room.active ? 'Désactiver' : 'Activer' }}
                </button>
              </td>

            </tr>
          </tbody>

        </table>
      </div>

      <!-- Pagination -->
      <div class="p-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">

        <div class="text-sm text-slate-500">
          Total : {{ totalElements }} salle(s)
        </div>

        <div class="flex items-center gap-4">

          <select
            :value="pageSize"
            @change="changePageSize"
            class="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option :value="5">5 par page</option>
            <option :value="10">10 par page</option>
            <option :value="20">20 par page</option>
            <option :value="50">50 par page</option>
          </select>

          <span class="text-sm text-slate-600">
            Page {{ totalPages === 0 ? 0 : currentPage + 1 }}
            / {{ totalPages }}
          </span>

          <button
            @click="previousPage"
            :disabled="currentPage === 0 || loading"
            class="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft :size="18" />
          </button>

          <button
            @click="nextPage"
            :disabled="currentPage >= totalPages - 1 || loading || totalPages === 0"
            class="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight :size="18" />
          </button>

        </div>
      </div>

    </section>

  </DashboardLayout>
</template>
