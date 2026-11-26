const express = require('express');
const router = express.Router();
const cotizacionDetalleController = require('../controladores/cotizacionDetalleController');

const { validateId } = require('../middlewares/validateId');
const { validateCotizacionDetalle } = require('../middlewares/validators/cotizacionDetalleValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');

router.use(verificarToken);

router.get('/', cotizacionDetalleController.index);

router.get('/:id', validateId, cotizacionDetalleController.show);

router.post('/', validateCotizacionDetalle, cotizacionDetalleController.store);

router.put('/:id', validateId, soloAdmin, validateCotizacionDetalle, cotizacionDetalleController.update);

router.patch('/:id', validateId, soloAdmin, cotizacionDetalleController.partialUpdate);

router.delete('/:id', validateId, soloAdmin, cotizacionDetalleController.destroy);

module.exports = router;