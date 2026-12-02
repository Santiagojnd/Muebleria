const express = require('express');
const router = express.Router();
const administradorController = require('../controladores/administradorController');

const { validateId } = require('../middlewares/validateId');
const { validateAdministrador } = require('../middlewares/validators/administradorValidator');
const { verificarToken, soloAdmin } = require('../middlewares/verificarToken');
const { validateLogin } = require('../middlewares/authValidator');

// Ruta pública para iniciar sesión
router.post('/login', validateLogin, administradorController.login);

// Candado para el resto de rutas
router.use(verificarToken, soloAdmin);

router.get('/', administradorController.index);

router.get('/:id', validateId, administradorController.show);

router.post('/', validateAdministrador, administradorController.store);

router.put('/:id', validateId, validateAdministrador, administradorController.update);

router.patch('/:id', validateId, administradorController.partialUpdate);

router.delete('/:id', validateId, administradorController.destroy);

module.exports = router;