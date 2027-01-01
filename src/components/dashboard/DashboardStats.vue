
<script setup>
import DashboardCard from './DashboardCard.vue'
import DashboardLoading from './DashboardLoading.vue'

defineProps({
  cards: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  hasError: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <section>
    <h2 class="text-lg font-semibold text-slate-800 mb-5">
      {{ cards.length === 4 ? 'Administration' : 'Mon espace enseignant' }}
    </h2>

    <DashboardLoading v-if="loading" />

    <template v-else>
        <div class="grid grid-cols-4 gap-4 items-stretch">
            <DashboardCard
            v-for="card in cards"
            :key="card.title"
            v-bind="card"
            />
        </div>

      <p v-if="hasError" class="mt-4 text-sm text-amber-600">
        Certaines statistiques n'ont pas pu être chargées.
        Vérifiez votre connexion ou vos autorisations.
      </p>
    </template>
  </section>
</template>
