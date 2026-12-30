
<script setup>
import { Clock3, CheckCircle2, XCircle, CalendarDays } from 'lucide-vue-next'

defineProps({
  total: { type: Number, default: 0 },
  pending: { type: Number, default: 0 },
  approved: { type: Number, default: 0 },
  rejected: { type: Number, default: 0 }
})
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Total des réservations</p>
          <p class="mt-2 text-2xl font-bold text-gray-900">{{ total }}</p>
        </div>
        <div class="rounded-lg bg-blue-50 p-3">
          <CalendarDays class="h-6 w-6 text-blue-600" />
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">En attente (page)</p>
          <p class="mt-2 text-2xl font-bold text-yellow-600">{{ pending }}</p>
        </div>
        <div class="rounded-lg bg-yellow-50 p-3">
          <Clock3 class="h-6 w-6 text-yellow-600" />
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Approuvées (page)</p>
          <p class="mt-2 text-2xl font-bold text-green-600">{{ approved }}</p>
        </div>
        <div class="rounded-lg bg-green-50 p-3">
          <CheckCircle2 class="h-6 w-6 text-green-600" />
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500">Refusées (page)</p>
          <p class="mt-2 text-2xl font-bold text-red-600">{{ rejected }}</p>
        </div>
        <div class="rounded-lg bg-red-50 p-3">
          <XCircle class="h-6 w-6 text-red-600" />
        </div>
      </div>
    </div>
  </div>
</template>
