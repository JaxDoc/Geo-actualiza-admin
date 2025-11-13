// Modelo relacionado: UserProfile
// Listar usuarios, cambiar roles (admin).


import apiClient from './apiClient';

// Obtener todos los usuarios (solo admin)
export const getUsers = async () => {
    const response = await apiClient.get('users/');
    return response.data;
};

// Obtener perfil de un usuario específico
export const getUserById = async (id) => {
    const response = await apiClient.get(`users/${id}/`);
    return response.data;
};

// Actualizar rol o datos del usuario (admin)
export const updateUser = async (id, userData) => {
    const response = await apiClient.put(`users/${id}/`, userData);
    return response.data;
};

// Eliminar usuario (solo admin)
export const deleteUser = async (id) => {
    const response = await apiClient.delete(`users/${id}/`);
    return response.data;
};

// Obtener el usuario autenticado (perfil)
export const getCurrentProfile = async () => {
    const response = await apiClient.get('users/me/');
    return response.data;
};
