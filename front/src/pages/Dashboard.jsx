import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useAutoLogout } from '../hooks/useAutoLogout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { resetTimer } = useAutoLogout(5); // 5 minutos de inactividad
  const [showWarning, setShowWarning] = useState(false);
  const warningTimerRef = useState(null);

  // Mostrar advertencia 1 minuto antes del logout
  useEffect(() => {
    // Limpiar timer anterior
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
    }

    // Programar advertencia para 4 minutos (1 minuto antes del logout)
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
    }, 4 * 60 * 1000); // 4 minutos

    return () => {
      if (warningTimerRef.current) {
        clearTimeout(warningTimerRef.current);
      }
    };
  }, []);

  const handleLogout = () => {
    logout(true);
  };

  const handleUserActivity = () => {
    resetTimer(); // Reiniciar timer con cualquier actividad
    setShowWarning(false); // Ocultar advertencia
    
    // Reprogramar la advertencia
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
    }
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
    }, 4 * 60 * 1000);
  };

  return (
    <div 
      className="min-h-screen bg-gray-100" 
      onClick={handleUserActivity}
      onKeyPress={handleUserActivity}
      onMouseMove={handleUserActivity}
    >
      {/* Header con información de sesión */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Bienvenido, <span className="font-semibold">{user?.name || user?.email}</span>
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Indicador de estado de sesión */}
              <div className={`text-sm ${showWarning ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                {showWarning ? '⚠️ Sesión por expirar' : '✅ Sesión activa'}
              </div>
              
              {/* Botón de cerrar sesión */}
              <Button 
                variant="secondary" 
                onClick={handleLogout}
                className="px-4 py-2"
              >
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Advertencia de cierre de sesión */}
      {showWarning && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              ⚠️
            </div>
            <div className="ml-3">
              <p className="text-sm">
                Tu sesión se cerrará en 1 minuto por inactividad. 
                <span className="font-semibold"> Mueve el mouse o presiona una tecla para continuar.</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <h3 className="text-lg font-semibold mb-2">Información del Usuario</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>ID:</strong> {user?.id}</p>
                <p><strong>Nombre:</strong> {user?.name}</p>
                <p><strong>Email:</strong> {user?.email}</p>
              </div>
            </Card>
            
            <Card>
              <h3 className="text-lg font-semibold mb-2">Estadísticas</h3>
              <p className="text-gray-600">Aquí irán tus estadísticas...</p>
            </Card>
            
            <Card>
              <h3 className="text-lg font-semibold mb-2">Actividad Reciente</h3>
              <p className="text-gray-600">Aquí irá tu actividad reciente...</p>
            </Card>
            
            <Card>
              <h3 className="text-lg font-semibold mb-2">Seguridad</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>✅ Sesión activa</p>
                <p>⏱️ Cierre automático después de 5 minutos de inactividad</p>
                <p>🔒 Protegido por auto-logout</p>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;