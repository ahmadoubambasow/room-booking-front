
<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  }
})

// Centralise les libellés et les couleurs des statuts.
const statusConfig = {
  PENDING: {
    label: 'En attente',
    classes: 'bg-yellow-100 text-yellow-700'
  },
  APPROVED: {
    label: 'Approuvée',
    classes: 'bg-green-100 text-green-700'
  },
  REJECTED: {
    label: 'Refusée',
    classes: 'bg-red-100 text-red-700'
  },
  CANCELLED: {
    label: 'Annulée',
    classes: 'bg-gray-100 text-gray-600'
  }
}

const config = computed(() =>
  statusConfig[props.status] || {
    label: props.status || 'Inconnu',
    classes: 'bg-gray-100 text-gray-600'
  }
)
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
    :class="config.classes"
  >
    {{ config.label }}
  </span>
</template>
