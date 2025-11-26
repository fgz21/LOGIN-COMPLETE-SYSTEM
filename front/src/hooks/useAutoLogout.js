import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

export const useAutoLogout = (timeoutMinutes = 5) => {
  const timeoutRef = useRef(null);
  
  // Eventos para detectar actividad
  const events = ['mousedown', 'keypress', 'touchstart', 'scroll'];

  const autoLogout = () => {
    console.log('🔄 Cerrando sesión por inactividad...');
    toast.error('Sesión cerrada por inactividad');
    
    // Limpiar localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Forzar recarga completa
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  };

  const resetTimer = () => {
    // Limpiar timer existente
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Configurar nuevo timer
    const timeoutMs = timeoutMinutes * 60 * 1000;
    timeoutRef.current = setTimeout(autoLogout, timeoutMs);
  };

  useEffect(() => {
    console.log('🔄 Iniciando auto-logout timer...');
    
    // Agregar event listeners
    events.forEach(event => {
      document.addEventListener(event, resetTimer);
    });

    // Iniciar el timer inmediatamente
    resetTimer();

    // Cleanup
    return () => {
      console.log('🔄 Limpiando auto-logout timer...');
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      events.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [timeoutMinutes]);

  return { resetTimer };
};