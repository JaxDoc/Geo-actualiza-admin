// Consulta combinada de varias tablas)
// Descargar datos por sección o empresa.

import apiClient from './apiClient';

// Descargar reportes en CSV o Excel
export const downloadReport = async (type = 'csv', filters = {}) => {
    const response = await apiClient.get(`reports/export/`, {
    params: { type, ...filters },
    responseType: 'blob', // importante para descargar archivos
    });
    return response;
};

// Obtener resumen general (visitas, evidencias, etc.)
export const getDashboardData = async () => {
    const response = await apiClient.get('reports/dashboard/');
    return response.data;
};
