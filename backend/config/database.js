import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'r3n',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conectado a MySQL correctamente');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error.message);
    return false;
  }
};

export const initializeDatabase = async () => {
  try {
    // Crear base de datos si no existe
    const createDbQuery = `CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`;
    const tempPool = mysql.createPool({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password
    });
    
    await tempPool.execute(createDbQuery);
    await tempPool.end();

    
    
    await pool.execute(createTableQuery);
    
    // Insertar usuario demo si no existe
    const checkUserQuery = 'SELECT id FROM users WHERE email = "demo@example.com"';
    const [users] = await pool.execute(checkUserQuery);
    
    if (users.length === 0) {
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.default.hash('password123', 10);
      
      const insertUserQuery = `
        INSERT INTO users (name, email, password) 
        VALUES (?, ?, ?)
      `;
      await pool.execute(insertUserQuery, ['Usuario Demo', 'demo@example.com', hashedPassword]);
      console.log('✅ Usuario demo creado');
    }
    
    console.log('✅ Base de datos inicializada correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error);
    return false;
  }
};

// ¡EXPORTACIÓN CORRECTA!
export default pool;