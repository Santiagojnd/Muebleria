const { body } = require('express-validator');
const { Op } = require('sequelize');
const { Categoria } = require('../../modelos');
const handleValidationErrors = require('../validateResult');

const validateCategoria = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre del catálogo es obligatorio')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .custom(async (nombre, { req }) => {
      const categoriaId = req.params.id;
      const whereClause = categoriaId
        ? { nombre, id: { [Op.ne]: categoriaId } }
        : { nombre };

      const categoriaExiste = await Categoria.findOne({ where: whereClause });
      if (categoriaExiste) {
        throw new Error('Ya existe un catálogo registrado con ese nombre');
      }
      return true;
    }),

  body('descripcion')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('La descripción no debe exceder los 1000 caracteres'),

  body('estado')
    .optional()
    .trim()
    .isIn(['activo', 'inactivo', 'agotado'])
    .withMessage('Estado no válido. Permitidos: activo, inactivo o agotado'),

  handleValidationErrors
];

module.exports = { validateCategoria };