<script setup>

import { ref } from 'vue';
import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight
} from 'lucide-vue-next'

// Propriétés reçues depuis la page de connexion
defineProps({
    loading: {
        type: Boolean,
        default: false
    },
    errorMessage: {
        type: String,
        defaul: ''
    }
})

// Evénement envoyé à la page parente lors de la soumission
const emit = defineEmits(['submit'])

// Données saisies dans le formulaire
const email = ref('')
const password = ref('')

// controle de visibilité du mot de passe
const showPassord = ref(false)

// Transmet les identifiants à la page parente
function handleSubmit() {
    emit('submit', {
        email: email.value.trim(),
        password: password.value
    })
}
</script>

<template>
  <div>
    <!-- En-tête du formulaire -->
    <div class="mb-8">
      <p class="text-sm font-semibold text-blue-600 mb-2">
        ESPACE UNIVERSITAIRE
      </p>

      <h2 class="text-3xl font-bold text-slate-900">
        Bienvenue !
      </h2>

      <p class="text-slate-500 mt-2">
        Connectez-vous pour accéder à votre espace.
      </p>
    </div>

    <!-- Formulaire d'authentification -->
    <form class="space-y-5" @submit.prevent="handleSubmit">

      <!-- Champ email -->
      <div>
        <label
          for="email"
          class="block text-sm font-medium text-slate-700 mb-2"
        >
          Adresse e-mail
        </label>

        <div class="relative">
          <Mail
            :size="19"
            class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="exemple@universite.edu"
            autocomplete="email"
            required
            class="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-lg outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <!-- Champ mot de passe -->
      <div>
        <label
          for="password"
          class="block text-sm font-medium text-slate-700 mb-2"
        >
          Mot de passe
        </label>

        <div class="relative">
          <LockKeyhole
            :size="19"
            class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Votre mot de passe"
            autocomplete="current-password"
            required
            class="w-full pl-11 pr-12 py-3 border border-slate-300 rounded-lg outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          <!-- Affichage ou masquage du mot de passe -->
          <button
            type="button"
            @click="showPassword = !showPassword"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
          >
            <EyeOff v-if="showPassword" :size="19" />
            <Eye v-else :size="19" />
          </button>
        </div>
      </div>

      <!-- Message d'erreur retourné par la page parente -->
      <div
        v-if="errorMessage"
        role="alert"
        class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3"
      >
        {{ errorMessage }}
      </div>

      <!-- Bouton de connexion -->
      <button
        type="submit"
        :disabled="loading"
        class="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition"
      >
        <span>
          {{ loading ? 'Connexion en cours...' : 'Se connecter' }}
        </span>

        <ArrowRight v-if="!loading" :size="19" />
      </button>

    </form>

    <!-- Informations complémentaires -->
    <p class="text-center text-xs text-slate-400 mt-8">
      Accès réservé aux utilisateurs autorisés de l'université.
    </p>
  </div>
</template>