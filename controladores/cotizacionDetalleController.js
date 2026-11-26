const { CotizacionDetalle, Cotizacion, Producto } = require('../modelos');

const cotizacionDetalleController = {

    // Lista todos los detalles de cotización (opcional: ?cotizacion_id=1)
    index: async (req, res) => {
        try {
            const filtro = {};
            if (req.query.cotizacion_id) {
                filtro.cotizacion_id = req.query.cotizacion_id;
            }

            const registros = await CotizacionDetalle.findAll({
                where: filtro,
                include: [
                    { model: Cotizacion, as: 'cotizacion', attributes: ['id', 'codigo', 'estado'] },
                    { model: Producto, as: 'producto', attributes: ['id', 'nombre', 'sku', 'precio_estimado'] }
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
            const resultado = await CotizacionDetalle.findByPk(req.params.id, {
                include: [
                    { model: Cotizacion, as: 'cotizacion' },
                    { model: Producto, as: 'producto' }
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

    // Agrega un mueble/descripción a una cotización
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

            let nombreMueble = req.body.nombre_mueble || null;
            if (!nombreMueble && req.body.producto_id) {
                const producto = await Producto.findByPk(req.body.producto_id);
                if (producto) nombreMueble = producto.nombre;
            }

            const resultado = await CotizacionDetalle.create({
                cotizacion_id: req.body.cotizacion_id,
                producto_id: req.body.producto_id || null,
                nombre_mueble: nombreMueble,
                cantidad: req.body.cantidad || 1,
                medidas: req.body.medidas || null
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

    // Actualiza un detalle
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
                producto_id: req.body.producto_id !== undefined ? (req.body.producto_id || null) : detalle.producto_id,
                nombre_mueble: req.body.nombre_mueble !== undefined ? req.body.nombre_mueble : detalle.nombre_mueble,
                cantidad: req.body.cantidad !== undefined ? req.body.cantidad : detalle.cantidad,
                medidas: req.body.medidas !== undefined ? req.body.medidas : detalle.medidas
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

    // Actualización parcial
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

            await detalle.update(req.body);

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

    // Elimina un detalle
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