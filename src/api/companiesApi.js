// Modelo relacionado: Company
// Listar empresas y ubicaciones (mapa).

import apiClient from './apiClient';

// Listar empresas
export const getCompanies = async () => {
    const response = await apiClient.get('companies/');
    return response.data;
};

// Crear empresa
export const createCompany = async (companyData) => {
    const response = await apiClient.post('companies/', companyData);
    return response.data;
};

// Editar empresa
export const updateCompany = async (id, companyData) => {
    const response = await apiClient.put(`companies/${id}/`, companyData);
    return response.data;
};

// Eliminar empresa
export const deleteCompany = async (id) => {
    const response = await apiClient.delete(`companies/${id}/`);
    return response.data;
};
