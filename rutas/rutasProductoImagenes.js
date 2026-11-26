const express = require('express');
const router = express.Router();
const productoImagenController = require('../controladores/productoImagenController');
const uploadProducto = require('../middlewares/uploadProducto');

const { validateId } = require('../middlewares/validateId');
const { validateProductoImagen } = require('../middlewares/validators/productoImagenValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');

// Consultas públicas para el catálogo
router.get('/', productoImagenController.index);

router.get('/:id', validateId, productoImagenController.show);

// Candado para agregar, editar y eliminar (solo admin)
router.use(verificarToken, soloAdmin);

router.post('/', uploadProducto.single('imagen'), validateProductoImagen, productoImagenController.store);

router.put('/:id', validateId, uploadProducto.single('imagen'), validateProductoImagen, productoImagenController.update);

router.patch('/:id', validateId, productoImagenController.partialUpdate);

router.delete('/:id', validateId, productoImagenController.destroy);

module.exports = router;