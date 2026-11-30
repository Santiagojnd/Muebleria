const express = require('express');
const router = express.Router();

const cotizacionController = require('../controladores/cotizacionController');

const { validateId } = require('../middlewares/validateId');

const {
  validateCotizacion
} = require('../middlewares/validators/cotizacionValidator');

const {
  verificarToken,
  verificarTokenOpcional,
  soloAdmin
} = require('../middlewares/verificarToken');

// CONSULTAR TODAS LAS COTIZACIONES: requiere sesión
router.get(
  '/',
  verificarToken,
  cotizacionController.index
);

// CONSULTAR UNA COTIZACIÓN: requiere sesión
router.get(
  '/:id',
  verificarToken,
  validateId,
  cotizacionController.show
);

// REGISTRAR COTIZACIÓN: permite invitados y clientes autenticados
router.post(
  '/',
  verificarTokenOpcional,
  validateCotizacion,
  cotizacionController.store
);

// ACTUALIZAR COTIZACIÓN: solo administrador
router.put(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  validateCotizacion,
  cotizacionController.update
);

// ACTUALIZAR PARCIALMENTE: solo administrador
router.patch(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  cotizacionController.partialUpdate
);

// ELIMINAR COTIZACIÓN: solo administrador
router.delete(
  '/:id',
  verificarToken,
  validateId,
  soloAdmin,
  cotizacionController.destroy
);

module.exports = router;