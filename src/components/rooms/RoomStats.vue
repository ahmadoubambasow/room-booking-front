
<script setup>
import { DoorOpen, CheckCircle2, XCircle } from 'lucide-vue-next'

defineProps({
  total: {
    type: Number,
    default: 0
  },
  active: {
    type: Number,
    default: 0
  },
  inactive: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">

    <!-- Total des salles -->
    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Total des salles</p>
          <p class="mt-2 text-2xl font-bold text-gray-900">
            {{ total }}
          </p>
        </div>

        <div class="rounded-lg bg-blue-50 p-3">
          <DoorOpen class="h-6 w-6 text-blue-600" />
        </div>
      </div>
    </div>

    <!-- Salles actives -->
    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Salles actives</p>
          <p class="mt-2 text-2xl font-bold text-green-600">
            {{ active }}
          </p>
        </div>

        <div class="rounded-lg bg-green-50 p-3">
          <CheckCircle2 class="h-6 w-6 text-green-600" />
        </div>
      </div>
    </div>

    <!-- Salles inactives -->
    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Salles inactives</p>
          <p class="mt-2 text-2xl font-bold text-gray-600">
            {{ inactive }}
          </p>
        </div>

        <div class="rounded-lg bg-gray-100 p-3">
          <XCircle class="h-6 w-6 text-gray-500" />
        </div>
      </div>
    </div>

  </div>
</template>
