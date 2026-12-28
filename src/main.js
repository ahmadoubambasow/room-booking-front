import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

// Importation des styles globaux de l'application.
import './assets/main.css'

// Création de l'application Vue.
const app = createApp(App)

// Activation de Pinia pour la gestion des états.
app.use(createPinia())

// Activation de Vue Router pour la navigation.
app.use(router)

// Montage de l'application dans le DOM.
app.mount('#app')
