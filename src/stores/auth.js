
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

const TOKEN_KEY = 'urbs_token'
const TOKEN_TYPE_KEY = 'urbs_token_type'
const EXPIRATION_KEY = 'urbs_token_expiration'

export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem(TOKEN_KEY))
    const tokenType = ref(
        localStorage.getItem(TOKEN_TYPE_KEY) || 'Bearer'
    )

    const expiration = ref(
        Number(localStorage.getItem(EXPIRATION_KEY)) || null
    )

    const isAuthenticated = computed(() => {
        return Boolean(
            token.value &&
            expiration.value &&
            Date.now() < expiration.value
        )
    })

    async function login(email, password) {
        const response = await api.post('/auth/login', {
            email,
            password
        })

        const data = response.data

        token.value = data.token
        tokenType.value = data.tokenType || 'Bearer'

        expiration.value = Date.now() + data.expiresIn

        localStorage.setItem(TOKEN_KEY, token.value)
        localStorage.setItem(TOKEN_TYPE_KEY, tokenType.value)
        localStorage.setItem(
            EXPIRATION_KEY,
            expiration.value.toString()
        )

        return data
    }

    function logout() {
        token.value = null
        tokenType.value = 'Bearer'
        expiration.value = null

        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(TOKEN_TYPE_KEY)
        localStorage.removeItem(EXPIRATION_KEY)
    }

    return {
        token,
        tokenType,
        expiration,
        isAuthenticated,
        login,
        logout
    }
})
