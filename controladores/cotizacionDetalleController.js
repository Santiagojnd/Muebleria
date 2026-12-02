const { CotizacionDetalle, Cotizacion, Producto } = require('../modelos');

const cotizacionDetalleController = {

    // Lista los detalles de cotización
    index: async (req, res) => {
        try {
            const filtro = {};

            if (req.query.cotizacion_id) {
                filtro.cotizacion_id = req.query.cotizacion_id;
            }

            const esAdmin = req.usuario.rol === 'admin';

            const includeCotizacion = {
                model: Cotizacion,
                as: 'cotizacion',
                attributes: ['id', 'codigo', 'estado'],
                ...(esAdmin ? {} : {
                    where: {
                        cliente_id: Number(req.usuario.id)
                    },
                    required: true
                })
            };

            const registros = await CotizacionDetalle.findAll({
                where: filtro,
                include: [
                    includeCotizacion,
                    {
                        model: Producto,
                        as: 'producto',
                        attributes: ['id', 'nombre', 'sku', 'precio_estimado']
                    }
                ],
                order: [['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de detalles de cotización obtenida correctamente',
                data: registros
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener detalles: ' + error.message,
                data: null
            });
        }
    },

    // Busca un detalle por ID
    show: async (req, res) => {
        try {
            const esAdmin = req.usuario.rol === 'admin';

            const resultado = await CotizacionDetalle.findByPk(req.params.id, {
                include: [
                    {
                        model: Cotizacion,
                        as: 'cotizacion',
                        ...(esAdmin ? {} : {
                            where: {
                                cliente_id: Number(req.usuario.id)
                            },
                            required: true
                        })
                    },
                    {
                        model: Producto,
                        as: 'producto'
                    }
                ]
            });

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Detalle obtenido correctamente',
                data: resultado
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener el detalle: ' + error.message,
                data: null
            });
        }
    },

    // Agrega un detalle a una cotización
    store: async (req, res) => {
        try {
            const cotizacion = await Cotizacion.findByPk(req.body.cotizacion_id);

            if (!cotizacion) {
                return res.status(404).json({
                    success: false,
                    message: 'La cotización indicada no existe',
                    data: null
                });
            }

            const esAdmin = req.usuario.rol === 'admin';

            // El cliente solamente puede agregar detalles a sus cotizaciones
            if (
                !esAdmin &&
                Number(cotizacion.cliente_id) !== Number(req.usuario.id)
            ) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para modificar esta cotización',
                    data: null
                });
            }

            let nombreMueble = req.body.nombre_mueble || null;

            if (!nombreMueble && req.body.producto_id) {
                const producto = await Producto.findByPk(req.body.producto_id);

                if (producto) {
                    nombreMueble = producto.nombre;
                }
            }

            const resultado = await CotizacionDetalle.create({
                cotizacion_id: cotizacion.id,
                producto_id: req.body.producto_id || null,
                nombre_mueble: nombreMueble,
                cantidad: req.body.cantidad || 1,
                medidas: req.body.medidas || null,

                material_principal: req.body.material_principal || null,
                especificaciones_material: req.body.especificaciones_material || null,
                acabado: req.body.acabado || null,
                herrajes: req.body.herrajes || null,
                observaciones: req.body.observaciones || null
            });

            return res.status(201).json({
                success: true,
                message: 'Detalle agregado con éxito',
                data: resultado
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear detalle: ' + error.message,
                data: null
            });
        }
    },

    // Actualiza un detalle (solo administrador según las rutas)
    update: async (req, res) => {
        try {
            const detalle = await CotizacionDetalle.findByPk(req.params.id);

            if (!detalle) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            await detalle.update({
                cotizacion_id: req.body.cotizacion_id || detalle.cotizacion_id,
                producto_id: req.body.producto_id !== undefined
                    ? (req.body.producto_id || null)
                    : detalle.producto_id,
                nombre_mueble: req.body.nombre_mueble !== undefined
                    ? req.body.nombre_mueble
                    : detalle.nombre_mueble,
                cantidad: req.body.cantidad !== undefined
                    ? req.body.cantidad
                    : detalle.cantidad,
                medidas: req.body.medidas !== undefined
                    ? req.body.medidas
                    : detalle.medidas,

                material_principal: req.body.material_principal !== undefined
                    ? req.body.material_principal
                    : detalle.material_principal,
                especificaciones_material: req.body.especificaciones_material !== undefined
                    ? req.body.especificaciones_material
                    : detalle.especificaciones_material,
                acabado: req.body.acabado !== undefined
                    ? req.body.acabado
                    : detalle.acabado,
                herrajes: req.body.herrajes !== undefined
                    ? req.body.herrajes
                    : detalle.herrajes,
                observaciones: req.body.observaciones !== undefined
                    ? req.body.observaciones
                    : detalle.observaciones
            });

            return res.json({
                success: true,
                message: 'Detalle actualizado con éxito',
                data: detalle
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar detalle: ' + error.message,
                data: null
            });
        }
    },

    // Actualización parcial (solo administrador según las rutas)
    partialUpdate: async (req, res) => {
        try {
            const detalle = await CotizacionDetalle.findByPk(req.params.id);

            if (!detalle) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            const camposPermitidos = {};
            const permitidos = [
                'producto_id', 'nombre_mueble', 'cantidad', 'medidas',
                'material_principal', 'especificaciones_material',
                'acabado', 'herrajes', 'observaciones'
            ];
            permitidos.forEach((campo) => {
                if (req.body[campo] !== undefined) {
                    camposPermitidos[campo] = req.body[campo];
                }
            });

            await detalle.update(camposPermitidos);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: detalle
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina un detalle (solo administrador según las rutas)
    destroy: async (req, res) => {
        try {
            const detalle = await CotizacionDetalle.findByPk(req.params.id);

            if (!detalle) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            await detalle.destroy();

            return res.json({
                success: true,
                message: 'Detalle eliminado con éxito',
                data: null
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar detalle: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = cotizacionDetalleController;
