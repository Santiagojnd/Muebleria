
const { body } = require('express-validator');
const handleValidationErrors = require('../validateResult');

const validateCotizacionDetalle = [

  // 1. cotizacion_id
  body('cotizacion_id')
    .if((value, { req }) => !req.params.id)
    .notEmpty().withMessage('El ID de la cotización es obligatorio')
    .isInt({ min: 1 }).withMessage('El ID de la cotización debe ser un número entero positivo'),

  // 2. producto_id (opcional)
  body('producto_id')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 }).withMessage('El ID del producto debe ser un número entero positivo'),

  // 3. nombre_mueble
  body('nombre_mueble')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('El nombre del mueble debe tener entre 2 y 255 caracteres')
    .escape(),

  // 4. cantidad
  body('cantidad')
    .optional({ checkFalsy: true })
    .isInt({ min: 1, max: 10000 })
    .withMessage('La cantidad debe ser un número entero entre 1 y 10000'),

  // 5. medidas
  body('medidas')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Las medidas no deben exceder los 255 caracteres')
    .escape(),

  // 6. material_principal
  body('material_principal')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('El material no debe exceder los 100 caracteres')
    .escape(),

  // 7. especificaciones_material
  body('especificaciones_material')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Las especificaciones no deben exceder los 10000 caracteres')
    .escape(),

  // 8. acabado
  body('acabado')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage('El acabado no debe exceder los 150 caracteres')
    .escape(),

  // 9. herrajes
  body('herrajes')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Los herrajes no deben exceder los 255 caracteres')
    .escape(),

  // 10. observaciones
  body('observaciones')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Las observaciones no deben exceder los 10000 caracteres')
    .escape(),

  handleValidationErrors
];

module.exports = { validateCotizacionDetalle };
