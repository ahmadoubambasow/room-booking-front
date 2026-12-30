
<script setup>
import {
  CalendarDays,
  Clock3,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  Ban,
  ClipboardList
} from 'lucide-vue-next'

import ReservationStatusBadge from './ReservationStatusBadge.vue'

defineProps({
  reservations: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  isManager: { type: Boolean, default: false }
})

const emit = defineEmits([
  'approve',
  'reject',
  'cancel',
  'view'
])

function formatDate(date) {
  if (!date) return '-'

  return new Intl.DateTimeFormat('fr-FR').format(
    new Date(`${date}T00:00:00`)
  )
}

function formatTime(time) {
  return time ? time.substring(0, 5) : '-'
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm">
      <thead class="bg-gray-50 text-xs uppercase text-gray-500">
        <tr>
          <th class="px-5 py-4 font-semibold">Salle</th>
          <th v-if="isManager" class="px-5 py-4 font-semibold">Demandeur</th>
          <th class="px-5 py-4 font-semibold">Date</th>
          <th class="px-5 py-4 font-semibold">Horaire</th>
          <th class="px-5 py-4 font-semibold">Participants</th>
          <th class="px-5 py-4 font-semibold">Statut</th>
          <th class="px-5 py-4 text-right font-semibold">Actions</th>
        </tr>
      </thead>

      <tbody class="divide-y divide-gray-100">
        <tr
          v-for="reservation in reservations"
          :key="reservation.id"
          class="transition hover:bg-gray-50"
        >
          <td class="px-5 py-4">
            <p class="font-semibold text-gray-900">
              {{ reservation.roomName }}
            </p>
            <p class="mt-1 text-xs text-gray-500">
              {{ reservation.roomCode }}
            </p>
          </td>

          <td v-if="isManager" class="px-5 py-4 text-gray-700">
            {{ reservation.requesterName }}
          </td>

          <td class="whitespace-nowrap px-5 py-4 text-gray-600">
            <div class="flex items-center gap-2">
              <CalendarDays class="h-4 w-4 text-gray-400" />
              {{ formatDate(reservation.reservationDate) }}
            </div>
          </td>

          <td class="whitespace-nowrap px-5 py-4 text-gray-600">
            <div class="flex items-center gap-2">
              <Clock3 class="h-4 w-4 text-gray-400" />
              {{ formatTime(reservation.startTime) }}
              -
              {{ formatTime(reservation.endTime) }}
            </div>
          </td>

          <td class="whitespace-nowrap px-5 py-4 text-gray-600">
            <div class="flex items-center gap-2">
              <Users class="h-4 w-4 text-gray-400" />
              {{ reservation.participantCount }}
            </div>
          </td>

          <td class="whitespace-nowrap px-5 py-4">
            <ReservationStatusBadge :status="reservation.status" />
          </td>

          <td class="whitespace-nowrap px-5 py-4">
            <div class="flex items-center justify-end gap-3">
              <button
                type="button"
                class="text-xs font-semibold text-blue-600 hover:text-blue-800"
                @click="emit('view', reservation)"
              >
                Détails
              </button>

              <template v-if="isManager && reservation.status === 'PENDING'">
                <button
                  type="button"
                  title="Approuver"
                  class="text-green-600 transition hover:text-green-800"
                  @click="emit('approve', reservation)"
                >
                  <CheckCircle2 class="h-5 w-5" />
                </button>

                <button
                  type="button"
                  title="Refuser"
                  class="text-red-600 transition hover:text-red-800"
                  @click="emit('reject', reservation)"
                >
                  <XCircle class="h-5 w-5" />
                </button>
              </template>

              <button
                v-if="
                  !isManager &&
                  ['PENDING', 'APPROVED'].includes(reservation.status)
                "
                type="button"
                class="text-xs font-semibold text-red-600 hover:text-red-800"
                @click="emit('cancel', reservation)"
              >
                <span class="inline-flex items-center gap-1">
                  <Ban class="h-4 w-4" />
                  Annuler
                </span>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!loading && reservations.length === 0">
          <td
            :colspan="isManager ? 7 : 6"
            class="px-6 py-12 text-center"
          >
            <ClipboardList class="mx-auto h-10 w-10 text-gray-300" />
            <p class="mt-3 font-medium text-gray-700">
              Aucune réservation trouvée
            </p>
            <p class="mt-1 text-sm text-gray-500">
              Aucune réservation ne correspond à votre recherche.
            </p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
