import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const navigate = useNavigate();

  // Verificar autenticación solo una vez al cargar
  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      setAuthChecked(true);
    };
    
    checkAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error en el servidor');
      }

      const data = await response.json();

      setUser(data.user);
      setToken(data.token);
      
      // Guardar en localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Forzar redirección inmediata
      window.location.href = '/dashboard';
      
      return { success: true, message: '¡Login exitoso!' };
      
    } catch (error) {
      if (error.name === 'AbortError') {
        return { success: false, error: 'Timeout: El servidor tardó demasiado en responder' };
      }
      return { success: false, error: error.message || 'Error de conexión' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error en el servidor');
      }

      const data = await response.json();

      setUser(data.user);
      setToken(data.token);
      
      // Guardar en localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Forzar redirección inmediata
      window.location.href = '/dashboard';
      
      return { success: true, message: '¡Registro exitoso!' };
      
    } catch (error) {
      if (error.name === 'AbortError') {
        return { success: false, error: 'Timeout: El servidor tardó demasiado en responder' };
      }
      return { success: false, error: error.message || 'Error de conexión' };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback((showNotification = true) => {
    setUser(null);
    setToken(null);
    
    // Limpiar localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    if (showNotification) {
      toast.success('Sesión cerrada correctamente');
    }
    
    // Forzar recarga completa para limpiar estado
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  }, []);

  const isAuthenticated = () => {
    return !!user && !!token;
  };

  return {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: isAuthenticated(),
    loading,
    authChecked
  };
};