const express = require('express');
const router = express.Router();
const categoriaController = require('../controladores/categoriaController');
const uploadCategoria = require('../middlewares/uploadCategoria');

const { validateId } = require('../middlewares/validateId');
const { validateCategoria } = require('../middlewares/validators/categoriaValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');

// Consultas públicas (para el catálogo de clientes)
router.get('/', categoriaController.index);

router.get('/:id', validateId, categoriaController.show);

// Candado para crear, editar y eliminar (solo admin)
router.use(verificarToken, soloAdmin);

router.post('/', uploadCategoria.single('imagen'), validateCategoria, categoriaController.store);

router.put('/:id', validateId, uploadCategoria.single('imagen'), validateCategoria, categoriaController.update);

router.patch('/:id', validateId, categoriaController.partialUpdate);

router.delete('/:id', validateId, categoriaController.destroy);

module.exports = router;