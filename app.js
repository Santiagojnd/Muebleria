const express = require('express');
const cors = require('cors');
const multer = require('multer');
const app = express();
const port = 3000;
const path = require('path');
const sequelize = require('./config/database');

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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
  res.send('Hello World!');
});

// Middleware global para capturar errores de Multer (archivo muy pesado o formato inválido)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'El archivo excede el tamaño máximo permitido de 5 MB'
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
    console.error('ERROR AL INICIAR EL SERVIDOR:');
    console.error(error.message);

    process.exit(1);
  }
};

iniciarServidor();