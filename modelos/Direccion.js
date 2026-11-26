const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Direccion = sequelize.define('Direccion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  destinatario: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  calle_numero: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  colonia: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  ciudad: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  codigo_postal: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  referencias: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  principal: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'direcciones',
  timestamps: false
});

module.exports = Direccion;