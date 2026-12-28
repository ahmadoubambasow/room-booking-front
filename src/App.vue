
<script setup>
// Icône importée depuis Lucide Vue Next.
import { CalendarDays, Building2 } from 'lucide-vue-next'
</script>

<template>
  <main class="min-h-screen bg-slate-100 flex items-center justify-center p-6">
    <section class="bg-white rounded-2xl shadow-lg p-10 max-w-lg w-full text-center">

      <div class="flex justify-center gap-3 text-blue-700 mb-5">
        <Building2 :size="36" />
        <CalendarDays :size="36" />
      </div>

      <h1 class="text-3xl font-bold text-blue-950 mb-3">
        URBS
      </h1>

      <p class="text-slate-600 mb-6">
        University Room Booking System
      </p>

      <span class="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
        Configuration réussie !
      </span>

    </section>
  </main>
</template>
