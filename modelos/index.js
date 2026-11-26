const sequelize = require('../config/database');
const Administrador = require('./Administrador');
const Categoria = require('./Categoria');
const Cliente = require('./Cliente');
const Direccion = require('./Direccion');
const Producto = require('./Producto');
const ProductoImagen = require('./ProductoImagen');
const Cotizacion = require('./Cotizacion');
const CotizacionDetalle = require('./CotizacionDetalle');

// Categorías <-> Productos
Categoria.hasMany(Producto, { foreignKey: 'categoria_id', as: 'productos' });
Producto.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

// Productos <-> Imágenes
Producto.hasMany(ProductoImagen, { foreignKey: 'producto_id', as: 'imagenes', onDelete: 'CASCADE' });
ProductoImagen.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

// Clientes <-> Direcciones
Cliente.hasMany(Direccion, { foreignKey: 'cliente_id', as: 'direcciones', onDelete: 'CASCADE' });
Direccion.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

// Clientes <-> Cotizaciones
Cliente.hasMany(Cotizacion, { foreignKey: 'cliente_id', as: 'cotizaciones' });
Cotizacion.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

// Cotizaciones <-> Detalles
Cotizacion.hasMany(CotizacionDetalle, { foreignKey: 'cotizacion_id', as: 'detalles', onDelete: 'CASCADE' });
CotizacionDetalle.belongsTo(Cotizacion, { foreignKey: 'cotizacion_id', as: 'cotizacion' });

// Productos <-> Detalles de Cotización
Producto.hasMany(CotizacionDetalle, { foreignKey: 'producto_id', as: 'detallesCotizacion' });
CotizacionDetalle.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

module.exports = {
  sequelize,
  Administrador,
  Categoria,
  Cliente,
  Direccion,
  Producto,
  ProductoImagen,
  Cotizacion,
  CotizacionDetalle
};