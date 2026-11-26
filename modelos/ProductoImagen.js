const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductoImagen = sequelize.define('ProductoImagen', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  producto_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  texto_alternativo: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  orden: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  es_principal: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'producto_imagenes',
  timestamps: false
});

module.exports = ProductoImagen;