
<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    default: null
  },
  detail: {
    type: String,
    default: ''
  },
  icon: {
    type: Object,
    required: true
  },
  route: {
    type: String,
    required: true
  }
})
</script>

<template>
  <RouterLink
    :to="route"
    class="group h-full min-h-[240px] flex flex-col bg-white rounded-xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-md transition duration-200"
  >
    <!-- Icône et indicateur de navigation -->
    <div class="flex items-start justify-between">
      <div
        class="w-12 h-12 shrink-0 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center"
      >
        <component :is="icon" :size="24" />
      </div>

      <span class="text-slate-300 group-hover:text-blue-600 transition">
        →
      </span>
    </div>

    <!-- Titre -->
    <h3 class="font-semibold text-slate-900 mt-5">
      {{ title }}
    </h3>

    <!-- Description : hauteur homogène -->
    <p class="text-sm text-slate-500 mt-2 flex-grow">
      {{ description }}
    </p>

    <!-- Statistique positionnée en bas -->
    <div class="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between gap-2">
      <span class="text-3xl font-bold text-slate-900">
        {{ value === null ? '→' : (value ?? '—') }}
      </span>

      <span class="text-xs text-slate-500 text-right">
        {{ detail }}
      </span>
    </div>
  </RouterLink>
</template>
