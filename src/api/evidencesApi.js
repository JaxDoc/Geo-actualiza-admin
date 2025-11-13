// Modelo relacionado: Evidence
//Subir evidencias, listar por visita o estudiante.

import apiClient from './apiClient';

// Subir evidencia (estudiante)
export const uploadEvidence = async (formData) => {
    const response = await apiClient.post('evidences/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

// Listar evidencias del usuario o sección
export const getEvidences = async (params = {}) => {
    const response = await apiClient.get('evidences/', { params });
    return response.data;
};

// Obtener evidencia específica
export const getEvidence = async (id) => {
    const response = await apiClient.get(`evidences/${id}/`);
    return response.data;
};

// Eliminar evidencia
export const deleteEvidence = async (id) => {
    const response = await apiClient.delete(`evidences/${id}/`);
    return response.data;
};
