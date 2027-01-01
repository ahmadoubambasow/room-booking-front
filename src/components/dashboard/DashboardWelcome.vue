<script setup>

defineProps({
  role: {
    type: String,
    required: true
  },
  isManager: {
    type: Boolean,
    default: false
  }
})


</script>


<template>
  <section class="mb-8">
    <p class="text-sm text-blue-600 font-semibold uppercase tracking-wide">
      {{ role }}
    </p>

    <h1 class="text-3xl font-bold text-slate-900 mt-2">
      Bienvenue sur URBS !
    </h1>

    <p class="text-slate-500 mt-2">
      {{
        isManager
          ? 'Gérez les salles, les réservations et les utilisateurs de votre établissement.'
          : 'Consultez les salles et gérez vos demandes de réservation.'
      }}
    </p>
  </section>
</template>
