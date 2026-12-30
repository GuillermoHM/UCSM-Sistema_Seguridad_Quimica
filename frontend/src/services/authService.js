const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Envía credenciales al backend para autenticación y obtención de JWT
 */
export const loginRequest = async (email, password) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al iniciar sesión');
  }

  return data; // Retorna { success, token, usuario }
};

/**
 * Consulta la sesión activa contra el endpoint /auth/me
 */
export const fetchProfileRequest = async (token) => {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Sesión no válida o expirada');
  }

  return data;
};

export const changePasswordRequest = async (token, currentPassword, newPassword) => {
  const res = await fetch(`${API_URL}/auth/change-password`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ currentPassword, newPassword })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al cambiar la contraseña.');
  }

  return data;
};

export const forgotPasswordRequest = async (email) => {
  const res = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'No se pudo procesar la solicitud.');
  }

  return data;
};

export const resetPasswordRequest = async (token, newPassword) => {
  const res = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ token, newPassword })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'No se pudo restablecer la contraseña.');
  }

  return data;
};