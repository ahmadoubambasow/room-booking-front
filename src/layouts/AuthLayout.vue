
<template>
  <main class="min-h-screen bg-slate-100 flex items-center justify-center p-4">

    <!-- Conteneur principal de l'authentification -->
    <div class="w-full max-w-5xl min-h-[600px] bg-white rounded-2xl shadow-xl overflow-hidden grid md:grid-cols-2">

      <!-- Partie présentation de URBS -->
      <section class="hidden md:flex flex-col justify-between bg-blue-950 text-white p-12">

        <div>
          <div class="flex items-center gap-3">
            <div class="bg-white/10 p-3 rounded-xl">
              <Building2 :size="30" />
            </div>

            <span class="text-2xl font-bold tracking-wide">
              URBS
            </span>
          </div>

          <h1 class="text-4xl font-bold leading-tight mt-20">
            Gérez vos espaces universitaires simplement.
          </h1>

          <p class="text-blue-200 mt-6 leading-relaxed">
            Une plateforme centralisée pour consulter les salles,
            organiser les réservations et optimiser leur utilisation.
          </p>
        </div>

        <p class="text-sm text-blue-300">
          University Room Booking System
        </p>
      </section>

      <!-- Partie contenant le formulaire -->
      <section class="flex items-center justify-center p-6 sm:p-10">

        <div class="w-full max-w-md">
          <slot />
        </div>

      </section>

    </div>
  </main>
</template>

<script setup>
import { Building2 } from 'lucide-vue-next'
</script>
