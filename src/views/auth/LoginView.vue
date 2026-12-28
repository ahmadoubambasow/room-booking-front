<script setup>

import LoginForm from '@/components/auth/LoginForm.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { useAuthStore } from '@/stores/auth';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

// Accès à la navigation et au store d'auhentification
const router = useRouter()
const authStore = useAuthStore()

// Etats de l'interface
const loading = ref(false)
const errorMessage = ref('')

// Effectue la connexion auprès du backend
async function handleLogin(credentials) {
    loading.value = true
    errorMessage.value = ''

    try {
        await authStore.login(
            credentials.email,
            credentials.password
        )

        // destination temporaire après connexion réussi
        await router.push('/dashboard')
    } catch (error) {
        // Gestion des erreurs renvoyées par le backend
        if (error.response?.status === 401) {
            errorMessage.value = 'Adresse e-mail ou mot de passe incorrect.'
        } else if (error.response?.status === 400) {
            errorMessage.value = 'veuillez vérifier les informations saisies.'
        } else {
            errorMessage.value = 'Impossible de contacter le serveur. Réssayez plus tard.'
        }
    } finally {
        loading.value = false
    }
}

</script>

<template>
    <AuthLayout>
        <!-- Formulaire indépendant du layout -->
        <LoginForm
            :loading="loading"
            :error-message="errorMessage"
            @submit="handleLogin"
        />
    </AuthLayout>
</template>