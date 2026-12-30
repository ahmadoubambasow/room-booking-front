
import api from "./api";

/**
 * Service centralisant les appels API relatifs aux utilisateurs.
 * Les composants Vue ne communiquent pas directement avec Axios.
 */
export const userService = {

    /**
     * Récupère tous les utilisateurs avec pagination.
     * Réservé au MANAGER selon les règles de sécurité du backend.
     */
    async getAllUsers(params = {}) {
        const response = await api.get('/users/paginated', {
            params
        });

        return response.data;
    },

    /**
     * Récupère les informations détaillées d'un utilisateur.
     */
    async getUserById(id) {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    /**
     * Recherche un utilisateur par son adresse e-mail.
     */
    async getUserByEmail(email) {
        const response = await api.get('/users/by-email', {
            params: { email }
        });

        return response.data;
    },

    /**
     * Crée un nouvel utilisateur.
     * Le backend attribue automatiquement le rôle TEACHER.
     */
    async createUser(userData) {
        const response = await api.post('/users', userData);
        return response.data;
    },

    /**
     * Active un compte utilisateur.
     */
    async activateUser(id) {
        const response = await api.patch(`/users/${id}/activate`);
        return response.data;
    },

    /**
     * Désactive un compte utilisateur.
     */
    async deactivateUser(id) {
        const response = await api.patch(`/users/${id}/deactivate`);
        return response.data;
    }
};
