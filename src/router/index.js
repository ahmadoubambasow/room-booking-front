import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../views/auth/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import RoomsView from '@/views/rooms/RoomsView.vue'
import ReservationsView from '@/views/reservations/ReservationsView.vue'

import { useAuthStore } from '@/stores/auth'
import UserViews from '@/views/users/UserViews.vue'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: {
      guestOnly: true
    }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/rooms',
    name: 'rooms',
    component: RoomsView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/reservations',
    name: 'reservations',
    component: ReservationsView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/users',
    name: 'users',
    component: UserViews,
    meta: {
      requiresAuth: true,
      requiresManager: true
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Vérification de l'authentification et des autorisations avant chaque navigation.
router.beforeEach((to) => {
  const authStore = useAuthStore()

  // Une route protégée nécessite une session valide.
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' }
  }

  // Un utilisateur connecté ne retourne pas à la connexion.
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  // Les routes d'administration sont réservées aux gestionnaires.
  if (to.meta.requiresManager && !authStore.isManager) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
