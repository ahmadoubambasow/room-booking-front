
<script setup>
import { ref, watch } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'
import { roomService } from '@/services/roomService'

// La prop room est absente en création et contient la salle en modification.
const props = defineProps({
  room: {
    type: Object,
    default: null
  }
})

// Événements transmis au composant parent.
const emit = defineEmits(['saved', 'cancel'])

const submitting = ref(false)
const formError = ref('')

// Le formulaire ne contient plus le code : il est généré par le backend.
const form = ref({
  name: '',
  location: '',
  capacity: 1
})

// Initialise le formulaire selon le mode : création ou modification.
function initializeForm(room) {
  form.value = {
    name: room?.name || '',
    location: room?.location || '',
    capacity: room?.capacity ?? 1
  }
}

// Met à jour le formulaire si la salle à modifier change.
watch(
  () => props.room,
  (room) => {
    initializeForm(room)
    formError.value = ''
  },
  { immediate: true }
)

async function submitForm() {
  formError.value = ''

  const data = {
    name: form.value.name.trim(),
    location: form.value.location.trim(),
    capacity: Number(form.value.capacity)
  }

  // Validation des champs obligatoires.
  if (!data.name || !data.location) {
    formError.value = 'Tous les champs sont obligatoires.'
    return
  }

  // Les limites correspondent au DTO backend.
  if (data.name.length > 100 || data.location.length > 150) {
    formError.value = 'Le nom ne doit pas dépasser 100 caractères et la localisation 150 caractères.'
    return
  }

  if (!Number.isInteger(data.capacity) || data.capacity <= 0) {
    formError.value = 'La capacité doit être un entier positif.'
    return
  }

  submitting.value = true

  try {
    let savedRoom

    if (props.room?.id) {
      // Modification d'une salle existante.
      savedRoom = await roomService.updateRoom(props.room.id, data)
    } else {
      // Création : le code sera généré automatiquement par le backend.
      savedRoom = await roomService.createRooms(data)
    }

    emit('saved', savedRoom)
  } catch (error) {
    console.error('Erreur lors de l’enregistrement de la salle :', error)

    formError.value =
      error.response?.data?.message ||
      'Impossible d’enregistrer la salle. Vérifiez les informations saisies.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submitForm">
    <!-- Nom de la salle -->
    <div>
      <label for="room-name" class="mb-1 block text-sm font-medium text-gray-700">
        Nom *
      </label>

      <input
        id="room-name"
        v-model="form.name"
        type="text"
        maxlength="100"
        required
        placeholder="Ex. Salle de cours A101"
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <!-- Localisation -->
    <div>
      <label for="room-location" class="mb-1 block text-sm font-medium text-gray-700">
        Localisation *
      </label>

      <input
        id="room-location"
        v-model="form.location"
        type="text"
        maxlength="150"
        required
        placeholder="Ex. Bâtiment A, étage 1"
        class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <!-- Capacité -->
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

    <!-- Affichage des erreurs -->
    <p
      v-if="formError"
      class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      {{ formError }}
    </p>

    <!-- Actions -->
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

        {{
          submitting
            ? (props.room ? 'Modification...' : 'Création...')
            : (props.room ? 'Enregistrer les modifications' : 'Créer la salle')
        }}
      </button>
    </div>
  </form>
</template>