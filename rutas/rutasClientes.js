const express = require('express');
const router = express.Router();
const clienteController = require('../controladores/clienteController');

const { validateId } = require('../middlewares/validateId');
const { validateCliente } = require('../middlewares/validators/clienteValidator');
const { verificarToken, soloAdmin, adminOPropioCliente } = require('../middlewares/verificarToken');
const { validateLogin } = require('../middlewares/authValidator');

// Rutas públicas para login y registro del portal de clientes
router.post('/login', validateLogin, clienteController.login);
router.post('/registro', validateCliente, clienteController.registro);

// Candado para el resto de operaciones
router.use(verificarToken);

router.get('/', soloAdmin, clienteController.index);

router.get('/:id', validateId, adminOPropioCliente, clienteController.show);

router.post('/', soloAdmin, validateCliente, clienteController.store);

router.put('/:id', validateId, adminOPropioCliente, validateCliente, clienteController.update);

router.patch('/:id', validateId, adminOPropioCliente, clienteController.partialUpdate);

router.delete('/:id', validateId, soloAdmin, clienteController.destroy);

module.exports = router;