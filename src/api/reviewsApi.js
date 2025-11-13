// Modelo relacionado: Review
// Validar o rechazar evidencias como docente.

import apiClient from './apiClient';

// Listar revisiones
export const getReviews = async () => {
    const response = await apiClient.get('reviews/');
    return response.data;
};

// Crear o actualizar revisión docente
export const saveReview = async (reviewData) => {
    const response = await apiClient.post('reviews/', reviewData);
    return response.data;
};

// Obtener revisión por evidencia
export const getReviewByEvidence = async (evidenceId) => {
    const response = await apiClient.get(`reviews/evidence/${evidenceId}/`);
    return response.data;
};
