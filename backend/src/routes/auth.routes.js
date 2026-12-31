const { Router } = require('express');
const {
  login,
  getProfile,
  changePassword,
  forgotPassword,
  resetPassword
} = require('../controllers/auth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = Router();

// Endpoint público institucional
router.post('/login', login);

// Endpoint protegido para validar sesión y perfil
router.get('/me', authenticateToken, getProfile);

// Endpoint protegido para cambiar la contraseña del usuario autenticado
router.patch('/change-password', authenticateToken, changePassword);

// Recuperación pública de contraseña
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;