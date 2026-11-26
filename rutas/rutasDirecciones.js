const express = require('express');
const router = express.Router();
const direccionController = require('../controladores/direccionController');

const { validateId } = require('../middlewares/validateId');
const { validateDireccion } = require('../middlewares/validators/direccionValidator');
const { verificarToken } = require('../middlewares/verificarToken');

router.use(verificarToken);

router.get('/', direccionController.index);

router.get('/:id', validateId, direccionController.show);

router.post('/', validateDireccion, direccionController.store);

router.put('/:id', validateId, validateDireccion, direccionController.update);

router.patch('/:id', validateId, direccionController.partialUpdate);

router.delete('/:id', validateId, direccionController.destroy);

module.exports = router;