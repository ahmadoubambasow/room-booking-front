
<script setup>
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

// Informations de pagination reçues du composant parent.
defineProps({
  currentPage: {
    type: Number,
    default: 0
  },
  totalPages: {
    type: Number,
    default: 0
  },
  pageSize: {
    type: Number,
    default: 10
  }
})

// Événements transmis au parent.
const emit = defineEmits(['previous', 'next', 'change-size'])
</script>

<template>
  <div
    class="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-4 py-4 sm:flex-row"
  >
    <!-- Nombre d'éléments par page -->
    <div class="flex items-center gap-2 text-sm text-gray-500">
      <span>Afficher</span>

      <select
        :value="pageSize"
        class="rounded-lg border border-gray-300 px-2 py-1"
        @change="emit('change-size', Number($event.target.value))"
      >
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="20">20</option>
        <option :value="50">50</option>
      </select>

      <span>éléments</span>
    </div>

    <!-- Navigation -->
    <div class="flex items-center gap-3">
      <span class="text-sm text-gray-500">
        Page {{ totalPages === 0 ? 0 : currentPage + 1 }}
        sur {{ totalPages }}
      </span>

      <button
        type="button"
        :disabled="currentPage === 0"
        class="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Page précédente"
        @click="emit('previous')"
      >
        <ChevronLeft class="h-4 w-4" />
      </button>

      <button
        type="button"
        :disabled="totalPages === 0 || currentPage >= totalPages - 1"
        class="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Page suivante"
        @click="emit('next')"
      >
        <ChevronRight class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
