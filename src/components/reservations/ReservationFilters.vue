
<script setup>
import { Search, RefreshCw } from 'lucide-vue-next'

defineProps({
  searchQuery: { type: String, default: '' },
  statusFilter: { type: String, default: 'ALL' },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits([
  'update:searchQuery',
  'update:statusFilter',
  'refresh'
])
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative w-full sm:max-w-md">
      <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

      <input
        :value="searchQuery"
        type="text"
        placeholder="Rechercher une réservation..."
        class="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        @input="emit('update:searchQuery', $event.target.value)"
      />
    </div>

    <div class="flex items-center gap-2">
      <select
        :value="statusFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
        @change="emit('update:statusFilter', $event.target.value)"
      >
        <option value="ALL">Tous les statuts</option>
        <option value="PENDING">En attente</option>
        <option value="APPROVED">Approuvées</option>
        <option value="REJECTED">Refusées</option>
        <option value="CANCELLED">Annulées</option>
      </select>

      <button
        type="button"
        title="Actualiser"
        aria-label="Actualiser les réservations"
        class="rounded-lg border border-gray-300 p-2 text-gray-600 transition hover:bg-gray-50"
        @click="emit('refresh')"
      >
        <RefreshCw
          class="h-4 w-4"
          :class="{ 'animate-spin': loading }"
        />
      </button>
    </div>
  </div>
</template>
