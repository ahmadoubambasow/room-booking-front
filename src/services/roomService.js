import api from "./api";
 
/**
 * Service centralisant les appels API relatifs aux salles
 * Les composants Vue ne communiquent pas directement avec Axios
 */

export const roomService = {

    /**
     * Récupère toutes les salles avec pagination
     * Réservé au MANAGER par les règles de sécurité du backend
     */
    async getAllRooms(params = {}) {
        const response = await api.get('/rooms/paginated', {
            params
        })
        return response.data
    },

    /**
     * Récupère uniquement les salles actives
     * Accessible aux enseignants et aux gestionnaires
     */
    async getActiveRooms(params = {}) {
        const response = await api.get('/rooms/active/paginated', {
            params
        })

        return response.data
    },

    /**
     * Récupère les informations détaillées d'une salle
     */
    async getRoomId(id) {
        const response = await api.get(`/rooms/${id}`)
        return response.data
    },

    /**
     * Crée une nouvelle salle
     */
    async createRooms(roomData) {
        const response = await api.post('/rooms', roomData)
        return response.data
    },

    /**
     * Active une salle
     */
    async activateRoom(id) {
        const response = await api.patch(`/rooms/${id}/activate`)
        return response.data
    },

    /**
     * Désactive une salle
     */
    async deactivateRoom(id) {
        const response = await api.patch(`/rooms/${id}/deactivate`)
        return response.data
    }
}