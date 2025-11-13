// Modelo relacionado: Visit
// Crear, listar, editar y eliminar visitas.

import apiClient from './apiClient';

// Listar todas las visitas (según rol)
export const getVisits = async () => {
    const response = await apiClient.get('visits/');
    return response.data;
};

// Obtener una visita
export const getVisit = async (id) => {
    const response = await apiClient.get(`visits/${id}/`);
    return response.data;
};

// Crear una nueva visita (docente)
export const createVisit = async (visitData) => {
    const response = await apiClient.post('visits/', visitData);
    return response.data;
};

// Editar visita
export const updateVisit = async (id, visitData) => {
    const response = await apiClient.put(`visits/${id}/`, visitData);
    return response.data;
};

// Eliminar visita
export const deleteVisit = async (id) => {
    const response = await apiClient.delete(`visits/${id}/`);
    return response.data;
};
