const { body } = require('express-validator');
const handleValidationErrors = require('./validateResult');

const validateLogin = [
  body('correo')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio')
    .isEmail().withMessage('Ingresa un correo electrónico válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria'),
  handleValidationErrors
];

const validateRegistroCliente = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 255 }).withMessage('El nombre debe tener entre 3 y 255 caracteres'),
  body('telefono')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 7, max: 50 }).withMessage('El teléfono debe tener entre 7 y 50 caracteres'),
  body('correo')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio')
    .isEmail().withMessage('Ingresa un correo electrónico válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  handleValidationErrors
];

module.exports = {
  validateLogin,
  validateRegistroCliente
};