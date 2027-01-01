
<script setup>
import { onMounted } from 'vue'

import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'

import DashboardWelcome from '@/components/dashboard/DashboardWelcome.vue'
import DashboardStats from '@/components/dashboard/DashboardStats.vue'

import { useDashboardStats } from '@/composables/useDashboardStats'

const authStore = useAuthStore()

const {
  dashboardCards,
  isLoading,
  hasError,
  loadDashboardStats
} = useDashboardStats(authStore)

onMounted(loadDashboardStats)
</script>

<template>
  <DashboardLayout>
    <DashboardWelcome
      :role="authStore.role"
      :is-manager="authStore.isManager"
    />

    <DashboardStats
      v-if="authStore.isManager || authStore.isTeacher"
      :cards="dashboardCards"
      :loading="isLoading"
      :has-error="hasError"
    />

    <section
      v-else
      class="bg-white p-6 rounded-xl border border-red-200"
    >
      <p class="text-red-600 font-medium">
        Votre rôle n'est pas reconnu. Veuillez vous reconnecter.
      </p>
    </section>
  </DashboardLayout>
</template>
