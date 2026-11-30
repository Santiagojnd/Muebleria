const { Op } = require('sequelize');
const { Cotizacion, CotizacionDetalle, Cliente, Producto } = require('../modelos');

const ESTADOS_VALIDOS = ['pendiente', 'enviada', 'aprobada', 'en_fabricacion', 'entregada', 'rechazada', 'cancelada'];

const cotizacionController = {

    index: async (req, res) => {
        try {
            const filtro = {};
            if (req.usuario.rol === 'cliente') {
                filtro.cliente_id = req.usuario.id;
            } else if (req.query.estado) {
                filtro.estado = req.query.estado;
            }

            const registros = await Cotizacion.findAll({
                where: filtro,
                include: [
                    { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'telefono', 'correo'] },
                    {
                        model: CotizacionDetalle,
                        as: 'detalles',
                        include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre', 'sku'] }]
                    }
                ],
                order: [['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de cotizaciones obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener cotizaciones: ' + error.message,
                data: null
            });
        }
    },

    show: async (req, res) => {
        try {
            const resultado = await Cotizacion.findByPk(req.params.id, {
                include: [
                    { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'telefono', 'correo'] },
                    {
                        model: CotizacionDetalle,
                        as: 'detalles',
                        include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre', 'sku'] }]
                    }
                ]
            });

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Pedido no encontrado',
                    data: null
                });
            }

            if (req.usuario.rol === 'cliente' && resultado.cliente_id !== req.usuario.id) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para ver esta cotización',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Cotización obtenida correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener la cotización: ' + error.message,
                data: null
            });
        }
    },

    store: async (req, res) => {
        try {
            const esCliente = req.usuario.rol === 'cliente';
            const clienteId = esCliente ? req.usuario.id : (req.body.cliente_id || null);

            let nombreContacto = req.body.nombre_contacto ? req.body.nombre_contacto.trim() : null;
            let telefonoContacto = req.body.telefono_contacto ? req.body.telefono_contacto.trim() : null;
            let correoContacto = req.body.correo_contacto ? req.body.correo_contacto.trim() : null;

            if (clienteId) {
                const cliente = await Cliente.findByPk(clienteId);
                if (!cliente) {
                    return res.status(404).json({
                        success: false,
                        message: 'El cliente seleccionado no existe',
                        data: null
                    });
                }
                nombreContacto = nombreContacto || cliente.nombre;
                telefonoContacto = telefonoContacto || cliente.telefono;
                correoContacto = correoContacto || cliente.correo;
            }

            if (!clienteId && !nombreContacto) {
                return res.status(400).json({
                    success: false,
                    message: 'Debes seleccionar un cliente registrado o ingresar el nombre de contacto',
                    data: null
                });
            }

            if (!Array.isArray(req.body.detalles) || req.body.detalles.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'El pedido debe incluir al menos un mueble a fabricar',
                    data: null
                });
            }

            const codigoGenerado = req.body.codigo ? req.body.codigo.trim() : `PED-${Date.now().toString().slice(-5)}`;
            const codigoDuplicado = await Cotizacion.findOne({ where: { codigo: codigoGenerado } });
            if (codigoDuplicado) {
                return res.status(400).json({
                    success: false,
                    message: `Ya existe un pedido registrado con el código "${codigoGenerado}"`,
                    data: null
                });
            }

            const resultado = await Cotizacion.create({
                codigo: codigoGenerado,
                cliente_id: clienteId,
                nombre_contacto: nombreContacto,
                telefono_contacto: telefonoContacto,
                correo_contacto: correoContacto,
                observaciones: req.body.observaciones ? req.body.observaciones.trim() : null,
                estado: esCliente ? 'pendiente' : (req.body.estado || 'pendiente'),
                total_estimado: req.body.total_estimado !== '' && req.body.total_estimado !== undefined
                    ? req.body.total_estimado
                    : null,
                canal: esCliente ? 'web' : (req.body.canal || 'web'),
                fecha_entrega: req.body.fecha_entrega || null
            });

            const listaDetalles = req.body.detalles.map(item => ({
    cotizacion_id: resultado.id,
    producto_id: item.producto_id || null,
    nombre_mueble: item.nombre_mueble ? item.nombre_mueble.trim() : null,
    cantidad: Number(item.cantidad) || 1,
    medidas: item.medidas ? item.medidas.trim() : null,

    material_principal: item.material_principal || null,
    especificaciones_material: item.especificaciones_material || null,
    acabado: item.acabado || null,
    herrajes: item.herrajes || null,
    observaciones: item.observaciones || null

}));
            await CotizacionDetalle.bulkCreate(listaDetalles);

            const cotizacionCompleta = await Cotizacion.findByPk(resultado.id, {
                include: [
                    { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'telefono', 'correo'] },
                    { model: CotizacionDetalle, as: 'detalles' }
                ]
            });

            return res.status(201).json({
                success: true,
                message: 'Cotización creada con éxito',
                data: cotizacionCompleta
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear cotización: ' + error.message,
                data: null
            });
        }
    },

    update: async (req, res) => {
        try {
            const cotizacion = await Cotizacion.findByPk(req.params.id);

            if (!cotizacion) {
                return res.status(404).json({
                    success: false,
                    message: 'Pedido no encontrado',
                    data: null
                });
            }

            if (req.body.codigo) {
                const codigoLimpio = req.body.codigo.trim();
                const codigoDuplicado = await Cotizacion.findOne({
                    where: { codigo: codigoLimpio, id: { [Op.ne]: cotizacion.id } }
                });
                if (codigoDuplicado) {
                    return res.status(400).json({
                        success: false,
                        message: `Ya existe otro pedido con el código "${codigoLimpio}"`,
                        data: null
                    });
                }
            }

            if (req.body.cliente_id) {
                const clienteExiste = await Cliente.findByPk(req.body.cliente_id);
                if (!clienteExiste) {
                    return res.status(404).json({
                        success: false,
                        message: 'El cliente seleccionado no existe',
                        data: null
                    });
                }
            }

            if (Array.isArray(req.body.detalles) && req.body.detalles.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'El pedido debe conservar al menos un mueble',
                    data: null
                });
            }

            await cotizacion.update({
                codigo: req.body.codigo ? req.body.codigo.trim() : cotizacion.codigo,
                cliente_id: req.body.cliente_id !== undefined ? req.body.cliente_id : cotizacion.cliente_id,
                nombre_contacto: req.body.nombre_contacto !== undefined ? (req.body.nombre_contacto || null) : cotizacion.nombre_contacto,
                telefono_contacto: req.body.telefono_contacto !== undefined ? (req.body.telefono_contacto || null) : cotizacion.telefono_contacto,
                correo_contacto: req.body.correo_contacto !== undefined ? (req.body.correo_contacto || null) : cotizacion.correo_contacto,
                observaciones: req.body.observaciones !== undefined ? (req.body.observaciones || null) : cotizacion.observaciones,
                estado: req.body.estado || cotizacion.estado,
                total_estimado: req.body.total_estimado !== undefined ? req.body.total_estimado : cotizacion.total_estimado,
                canal: req.body.canal || cotizacion.canal,
                fecha_entrega: req.body.fecha_entrega !== undefined ? req.body.fecha_entrega : cotizacion.fecha_entrega
            });

            if (Array.isArray(req.body.detalles)) {
                await CotizacionDetalle.destroy({ where: { cotizacion_id: cotizacion.id } });
                const nuevosDetalles = req.body.detalles.map(item => ({
                    cotizacion_id: cotizacion.id,
                    producto_id: item.producto_id || null,
                    nombre_mueble: item.nombre_mueble ? item.nombre_mueble.trim() : null,
                    cantidad: Number(item.cantidad) || 1,
                    medidas: item.medidas ? item.medidas.trim() : null
                }));
                await CotizacionDetalle.bulkCreate(nuevosDetalles);
            }

            const cotizacionActualizada = await Cotizacion.findByPk(cotizacion.id, {
                include: [
                    { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'telefono', 'correo'] },
                    { model: CotizacionDetalle, as: 'detalles' }
                ]
            });

            return res.json({
                success: true,
                message: 'Cotización actualizada con éxito',
                data: cotizacionActualizada
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar cotización: ' + error.message,
                data: null
            });
        }
    },

    partialUpdate: async (req, res) => {
        try {
            const cotizacion = await Cotizacion.findByPk(req.params.id);

            if (!cotizacion) {
                return res.status(404).json({
                    success: false,
                    message: 'Pedido no encontrado',
                    data: null
                });
            }

            if (req.body.estado && !ESTADOS_VALIDOS.includes(req.body.estado)) {
                return res.status(400).json({
                    success: false,
                    message: 'Estado de pedido no válido',
                    data: null
                });
            }

            await cotizacion.update(req.body);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: cotizacion
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina una cotización (bloqueado si ya está en fabricación o entregada)
    destroy: async (req, res) => {
        try {
            const cotizacion = await Cotizacion.findByPk(req.params.id);

            if (!cotizacion) {
                return res.status(404).json({
                    success: false,
                    message: 'Pedido no encontrado',
                    data: null
                });
            }

            if (['en_fabricacion', 'entregada'].includes(cotizacion.estado)) {
                return res.status(400).json({
                    success: false,
                    message: `No se puede eliminar el pedido "${cotizacion.codigo}" porque se encuentra "${cotizacion.estado}".`,
                    data: null
                });
            }

            await cotizacion.destroy();

            return res.json({
                success: true,
                message: 'Cotización eliminada con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar cotización: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = cotizacionController;