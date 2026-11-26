const { body } = require('express-validator');
const { Op } = require('sequelize');
const { Cliente } = require('../../modelos');
const handleValidationErrors = require('../validateResult');

const validateCliente = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre del cliente es obligatorio')
    .isLength({ min: 2, max: 255 }).withMessage('El nombre debe tener entre 2 y 255 caracteres'),

  body('telefono')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('El teléfono debe contener entre 7 y 20 dígitos válidos'),

  body('correo')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage('Debe ser un correo electrónico válido')
    .normalizeEmail()
    .custom(async (correo, { req }) => {
      const clienteId = req.params.id;
      const whereClause = clienteId
        ? { correo, id: { [Op.ne]: clienteId } }
        : { correo };

      const clienteExiste = await Cliente.findOne({ where: whereClause });
      if (clienteExiste) {
        throw new Error('El correo electrónico ya se encuentra registrado en otro cliente');
      }
      return true;
    }),

  body('codigo_postal')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^\d{5}$/).withMessage('El código postal debe tener exactamente 5 dígitos'),

  body('password')
    .optional({ checkFalsy: true })
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),

  body('activo')
    .optional()
    .isBoolean().withMessage('El campo activo debe ser true o false'),

  handleValidationErrors
];

module.exports = { validateCliente };