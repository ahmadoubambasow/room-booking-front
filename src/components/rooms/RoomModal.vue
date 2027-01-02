
<script setup>
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import RoomForm from './RoomForm.vue'

// Salle sélectionnée : null en création, objet en modification.
const props = defineProps({
  room: {
    type: Object,
    default: null
  }
})

// Événements transmis au composant parent.
const emit = defineEmits(['close', 'saved'])

// Adapte le titre et la description selon le mode.
const isEditing = computed(() => Boolean(props.room?.id))

const modalTitle = computed(() =>
  isEditing.value ? 'Modifier une salle' : 'Ajouter une salle'
)

const modalDescription = computed(() =>
  isEditing.value
    ? 'Modifiez les informations de cette salle.'
    : 'Renseignez les informations de la nouvelle salle.'
)

// Transmet la salle enregistrée au composant parent.
function handleSaved(room) {
  emit('saved', room)
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <!-- En-tête de la modale -->
      <div class="mb-6 flex items-start justify-between">
        <div>
          <h2 id="room-modal-title" class="text-xl font-semibold text-gray-900">
            {{ modalTitle }}
          </h2>

          <p class="mt-1 text-sm text-gray-500">
            {{ modalDescription }}
          </p>
        </div>

        <button
          type="button"
          aria-label="Fermer"
          class="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <!-- Formulaire partagé entre création et modification -->
      <RoomForm
        :room="props.room"
        @saved="handleSaved"
        @cancel="emit('close')"
      />
    </div>
  </div>
</template>