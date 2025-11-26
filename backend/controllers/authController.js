import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

const authController = {
  login: async (req, res) => {
    const startTime = Date.now();
    let stepTime = startTime;
    
    try {
      const { email, password } = req.body;

      console.log('🔐 Intentando login para:', email);
      console.log('⏱️  Inicio del proceso login');

      // Paso 1: Buscar usuario en la base de datos
      stepTime = Date.now();
      const [users] = await pool.execute(
        'SELECT id, name, email, password FROM users WHERE email = ?',
        [email]
      );
      const dbQueryTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo consulta DB: ${dbQueryTime}ms`);

      if (users.length === 0) {
        console.log('❌ Usuario no encontrado:', email);
        const totalTime = Date.now() - startTime;
        console.log(`⏱️  Login fallido - Tiempo total: ${totalTime}ms`);
        return res.status(401).json({ 
          success: false, 
          message: 'Credenciales inválidas' 
        });
      }

      const user = users[0];
      console.log('✅ Usuario encontrado:', user.email);

      // Paso 2: Verificar contraseña
      stepTime = Date.now();
      const isPasswordValid = await bcrypt.compare(password, user.password);
      const bcryptTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo bcrypt: ${bcryptTime}ms`);
      console.log('🔑 Contraseña válida:', isPasswordValid);
      
      if (!isPasswordValid) {
        const totalTime = Date.now() - startTime;
        console.log(`⏱️  Login fallido - Tiempo total: ${totalTime}ms`);
        return res.status(401).json({ 
          success: false, 
          message: 'Credenciales inválidas' 
        });
      }

      // Paso 3: Generar token JWT
      stepTime = Date.now();
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      const jwtTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo JWT: ${jwtTime}ms`);

      // Tiempo total
      const totalTime = Date.now() - startTime;
      console.log(`✅ Login exitoso - Tiempo total: ${totalTime}ms`);
      console.log(`📊 Resumen tiempos - DB: ${dbQueryTime}ms, Bcrypt: ${bcryptTime}ms, JWT: ${jwtTime}ms`);

      // Responder con los datos del usuario (sin password)
      res.json({
        success: true,
        message: 'Login exitoso',
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        },
        token
      });

    } catch (error) {
      const totalTime = Date.now() - startTime;
      console.error(`💥 Error en login después de ${totalTime}ms:`, error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor' 
      });
    }
  },

  register: async (req, res) => {
    const startTime = Date.now();
    let stepTime = startTime;
    
    try {
      const { name, email, password } = req.body;

      console.log('📝 Intentando registro para:', email);
      console.log('⏱️  Inicio del proceso registro');

      // Paso 1: Verificar si el usuario ya existe
      stepTime = Date.now();
      const [existingUsers] = await pool.execute(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );
      const checkUserTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo verificación usuario: ${checkUserTime}ms`);

      if (existingUsers.length > 0) {
        const totalTime = Date.now() - startTime;
        console.log(`⏱️  Registro fallido - Tiempo total: ${totalTime}ms`);
        return res.status(400).json({
          success: false,
          message: 'El usuario ya existe'
        });
      }

      // Paso 2: Hashear contraseña
      stepTime = Date.now();
      const hashedPassword = await bcrypt.hash(password, 10);
      const bcryptTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo bcrypt hash: ${bcryptTime}ms`);

      // Paso 3: Insertar nuevo usuario
      stepTime = Date.now();
      const [result] = await pool.execute(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword]
      );
      const insertUserTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo inserción usuario: ${insertUserTime}ms`);

      // Paso 4: Generar token
      stepTime = Date.now();
      const token = jwt.sign(
        { 
          userId: result.insertId, 
          email: email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      const jwtTime = Date.now() - stepTime;
      console.log(`⏱️  Tiempo JWT: ${jwtTime}ms`);

      // Tiempo total
      const totalTime = Date.now() - startTime;
      console.log(`✅ Registro exitoso - Tiempo total: ${totalTime}ms`);
      console.log(`📊 Resumen tiempos - Verificación: ${checkUserTime}ms, Bcrypt: ${bcryptTime}ms, Inserción: ${insertUserTime}ms, JWT: ${jwtTime}ms`);

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        user: {
          id: result.insertId,
          name,
          email
        },
        token
      });

    } catch (error) {
      const totalTime = Date.now() - startTime;
      console.error(`💥 Error en registro después de ${totalTime}ms:`, error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
};

export default authController;