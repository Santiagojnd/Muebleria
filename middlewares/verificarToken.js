require('dotenv').config();

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Acceso denegado: falta el token de autenticación'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};

const soloAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado: se requieren permisos de administrador'
    });
  }
  next();
};

const adminOPropioCliente = (req, res, next) => {
  if (!req.usuario) {
    return res.status(401).json({
      success: false,
      message: 'Usuario no autenticado'
    });
  }

  const esAdmin = req.usuario.rol === 'admin';
  const esMismoCliente =
    req.usuario.rol === 'cliente' && Number(req.usuario.id) === Number(req.params.id);

  if (!esAdmin && !esMismoCliente) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado: no tienes permiso para acceder a este registro'
    });
  }

  next();
};

module.exports = {
  JWT_SECRET,
  verificarToken,
  soloAdmin,
  adminOPropioCliente
};