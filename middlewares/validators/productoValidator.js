const { body } = require('express-validator');
const { Op } = require('sequelize');
const { Producto } = require('../../modelos');
const handleValidationErrors = require('../validateResult');

const validateProducto = [
  body('categoria_id')
    .notEmpty().withMessage('El ID del catálogo es obligatorio')
    .isInt({ min: 1 }).withMessage('El ID del catálogo debe ser un número entero positivo'),

  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre del mueble es obligatorio')
    .isLength({ min: 2, max: 255 }).withMessage('El nombre debe tener entre 2 y 255 caracteres'),

  body('sku')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 }).withMessage('El SKU no debe superar los 100 caracteres')
    .custom(async (sku, { req }) => {
      const productoId = req.params.id;
      const whereClause = productoId
        ? { sku, id: { [Op.ne]: productoId } }
        : { sku };

      const skuExiste = await Producto.findOne({ where: whereClause });
      if (skuExiste) {
        throw new Error('El SKU ya se encuentra registrado en otro producto');
      }
      return true;
    }),

  body('precio_estimado')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('El precio estimado debe ser un número mayor o igual a 0'),

  body('existencias')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('Las existencias deben ser un número entero mayor o igual a 0'),

  body('medidas')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 }).withMessage('Las medidas no deben superar los 255 caracteres'),

  body('materiales')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Los materiales no deben superar los 1000 caracteres'),

  body('acabados')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Los acabados no deben superar los 1000 caracteres'),

  body('herrajes')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Los herrajes no deben superar los 1000 caracteres'),

  body('descripcion')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 2000 }).withMessage('La descripción no debe superar los 2000 caracteres'),

  body('activo')
    .optional()
    .isBoolean().withMessage('El campo activo debe ser true o false'),

  handleValidationErrors
];

module.exports = { validateProducto };