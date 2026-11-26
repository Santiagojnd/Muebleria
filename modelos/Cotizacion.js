const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cotizacion = sequelize.define('Cotizacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  nombre_contacto: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  telefono_contacto: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  correo_contacto: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'enviada', 'aprobada', 'en_fabricacion', 'entregada', 'rechazada', 'cancelada'),
    allowNull: false,
    defaultValue: 'pendiente'
  },
  total_estimado: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  canal: {
    type: DataTypes.ENUM('web', 'whatsapp', 'telefono', 'correo', 'presencial'),
    allowNull: false,
    defaultValue: 'web'
  },
  fecha_entrega: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  whatsapp_preparado_en: {
    type: DataTypes.DATE,
    allowNull: true
  },
  whatsapp_enviado_en: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'cotizaciones',
  timestamps: true,
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en'
});

module.exports = Cotizacion;