const { Direccion, Cliente } = require('../modelos');

const direccionController = {

    // Lista direcciones (todas para admin, o solo las suyas si es cliente)
    index: async (req, res) => {
        try {
            const filtro = {};
            if (req.usuario.rol === 'cliente') {
                filtro.cliente_id = req.usuario.id;
            } else if (req.query.cliente_id) {
                filtro.cliente_id = req.query.cliente_id;
            }

            const registros = await Direccion.findAll({
                where: filtro,
                include: [{ model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'telefono'] }],
                order: [['principal', 'DESC'], ['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de direcciones obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener direcciones: ' + error.message,
                data: null
            });
        }
    },

    // Busca una dirección por ID
    show: async (req, res) => {
        try {
            const resultado = await Direccion.findByPk(req.params.id);

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            if (req.usuario.rol === 'cliente' && resultado.cliente_id !== req.usuario.id) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para ver esta dirección',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Dirección obtenida correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener la dirección: ' + error.message,
                data: null
            });
        }
    },

    // Crea una dirección
    store: async (req, res) => {
        try {
            const clienteId = req.usuario.rol === 'cliente' ? req.usuario.id : req.body.cliente_id;

            if (!clienteId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID del cliente es obligatorio',
                    data: null
                });
            }

            if (req.body.principal) {
                await Direccion.update({ principal: false }, { where: { cliente_id: clienteId } });
            }

            const resultado = await Direccion.create({
                cliente_id: clienteId,
                destinatario: req.body.destinatario || null,
                calle_numero: req.body.calle_numero,
                colonia: req.body.colonia || null,
                ciudad: req.body.ciudad || null,
                estado: req.body.estado || null,
                codigo_postal: req.body.codigo_postal || null,
                referencias: req.body.referencias || null,
                principal: req.body.principal || false
            });

            return res.status(201).json({
                success: true,
                message: 'Dirección creada con éxito',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear dirección: ' + error.message,
                data: null
            });
        }
    },

    // Actualiza una dirección
    update: async (req, res) => {
        try {
            const direccion = await Direccion.findByPk(req.params.id);

            if (!direccion) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            if (req.usuario.rol === 'cliente' && direccion.cliente_id !== req.usuario.id) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para modificar esta dirección',
                    data: null
                });
            }

            if (req.body.principal) {
                await Direccion.update({ principal: false }, { where: { cliente_id: direccion.cliente_id } });
            }

            await direccion.update({
                destinatario: req.body.destinatario !== undefined ? req.body.destinatario : direccion.destinatario,
                calle_numero: req.body.calle_numero || direccion.calle_numero,
                colonia: req.body.colonia !== undefined ? req.body.colonia : direccion.colonia,
                ciudad: req.body.ciudad !== undefined ? req.body.ciudad : direccion.ciudad,
                estado: req.body.estado !== undefined ? req.body.estado : direccion.estado,
                codigo_postal: req.body.codigo_postal !== undefined ? req.body.codigo_postal : direccion.codigo_postal,
                referencias: req.body.referencias !== undefined ? req.body.referencias : direccion.referencias,
                principal: req.body.principal !== undefined ? req.body.principal : direccion.principal
            });

            return res.json({
                success: true,
                message: 'Dirección actualizada con éxito',
                data: direccion
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar dirección: ' + error.message,
                data: null
            });
        }
    },

    // Actualización parcial
    partialUpdate: async (req, res) => {
        try {
            const direccion = await Direccion.findByPk(req.params.id);

            if (!direccion) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            if (req.usuario.rol === 'cliente' && Number(direccion.cliente_id) !== Number(req.usuario.id)) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para modificar esta dirección',
                    data: null
                });
            }

            const camposPermitidos = {};
            const permitidos = ['destinatario', 'calle_numero', 'colonia', 'ciudad', 'estado', 'codigo_postal', 'referencias', 'principal'];

            permitidos.forEach((campo) => {
                if (req.body[campo] !== undefined) {
                    camposPermitidos[campo] = req.body[campo];
                }
            });

            if (camposPermitidos.principal) {
                await Direccion.update({ principal: false }, { where: { cliente_id: direccion.cliente_id } });
            }

            await direccion.update(camposPermitidos);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: direccion
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina una dirección
    destroy: async (req, res) => {
        try {
            const direccion = await Direccion.findByPk(req.params.id);

            if (!direccion) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            if (req.usuario.rol === 'cliente' && direccion.cliente_id !== req.usuario.id) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permiso para eliminar esta dirección',
                    data: null
                });
            }

            await direccion.destroy();

            return res.json({
                success: true,
                message: 'Dirección eliminada con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar dirección: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = direccionController;