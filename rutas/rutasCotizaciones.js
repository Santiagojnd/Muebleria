
const express = require('express');
const router = express.Router();

const cotizacionController = require('../controladores/cotizacionController');

const { validateId } = require('../middlewares/validateId');

const {
  validateCotizacion
} = require('../middlewares/validators/cotizacionValidator');

const parsearCotizacion = require('../middlewares/parsearCotizacion');
const uploadCotizacion = require('../middlewares/uploadCotizacion');

const {
  verificarToken,
  verificarTokenOpcional,
  soloAdmin
} = require('../middlewares/verificarToken');

// CONSULTAR TODAS LAS COTIZACIONES
router.get(
  '/',
  verificarToken,
  cotizacionController.index
);

// CONSULTAR UNA COTIZACIÓN
router.get(
  '/:id',
  verificarToken,
  validateId,
  cotizacionController.show
);

// REGISTRAR COTIZACIÓN CON ARCHIVOS
router.post(
  '/',
  verificarTokenOpcional,
  uploadCotizacion.any(),
  parsearCotizacion,
  validateCotizacion,
  cotizacionController.store
);

// ACTUALIZAR COTIZACIÓN
router.put(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  validateCotizacion,
  cotizacionController.update
);

// ACTUALIZAR PARCIALMENTE
router.patch(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  cotizacionController.partialUpdate
);

// ELIMINAR COTIZACIÓN
router.delete(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  cotizacionController.destroy
);

module.exports = router;
