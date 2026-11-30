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

// VERIFICAR TOKEN SIN HACER OBLIGATORIO EL INICIO DE SESIÓN
const verificarTokenOpcional = (req, res, next) => {

  const authHeader = req.headers['authorization'];

  // Si no existe autorización, continuar como invitado
  if (!authHeader) {
    req.usuario = null;
    return next();
  }

  // Validar formato Bearer
  const partes = authHeader.split(' ');

  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return res.status(401).json({
      success: false,
      message: 'Formato de token inválido'
    });
  }

  try {

    const decoded = jwt.verify(partes[1], JWT_SECRET);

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
  verificarTokenOpcional,
  soloAdmin,
  adminOPropioCliente
};