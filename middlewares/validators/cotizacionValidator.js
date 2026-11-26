const { body } = require('express-validator');
const handleValidationErrors = require('../validateResult');

const validateCotizacion = [
  body('codigo')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 50 }).withMessage('El código no debe exceder los 50 caracteres'),

  body('cliente_id')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número entero positivo'),

  body('nombre_contacto')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 255 }).withMessage('El nombre de contacto debe tener entre 2 y 255 caracteres'),

  body('telefono_contacto')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('El teléfono de contacto debe tener entre 7 y 20 dígitos válidos'),

  body('correo_contacto')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isEmail().withMessage('El correo de contacto no es válido'),

  body('estado')
    .optional()
    .trim()
    .isIn(['pendiente', 'enviada', 'aprobada', 'en_fabricacion', 'entregada', 'rechazada', 'cancelada'])
    .withMessage('Estado no válido'),

  body('canal')
    .optional()
    .trim()
    .isIn(['web', 'whatsapp', 'telefono', 'correo', 'presencial'])
    .withMessage('Canal no válido'),

  body('total_estimado')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('El total estimado debe ser un número mayor o igual a 0'),

  body('fecha_entrega')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('La fecha de entrega debe tener un formato válido (YYYY-MM-DD)'),

  body('detalles')
    .optional()
    .isArray({ min: 1 }).withMessage('Debes incluir al menos un mueble en el pedido'),

  body('detalles.*.nombre_mueble')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 255 }).withMessage('Cada mueble debe tener un nombre válido (mínimo 2 caracteres)'),

  body('detalles.*.cantidad')
    .optional()
    .isInt({ min: 1 }).withMessage('La cantidad de cada mueble debe ser mayor o igual a 1'),

  handleValidationErrors
];

module.exports = { validateCotizacion };