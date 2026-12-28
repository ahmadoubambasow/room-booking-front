import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

// Clés utilisées pour conserver les informations de session.
const TOKEN_KEY = 'urbs_token'
const TOKEN_TYPE_KEY = 'urbs_token_type'
const EXPIRATION_KEY = 'urbs_token_expiration'
const ROLE_KEY = 'urbs_user_role'

export const useAuthStore = defineStore('auth', () => {

  // Restauration de la session depuis le stockage local.
  const token = ref(localStorage.getItem(TOKEN_KEY))
  const tokenType = ref(localStorage.getItem(TOKEN_TYPE_KEY) || 'Bearer')
  const expiration = ref(Number(localStorage.getItem(EXPIRATION_KEY)) || null)
  const role = ref(localStorage.getItem(ROLE_KEY))

  // Une session est valide uniquement si le token n'est pas expiré.
  const isAuthenticated = computed(() =>
    Boolean(token.value && expiration.value && Date.now() < expiration.value)
  )

  // Identification du profil connecté.
  const isManager = computed(() => role.value === 'MANAGER')
  const isTeacher = computed(() => role.value === 'TEACHER')

  /**
   * Authentifie l'utilisateur auprès du backend.
   * Le rôle est récupéré directement depuis la réponse du serveur.
   */
  async function login(email, password) {
    const response = await api.post('/auth/login', {
      email,
      password
    })

    const data = response.data

    // Mise à jour de l'état de l'application.
    token.value = data.token
    tokenType.value = data.tokenType || 'Bearer'
    expiration.value = Date.now() + data.expiresIn
    role.value = data.role

    // Persistance de la session.
    localStorage.setItem(TOKEN_KEY, token.value)
    localStorage.setItem(TOKEN_TYPE_KEY, tokenType.value)
    localStorage.setItem(EXPIRATION_KEY, expiration.value.toString())
    localStorage.setItem(ROLE_KEY, role.value)

    return data
  }

  /**
   * Déconnecte l'utilisateur et supprime sa session locale.
   */
  function logout() {
    token.value = null
    tokenType.value = 'Bearer'
    expiration.value = null
    role.value = null

    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_TYPE_KEY)
    localStorage.removeItem(EXPIRATION_KEY)
    localStorage.removeItem(ROLE_KEY)
  }

  return {
    token,
    tokenType,
    expiration,
    role,
    isAuthenticated,
    isManager,
    isTeacher,
    login,
    logout
  }
})
