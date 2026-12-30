
<script setup>
import { ref, computed } from 'vue'
import { LoaderCircle, AlertCircle } from 'lucide-vue-next'
import { reservationService } from '@/services/reservationService'

const props = defineProps({
  rooms: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['created', 'cancel'])

const form = ref({
  roomId: '',
  reservationDate: '',
  startTime: '',
  endTime: '',
  participantCount: 1,
  purpose: ''
})

const loading = ref(false)
const errorMessage = ref('')

// Date locale au format YYYY-MM-DD, sans décalage UTC.
const today = computed(() => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
})

const selectedRoom = computed(() =>
  props.rooms.find(room => room.id === Number(form.value.roomId))
)

const validationMessage = computed(() => {
  if (
    form.value.startTime &&
    form.value.endTime &&
    form.value.endTime <= form.value.startTime
  ) {
    return "L'heure de fin doit être postérieure à l'heure de début."
  }

  if (
    selectedRoom.value &&
    Number(form.value.participantCount) > selectedRoom.value.capacity
  ) {
    return `La capacité maximale de cette salle est de ${selectedRoom.value.capacity} personnes.`
  }

  return ''
})

async function submitForm() {
  errorMessage.value = ''

  if (validationMessage.value) {
    errorMessage.value = validationMessage.value
    return
  }

  loading.value = true

  try {
    // Conversion des valeurs numériques avant l'envoi à l'API.
    const payload = {
      roomId: Number(form.value.roomId),
      reservationDate: form.value.reservationDate,
      startTime: form.value.startTime,
      endTime: form.value.endTime,
      participantCount: Number(form.value.participantCount),
      purpose: form.value.purpose.trim()
    }

    const reservation =
      await reservationService.createReservation(payload)

    emit('created', reservation)
  } catch (error) {
    console.error('Erreur de création de réservation :', error)

    errorMessage.value =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      'Impossible de créer la réservation. Vérifiez les informations saisies.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="submitForm">

    <div
      v-if="errorMessage"
      class="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
      role="alert"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
      {{ errorMessage }}
    </div>

    <!-- Sélection de la salle -->
    <div>
      <label for="roomId" class="mb-1.5 block text-sm font-medium text-gray-700">
        Salle *
      </label>

      <select
        id="roomId"
        v-model="form.roomId"
        required
        class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="" disabled>Choisir une salle</option>

        <option
          v-for="room in rooms"
          :key="room.id"
          :value="room.id"
        >
          {{ room.code }} - {{ room.name }} ({{ room.capacity }} places)
        </option>
      </select>

      <p
        v-if="rooms.length === 0"
        class="mt-1 text-xs text-red-500"
      >
        Aucune salle active disponible.
      </p>
    </div>

    <!-- Date -->
    <div>
      <label for="reservationDate" class="mb-1.5 block text-sm font-medium text-gray-700">
        Date de réservation *
      </label>

      <input
        id="reservationDate"
        v-model="form.reservationDate"
        type="date"
        :min="today"
        required
        class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <!-- Horaires -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label for="startTime" class="mb-1.5 block text-sm font-medium text-gray-700">
          Heure de début *
        </label>

        <input
          id="startTime"
          v-model="form.startTime"
          type="time"
          required
          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label for="endTime" class="mb-1.5 block text-sm font-medium text-gray-700">
          Heure de fin *
        </label>

        <input
          id="endTime"
          v-model="form.endTime"
          type="time"
          required
          class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>
    </div>

    <!-- Nombre de participants -->
    <div>
      <label for="participantCount" class="mb-1.5 block text-sm font-medium text-gray-700">
        Nombre de participants *
      </label>

      <input
        id="participantCount"
        v-model.number="form.participantCount"
        type="number"
        min="1"
        :max="selectedRoom?.capacity || undefined"
        required
        class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p
        v-if="selectedRoom"
        class="mt-1 text-xs text-gray-500"
      >
        Capacité maximale : {{ selectedRoom.capacity }} personnes.
      </p>
    </div>

    <!-- Motif -->
    <div>
      <label for="purpose" class="mb-1.5 block text-sm font-medium text-gray-700">
        Motif de réservation *
      </label>

      <textarea
        id="purpose"
        v-model="form.purpose"
        rows="3"
        maxlength="500"
        required
        placeholder="Décrivez le motif de votre réservation..."
        class="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p class="mt-1 text-right text-xs text-gray-400">
        {{ form.purpose.length }}/500 caractères
      </p>
    </div>

    <div class="flex justify-end gap-3 border-t border-gray-100 pt-4">
      <button
        type="button"
        :disabled="loading"
        class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        @click="emit('cancel')"
      >
        Annuler
      </button>

      <button
        type="submit"
        :disabled="loading || rooms.length === 0"
        class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LoaderCircle
          v-if="loading"
          class="h-4 w-4 animate-spin"
        />
        {{ loading ? 'Envoi...' : 'Envoyer la demande' }}
      </button>
    </div>
  </form>
</template>
