
<script setup>
import {
  DoorOpen,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2
} from 'lucide-vue-next'

// Données reçues de RoomsView.vue.
defineProps({
  rooms: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  isManager: {
    type: Boolean,
    default: false
  }
})

// Événements envoyés au composant parent.
const emit = defineEmits([
  'toggle-status',
  'edit',
  'delete'
])
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm">
      <thead class="bg-gray-50 text-xs uppercase text-gray-500">
        <tr>
          <th class="px-6 py-4 font-semibold">Salle</th>
          <th class="px-6 py-4 font-semibold">Code</th>
          <th class="px-6 py-4 font-semibold">Localisation</th>
          <th class="px-6 py-4 font-semibold">Capacité</th>
          <th class="px-6 py-4 font-semibold">Statut</th>

          <th
            v-if="isManager"
            class="px-6 py-4 text-right font-semibold"
          >
            Actions
          </th>
        </tr>
      </thead>

      <tbody class="divide-y divide-gray-100">
        <tr
          v-for="room in rooms"
          :key="room.id"
          class="transition hover:bg-gray-50"
        >
          <td class="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
            {{ room.name }}
          </td>

          <td class="whitespace-nowrap px-6 py-4 text-gray-600">
            {{ room.code }}
          </td>

          <td class="px-6 py-4 text-gray-600">
            <div class="flex items-center gap-2">
              <MapPin class="h-4 w-4 shrink-0 text-gray-400" />
              {{ room.location }}
            </div>
          </td>

          <td class="whitespace-nowrap px-6 py-4 text-gray-600">
            <div class="flex items-center gap-2">
              <Users class="h-4 w-4 text-gray-400" />
              {{ room.capacity }} places
            </div>
          </td>

          <td class="whitespace-nowrap px-6 py-4">
            <span
              :class="room.active
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600'"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
            >
              <CheckCircle2 v-if="room.active" class="h-3.5 w-3.5" />
              <XCircle v-else class="h-3.5 w-3.5" />
              {{ room.active ? 'Active' : 'Inactive' }}
            </span>
          </td>

          <!-- Actions réservées au gestionnaire -->
          <td
            v-if="isManager"
            class="whitespace-nowrap px-6 py-4"
          >
            <div class="flex items-center justify-end gap-2">
              <!-- Modification -->
              <button
                type="button"
                title="Modifier la salle"
                aria-label="Modifier la salle"
                class="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-50"
                @click="emit('edit', room)"
              >
                <Pencil class="h-3.5 w-3.5" />
                Modifier
              </button>

              <!-- Activation / désactivation -->
              <button
                type="button"
                :title="room.active ? 'Désactiver la salle' : 'Activer la salle'"
                :class="room.active
                  ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                  : 'border-green-200 text-green-700 hover:bg-green-50'"
                class="rounded-lg border px-3 py-2 text-xs font-medium transition"
                @click="emit('toggle-status', room)"
              >
                {{ room.active ? 'Désactiver' : 'Activer' }}
              </button>

              <!-- Suppression -->
              <button
                type="button"
                title="Supprimer la salle"
                aria-label="Supprimer la salle"
                class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                @click="emit('delete', room)"
              >
                <Trash2 class="h-3.5 w-3.5" />
                Supprimer
              </button>
            </div>
          </td>
        </tr>

        <!-- Liste vide -->
        <tr v-if="!loading && rooms.length === 0">
          <td
            :colspan="isManager ? 6 : 5"
            class="px-6 py-12 text-center"
          >
            <DoorOpen class="mx-auto h-10 w-10 text-gray-300" />

            <p class="mt-3 font-medium text-gray-700">
              Aucune salle trouvée
            </p>

            <p class="mt-1 text-sm text-gray-500">
              Aucune salle ne correspond à votre recherche.
            </p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
