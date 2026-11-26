const { body } = require('express-validator');
const handleValidationErrors = require('../validateResult');

const validateCotizacionDetalle = [
  // 1. cotizacion_id
  body('cotizacion_id')
    .if((value, { req }) => !req.params.id)
    .notEmpty().withMessage('El ID de la cotización es obligatorio')
    .isInt({ min: 1 }).withMessage('El ID de la cotización debe ser un número entero positivo'),

  // 2. producto_id (opcional, puede ser mueble sobre diseño sin producto_id)
  body('producto_id')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 }).withMessage('El ID del producto debe ser un número entero positivo'),

  // 3. nombre_mueble
  body('nombre_mueble')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 255 }).withMessage('El nombre del mueble debe tener entre 2 y 255 caracteres')
    .escape(),

  // 4. cantidad
  body('cantidad')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero mayor o igual a 1'),

  // 5. medidas (opcional)
  body('medidas')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 }).withMessage('Las medidas no deben exceder los 255 caracteres')
    .escape(),

  handleValidationErrors
];

module.exports = { validateCotizacionDetalle };