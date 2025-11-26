import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import { testConnection, initializeDatabase } from './config/database.js';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Inicializar base de datos
const initializeApp = async () => {
  console.log('🔄 Inicializando base de datos...');
  
  const dbConnected = await testConnection();
  if (!dbConnected) {
    console.log('❌ No se pudo conectar a la base de datos');
    process.exit(1);
  }
  
  await initializeDatabase();
};

// Rutas
app.use('/api/auth', authRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Ruta de prueba de base de datos
app.get('/api/db-status', async (req, res) => {
  try {
    const dbConnected = await testConnection();
    res.json({ 
      database: dbConnected ? 'Conectado' : 'Desconectado',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Error interno del servidor' });
});

// Iniciar servidor
initializeApp().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📊 Base de datos: MySQL`);
  });
});