const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Producto = sequelize.define('Producto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  categoria_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  precio_estimado: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  existencias: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  medidas: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  materiales: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  acabados: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  herrajes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  plano_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'productos',
  timestamps: true,
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en'
});

module.exports = Producto;