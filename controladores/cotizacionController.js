const { Op } = require('sequelize');
const { Cotizacion, CotizacionDetalle, Cliente, Producto } = require('../modelos');
const { subirACloudinary } = require('../config/cloudinary');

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
        let transaction;
        const archivos = req.files || [];

        try {
            const usuario = req.usuario || null;

            const esCliente = usuario?.rol === 'cliente';
            const esAdmin = usuario?.rol === 'admin';

            if (usuario && !esCliente && !esAdmin) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permisos para registrar cotizaciones',
                    data: null
                });
            }

            const clienteId = esCliente
                ? usuario.id
                : esAdmin
                    ? (req.body.cliente_id || null)
                    : null;

            let nombreContacto = req.body.nombre_contacto?.trim() || null;
            let telefonoContacto = req.body.telefono_contacto?.trim() || null;
            let correoContacto = req.body.correo_contacto?.trim() || null;

            if (clienteId) {
                const cliente = await Cliente.findByPk(clienteId);

                if (!cliente) {
                    return res.status(404).json({
                        success: false,
                        message: 'El cliente seleccionado no existe',
                        data: null
                    });
                }

                nombreContacto = cliente.nombre || nombreContacto;
                telefonoContacto = cliente.telefono || telefonoContacto;
                correoContacto = cliente.correo || correoContacto;
            }

            if (!nombreContacto || nombreContacto.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: 'Debes proporcionar un nombre válido',
                    data: null
                });
            }

            if (!telefonoContacto || !correoContacto) {
                return res.status(400).json({
                    success: false,
                    message: 'Debes proporcionar teléfono y correo electrónico',
                    data: null
                });
            }

            const detalles = req.body.detalles;

            if (!Array.isArray(detalles) || detalles.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'La cotización debe incluir al menos un mueble',
                    data: null
                });
            }

            // Relacionar cada archivo con su mueble
            const archivosPorDetalle = {};

            for (const archivo of archivos) {
                const coincidencia = archivo.fieldname.match(/^archivo_(\d+)$/);

                if (!coincidencia) {
                    return res.status(400).json({
                        success: false,
                        message: 'Nombre de campo de archivo no válido',
                        data: null
                    });
                }

                const indice = Number(coincidencia[1]);

                if (
                    indice >= detalles.length ||
                    archivosPorDetalle[indice]
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'La relación de los archivos con los muebles no es válida',
                        data: null
                    });
                }

                archivosPorDetalle[indice] = archivo;
            }

            const codigoGenerado = req.body.codigo?.trim()
                || `PED-${Date.now().toString().slice(-5)}`;

            const codigoDuplicado = await Cotizacion.findOne({
                where: { codigo: codigoGenerado }
            });

            if (codigoDuplicado) {
                return res.status(400).json({
                    success: false,
                    message: 'Ya existe una cotización con ese código',
                    data: null
                });
            }

            transaction = await Cotizacion.sequelize.transaction();

            const resultado = await Cotizacion.create({
                codigo: codigoGenerado,
                cliente_id: clienteId,
                nombre_contacto: nombreContacto,
                telefono_contacto: telefonoContacto,
                correo_contacto: correoContacto,
                observaciones: req.body.observaciones?.trim() || null,
                estado: 'pendiente',
                total_estimado: null,
                canal: 'web',
                fecha_entrega: null
            }, { transaction });

            const listaDetalles = await Promise.all(
                detalles.map(async (item, indice) => {
                    const archivo = archivosPorDetalle[indice];
                    const urlArchivo = archivo
                        ? await subirACloudinary(archivo.buffer, 'cotizaciones', archivo.mimetype)
                        : null;

                    return {
                        cotizacion_id: resultado.id,
                        producto_id: item.producto_id || null,
                        nombre_mueble: item.nombre_mueble?.trim() || null,
                        cantidad: Number(item.cantidad) || 1,
                        medidas: item.medidas?.trim() || null,
                        material_principal: item.material_principal || null,
                        especificaciones_material: item.especificaciones_material || null,
                        acabado: item.acabado || null,
                        herrajes: item.herrajes || null,
                        observaciones: item.observaciones || null,

                        archivo_isometrico: urlArchivo,

                        archivo_es_imagen: archivo
                            ? archivo.mimetype.startsWith('image/')
                            : false
                    };
                })
            );

            await CotizacionDetalle.bulkCreate(listaDetalles, {
                transaction
            });

            const cotizacionCompleta = await Cotizacion.findByPk(
                resultado.id,
                {
                    include: [
                        { model: Cliente, as: 'cliente' },
                        { model: CotizacionDetalle, as: 'detalles' }
                    ],
                    transaction
                }
            );

            await transaction.commit();

            return res.status(201).json({
                success: true,
                message: 'Cotización creada con éxito',
                data: cotizacionCompleta
            });

        } catch (error) {
            if (transaction && !transaction.finished) {
                await transaction.rollback();
            }

            console.error('Error al crear cotización:', error);

            return res.status(500).json({
                success: false,
                message: 'Error al crear cotización',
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

    // Actualiza parcialmente una cotización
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

            const camposPermitidos = {};
            const permitidos = [
                'nombre_contacto', 'telefono_contacto', 'correo_contacto',
                'observaciones', 'estado', 'total_estimado', 'canal',
                'fecha_entrega', 'whatsapp_preparado_en', 'whatsapp_enviado_en'
            ];

            permitidos.forEach((campo) => {
                if (req.body[campo] !== undefined) {
                    camposPermitidos[campo] = req.body[campo];
                }
            });

            await cotizacion.update(camposPermitidos);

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