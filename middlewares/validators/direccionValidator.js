const { body } = require('express-validator');
const handleValidationErrors = require('../validateResult');

const validateDireccion = [
  // 1. cliente_id
  body('cliente_id')
    .optional()
    .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número entero positivo'),

  // 2. destinatario
  body('destinatario')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 }).withMessage('El destinatario no debe exceder los 255 caracteres')
    .escape(),

  // 3. calle_numero
  body('calle_numero')
    .trim()
    .notEmpty().withMessage('La calle y número son obligatorios')
    .isLength({ max: 255 }).withMessage('La calle y número no deben exceder los 255 caracteres')
    .escape(),

  // 4. colonia, ciudad, estado, codigo_postal
  body('colonia').optional({ checkFalsy: true }).trim().escape(),
  body('ciudad').optional({ checkFalsy: true }).trim().escape(),
  body('estado').optional({ checkFalsy: true }).trim().escape(),
  body('codigo_postal')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 4, max: 20 }).withMessage('El código postal debe tener entre 4 y 20 caracteres')
    .escape(),

  // 5. principal
  body('principal')
    .optional()
    .isBoolean().withMessage('El campo principal debe ser true o false'),

  handleValidationErrors
];

module.exports = { validateDireccion };