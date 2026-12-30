
<script setup>
import { X } from 'lucide-vue-next'
import ReservationForm from './ReservationForm.vue'

defineProps({
  rooms: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'created'])
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    @click.self="emit('close')"
  >
    <div class="my-auto w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl">

      <!-- En-tête -->
      <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">
            Nouvelle réservation
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            Remplissez les informations de votre demande.
          </p>
        </div>

        <button
          type="button"
          aria-label="Fermer"
          class="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <!-- Formulaire -->
      <div class="max-h-[75vh] overflow-y-auto p-6">
        <ReservationForm
          :rooms="rooms"
          @cancel="emit('close')"
          @created="emit('created', $event)"
        />
      </div>
    </div>
  </div>
</template>
