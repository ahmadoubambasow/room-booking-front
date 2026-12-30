
import api from '@/services/api'

/**
 * Service centralisant les appels API relatifs aux réservations.
 *
 * Les paramètres de pagination sont transmis au backend.
 * Les composants Vue ne communiquent jamais directement avec Axios.
 */
export const reservationService = {

  /**
   * Crée une demande de réservation.
   * L'identifiant du demandeur est déterminé par le JWT.
   */
  async createReservation(reservationData) {
    const response = await api.post('/reservations', reservationData)
    return response.data
  },

  /**
   * Récupère les réservations de l'utilisateur connecté
   * avec pagination.
   */
  async getMyReservations(params = {}) {
    const response = await api.get(
      '/reservations/my-reservations/paginated',
      { params }
    )
    return response.data
  },

  /**
   * Récupère toutes les réservations avec pagination.
   * Fonctionnalité destinée au gestionnaire.
   */
  async getAllReservations(params = {}) {
    const response = await api.get(
      '/reservations/paginated',
      { params }
    )
    return response.data
  },

  /**
   * Récupère les réservations correspondant à un statut.
   * Exemples : PENDING, APPROVED, REJECTED, CANCELLED.
   */
  async getReservationsByStatus(status, params = {}) {
    const response = await api.get(
      `/reservations/status/${status}/paginated`,
      { params }
    )
    return response.data
  },

  /**
   * Récupère une réservation par son identifiant.
   */
  async getReservationById(id) {
    const response = await api.get(`/reservations/${id}`)
    return response.data
  },

  /**
   * Approuve une demande de réservation.
   */
  async approveReservation(id) {
    const response = await api.patch(
      `/reservations/${id}/approve`
    )
    return response.data
  },

  /**
   * Refuse une demande avec un motif.
   */
  async rejectReservation(id, rejectionReason) {
    const response = await api.patch(
      `/reservations/${id}/reject`,
      { rejectionReason }
    )
    return response.data
  },

  /**
   * Annule une réservation.
   */
  async cancelReservation(id) {
    const response = await api.patch(
      `/reservations/${id}/cancel`
    )
    return response.data
  }
}
