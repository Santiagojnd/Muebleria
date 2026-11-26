const express = require('express');
const router = express.Router();
const cotizacionController = require('../controladores/cotizacionController');

const { validateId } = require('../middlewares/validateId');
const { validateCotizacion } = require('../middlewares/validators/cotizacionValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');

router.use(verificarToken);

router.get('/', cotizacionController.index);

router.get('/:id', validateId, cotizacionController.show);

router.post('/', validateCotizacion, cotizacionController.store);

router.put('/:id', validateId, soloAdmin, validateCotizacion, cotizacionController.update);

router.patch('/:id', validateId, soloAdmin, cotizacionController.partialUpdate);

router.delete('/:id', validateId, soloAdmin, cotizacionController.destroy);

module.exports = router;