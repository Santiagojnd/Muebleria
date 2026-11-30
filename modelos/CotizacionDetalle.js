
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CotizacionDetalle = sequelize.define('CotizacionDetalle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cotizacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  producto_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  nombre_mueble: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  medidas: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  material_principal: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  especificaciones_material: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  acabado: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  herrajes: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  archivo_isometrico: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  archivo_es_imagen: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'cotizacion_detalles',
  timestamps: false
});

module.exports = CotizacionDetalle;
