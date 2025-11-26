import express from 'express';
import { body } from 'express-validator';
import authController from '../controllers/authController.js';
import validate from '../middleware/validation.js';

const router = express.Router();

// Validaciones para el login
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('El email debe ser válido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
];

// Validaciones para el registro
const registerValidation = [
  body('name')
    .notEmpty()
    .trim()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2 })
    .withMessage('El nombre debe tener al menos 2 caracteres'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('El email debe ser válido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
];

// Ruta de login
router.post('/login', loginValidation, validate, authController.login);

// Ruta de registro
router.post('/register', registerValidation, validate, authController.register);

export default router;