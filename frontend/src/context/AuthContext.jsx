import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextBase';
import { loginRequest } from '../services/authService';

const parseJwtExp = (token) => {
  try {
    const payloadSegment = token.split('.')[1];
    if (!payloadSegment) return null;

    const base64Payload = payloadSegment
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(payloadSegment.length / 4) * 4, '=');
    const payload = JSON.parse(atob(base64Payload));

    return typeof payload.exp === 'number' && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : null;
  } catch {
    return null;
  }
};

const getStoredAuth = () => {
  const token = localStorage.getItem('token_ucsm');
  const expMs = token ? parseJwtExp(token) : null;

  if (!token || expMs === null || Date.now() >= expMs) {
    localStorage.removeItem('token_ucsm');
    localStorage.removeItem('user_ucsm');
    return { token: null, user: null };
  }

  const savedUser = localStorage.getItem('user_ucsm');
  return { token, user: savedUser ? JSON.parse(savedUser) : null };
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(getStoredAuth);
  const { token, user } = auth;
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await loginRequest(email, password);
      const user = {
        ...data.usuario,
        mustChangePassword: data.usuario?.mustChangePassword || false
      };

      localStorage.setItem('token_ucsm', data.token);
      localStorage.setItem('user_ucsm', JSON.stringify(user));
      setAuth({ token: data.token, user });
      return { success: true, mustChangePassword: user.mustChangePassword };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('token_ucsm');
    localStorage.removeItem('user_ucsm');
    setAuth({ token: null, user: null });
  }, []);

  const completeForcedPasswordChange = useCallback((newToken) => {
    const user = { ...auth.user, mustChangePassword: false };
    localStorage.setItem('token_ucsm', newToken);
    localStorage.setItem('user_ucsm', JSON.stringify(user));
    setAuth({ token: newToken, user });
  }, [auth.user]);

  useEffect(() => {
    if (!token) return undefined;

    const expMs = parseJwtExp(token);
    if (expMs === null) return undefined;

    const timeoutId = window.setTimeout(() => {
      logout();
      window.location.assign('/login?expired=1');
    }, Math.max(0, expMs - Date.now()));

    return () => window.clearTimeout(timeoutId);
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        esGestion: user?.rol === 'GESTION',
        esAcademico: user?.rol === 'ACADEMICO',
        loading,
        login,
        logout,
        completeForcedPasswordChange
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};