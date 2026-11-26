const express = require('express');
const router = express.Router();
const productoController = require('../controladores/productoController');
const uploadProducto = require('../middlewares/uploadProducto');

const { validateId } = require('../middlewares/validateId');
const { validateProducto } = require('../middlewares/validators/productoValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');

const uploadArchivos = uploadProducto.fields([
  { name: 'imagenes', maxCount: 6 },
  { name: 'plano', maxCount: 1 }
]);

// Consultas públicas (para el catálogo de clientes)
router.get('/', productoController.index);

router.get('/:id', validateId, productoController.show);

// Candado para crear, editar y eliminar (solo admin)
router.use(verificarToken, soloAdmin);

router.post('/', uploadArchivos, validateProducto, productoController.store);

router.put('/:id', validateId, uploadArchivos, validateProducto, productoController.update);

router.patch('/:id', validateId, productoController.partialUpdate);

router.delete('/:id', validateId, productoController.destroy);

module.exports = router;