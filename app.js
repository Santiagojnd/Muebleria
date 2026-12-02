require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const sequelize = require('./config/database');

const app = express();
app.set('trust proxy', 1); 
const port = process.env.PORT || 3000;

// 1. Cabeceras de seguridad HTTP (permite cargar imágenes/archivos de /uploads desde el frontend)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// 2. CORS restringido a los orígenes configurados en .env
const origenesPermitidos = (process.env.FRONTEND_URLS || 'http://localhost:4200,http://localhost:4201')
  .split(',')
  .map(url => url.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Permitir peticiones sin origen (ej. Postman, apps móviles o servidor mismo) o desde orígenes autorizados
    if (!origin || origenesPermitidos.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Bloqueado por política CORS: origen no autorizado'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Protección contra fuerza bruta en rutas de inicio de sesión
const limiterLogin = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Máximo 10 intentos por IP cada 15 minutos
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos.'
  }
});

app.use('/auth/login-admin', limiterLogin);
app.use('/auth/login-cliente', limiterLogin);
app.use('/administrador/login', limiterLogin);
app.use('/cliente/login', limiterLogin);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/auth', require('./rutas/authRutas'));
app.use('/administrador', require('./rutas/rutasAdministradores'));
app.use('/categoria', require('./rutas/rutasCategorias'));
app.use('/producto', require('./rutas/rutasProductos'));
app.use('/producto-imagen', require('./rutas/rutasProductoImagenes'));
app.use('/cliente', require('./rutas/rutasClientes'));
app.use('/direccion', require('./rutas/rutasDirecciones'));
app.use('/cotizacion', require('./rutas/rutasCotizaciones'));
app.use('/cotizacion-detalle', require('./rutas/rutasCotizacionDetalles'));

app.get('/', (req, res) => {
  res.json({ success: true, message: 'API Escenzza Muebles operando correctamente' });
});

// Middleware global para capturar errores de Multer y CORS
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'El archivo excede el tamaño máximo permitido'
        : 'Error al subir archivo: ' + err.message
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Error en la petición'
    });
  }
  next();
});

const iniciarServidor = async () => {
  try {
    await sequelize.authenticate();
    console.log('CONEXION MYSQL: EXITOSA');

    app.listen(port, () => {
      console.log(`SERVIDOR EXPRESS: http://localhost:${port}`);
    });
  } catch (error) {
    console.error('ERROR AL INICIAR EL SERVIDOR:', error.message);
    process.exit(1);
  }
};

iniciarServidor();