const { body } = require('express-validator');
const handleValidationErrors = require('../validateResult');

const validateProductoImagen = [
  // 1. producto_id
  body('producto_id')
    .if((value, { req }) => !req.params.id)
    .notEmpty().withMessage('El ID del producto es obligatorio')
    .isInt({ min: 1 }).withMessage('El ID del producto debe ser un número entero positivo'),

  // 2. url o archivo de imagen
  body().custom((value, { req }) => {
    const isUpdate = Boolean(req.params.id);
    if (!isUpdate && !req.file && !req.body.url) {
      throw new Error('Debes subir una imagen o enviar la URL');
    }
    return true;
  }),

  // 3. texto_alternativo (opcional)
  body('texto_alternativo')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 }).withMessage('El texto alternativo no debe exceder los 255 caracteres')
    .escape(),

  // 4. orden (opcional)
  body('orden')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('El orden debe ser un número entero mayor o igual a 0'),

  // 5. es_principal (opcional)
  body('es_principal')
    .optional()
    .isBoolean().withMessage('El campo es_principal debe ser true o false'),

  handleValidationErrors
];

module.exports = { validateProductoImagen };