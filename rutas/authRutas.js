const express = require('express');
const router = express.Router();
const {
  loginAdmin,
  registroCliente,
  loginCliente,
  obtenerPerfil
} = require('../controladores/authController');
const {
  validateLogin,
  validateRegistroCliente
} = require('../middlewares/authValidator');
const { verificarToken } = require('../middlewares/verificarToken');

// Rutas públicas
router.post('/login-admin', validateLogin, loginAdmin);
router.post('/registro-cliente', validateRegistroCliente, registroCliente);
router.post('/login-cliente', validateLogin, loginCliente);

// Ruta protegida (cualquier rol autenticado)
router.get('/perfil', verificarToken, obtenerPerfil);

module.exports = router;