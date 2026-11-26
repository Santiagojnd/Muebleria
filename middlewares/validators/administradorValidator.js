const { body } = require('express-validator');
const { Op } = require('sequelize');
const { Administrador } = require('../../modelos');
const handleValidationErrors = require('../validateResult');

const validateAdministrador = [
  // 1. nombre
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 150 }).withMessage('El nombre debe tener entre 3 y 150 caracteres')
    .escape(),

  // 2. correo (único)
  body('correo')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Debe ser un correo electrónico válido')
    .normalizeEmail()
    .custom(async (correo, { req }) => {
      const adminId = req.params.id;

      const whereClause = adminId
        ? { correo, id: { [Op.ne]: adminId } }
        : { correo };

      const adminExiste = await Administrador.findOne({ where: whereClause });

      if (adminExiste) {
        throw new Error('El correo electrónico ya se encuentra registrado');
      }
      return true;
    }),

  // 3. password
  body().custom((value, { req }) => {
    const isUpdate = Boolean(req.params.id);
    const password = req.body.password || req.body.contrasena;

    if (!isUpdate && !password) {
      throw new Error('La contraseña es obligatoria');
    }
    if (password && password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }
    return true;
  }),

  // 4. activo
  body('activo')
    .optional()
    .isBoolean().withMessage('El estado activo debe ser true o false'),

  handleValidationErrors
];

module.exports = { validateAdministrador };