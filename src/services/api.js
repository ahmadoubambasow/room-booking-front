import axios from 'axios'

// Configuration centralisée des appels vers le backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

// Ajoute automatiquement le JWT aux requêtes authentifiées.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('urbs_token')
    const tokenType = localStorage.getItem('urbs_token_type') || 'Bearer'

    if (token) {
      config.headers.Authorization = `${tokenType} ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

export default api