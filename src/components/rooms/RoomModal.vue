
<script setup>
import { X } from 'lucide-vue-next'
import RoomForm from './RoomForm.vue'

const emit = defineEmits(['close', 'created'])

function handleCreated(room) {
  emit('created', room)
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
      <div class="mb-6 flex items-start justify-between">
        <div>
          <h2 id="room-modal-title" class="text-xl font-semibold text-gray-900">
            Ajouter une salle
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            Renseignez les informations de la salle.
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

      <RoomForm
        @created="handleCreated"
        @cancel="emit('close')"
      />
    </div>
  </div>
</template>
