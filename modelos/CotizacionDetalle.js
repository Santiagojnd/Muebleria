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
  }
}, {
  tableName: 'cotizacion_detalles',
  timestamps: false
});

module.exports = CotizacionDetalle;