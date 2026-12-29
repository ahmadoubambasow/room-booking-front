
<script setup>
import { ref } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'
import { roomService } from '@/services/roomService'

// Événements transmis au composant parent.
const emit = defineEmits(['created', 'cancel'])

const submitting = ref(false)
const formError = ref('')

const form = ref({
  code: '',
  name: '',
  location: '',
  capacity: 1
})

async function submitForm() {
  formError.value = ''

  const data = {
    code: form.value.code.trim(),
    name: form.value.name.trim(),
    location: form.value.location.trim(),
    capacity: Number(form.value.capacity)
  }

  if (!data.code || !data.name || !data.location) {
    formError.value = 'Tous les champs sont obligatoires.'
    return
  }

  if (data.code.length > 20 || data.name.length > 150 || data.location.length > 255) {
    formError.value = 'Un ou plusieurs champs dépassent la longueur autorisée.'
    return
  }

  if (!Number.isInteger(data.capacity) || data.capacity <= 0) {
    formError.value = 'La capacité doit être un entier positif.'
    return
  }

  submitting.value = true

  try {
    const createdRoom = await roomService.createRoom(data)
    emit('created', createdRoom)
  } catch (error) {
    console.error('Erreur de création de salle :', error)
    formError.value =
      error.response?.data?.message ||
      'Impossible de créer la salle. Vérifiez les informations saisies.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submitForm">
    <div>
      <label for="room-code" class="mb-1 block text-sm font-medium text-gray-700">
        Code *
      </label>
      <input
        id="room-code"
        v-model="form.code"
        type="text"
        maxlength="20"
        required
        placeholder="Ex. SAL-A101"
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <div>
      <label for="room-name" class="mb-1 block text-sm font-medium text-gray-700">
        Nom *
      </label>
      <input
        id="room-name"
        v-model="form.name"
        type="text"
        maxlength="150"
        required
        placeholder="Ex. Salle de cours A101"
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <div>
      <label for="room-location" class="mb-1 block text-sm font-medium text-gray-700">
        Localisation *
      </label>
      <input
        id="room-location"
        v-model="form.location"
        type="text"
        maxlength="255"
        required
        placeholder="Ex. Bâtiment A, étage 1"
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <div>
      <label for="room-capacity" class="mb-1 block text-sm font-medium text-gray-700">
        Capacité *
      </label>
      <input
        id="room-capacity"
        v-model.number="form.capacity"
        type="number"
        min="1"
        step="1"
        required
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <p
      v-if="formError"
      class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      {{ formError }}
    </p>

    <div class="flex justify-end gap-3 border-t border-gray-100 pt-4">
      <button
        type="button"
        :disabled="submitting"
        class="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        @click="emit('cancel')"
      >
        Annuler
      </button>

      <button
        type="submit"
        :disabled="submitting"
        class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LoaderCircle v-if="submitting" class="h-4 w-4 animate-spin" />
        {{ submitting ? 'Création...' : 'Créer la salle' }}
      </button>
    </div>
  </form>
</template>
