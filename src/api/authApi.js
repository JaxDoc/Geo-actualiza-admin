import apiClient from './apiClient';

// ---- Manejo de tokens ----
export const saveTokens = (access, refresh) => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
};

export const getAccessToken = () => localStorage.getItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  window.location.href = '/login';
};

// ---- Login ----
export const login = async (username, password) => {
  try {
    const response = await apiClient.post('token/', { username, password });
    const { access, refresh } = response.data;

    saveTokens(access, refresh);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${access}`;

    return { success: true, data: { access, refresh } };
  } catch (error) {
    // Normaliza mensaje
    let message = 'Usuario o contraseña incorrectos';
    const data = error.response?.data;

    if (data?.non_field_errors) {
      message = data.non_field_errors.join(' ');
    } else if (data?.username) {
      message = `Usuario: ${data.username.join(' ')}`;
    } else if (data?.password) {
      
      message = `Contraseña: ${data.password.join(' ')}`;
    }

    // Retorna un objeto sin lanzar excepción
    return { success: false, error: message };
  }
};

// ---- Refresh token manual (por si lo necesitas aparte) ----
export const refreshToken = async () => {
  try {
    const refresh = getRefreshToken();
    if (!refresh) throw { detail: 'No hay refresh token disponible' };

    const response = await apiClient.post('token/refresh/', { refresh });
    const { access } = response.data;

    saveTokens(access, refresh);
    apiClient.defaults.headers.Authorization = `Bearer ${access}`;

    return access;
  } catch (error) {
    logout();
    throw error.response?.data || { detail: 'Error al refrescar token' };
  }
};

// ---- Obtener usuario actual ----
export const getCurrentUser = async () => {
  try {
    const access = getAccessToken();
    if (!access) {
      const newAccess = await refreshToken();
      apiClient.defaults.headers.Authorization = `Bearer ${newAccess}`;
    }

    const { data } = await apiClient.get('users/me/');
    return data;
  } catch (error) {
    // Si es 401, intenta una sola vez refrescar y reintentar
    if (error.response?.status === 401) {
      try {
        const newAccess = await refreshToken();
        apiClient.defaults.headers.Authorization = `Bearer ${newAccess}`;
        const { data } = await apiClient.get('users/me/');
        return data;
      } catch {
        logout();
      }
    }
    throw error.response?.data || { detail: 'No se pudo obtener el usuario actual' };
  }
};
