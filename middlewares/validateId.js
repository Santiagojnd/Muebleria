const { param } = require('express-validator');
const handleValidationErrors = require('./validateResult');

const validateId = [
  param('id')
    .exists().withMessage('El ID es obligatorio')
    .isInt({ min: 1 }).withMessage('El ID debe ser un número entero positivo'),
  handleValidationErrors
];

module.exports = { validateId };