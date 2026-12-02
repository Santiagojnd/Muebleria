const { Cliente, Direccion, Cotizacion } = require('../modelos');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middlewares/verificarToken');

const clienteController = {

    login: async (req, res) => {
        try {
            const { correo } = req.body;
            const password = req.body.password || req.body.contrasena;

            if (!correo || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingresa el correo y la contraseña',
                    data: null
                });
            }

            const cliente = await Cliente.findOne({
                where: { correo: correo, activo: true }
            });

            if (!cliente || !cliente.password) {
                return res.status(401).json({
                    success: false,
                    message: 'Correo o contraseña incorrectos',
                    data: null
                });
            }

            const valida = await bcrypt.compare(password, cliente.password);

            if (!valida) {
                return res.status(401).json({
                    success: false,
                    message: 'Correo o contraseña incorrectos',
                    data: null
                });
            }

            const token = jwt.sign(
                {
                    id: cliente.id,
                    nombre: cliente.nombre,
                    correo: cliente.correo,
                    rol: 'cliente'
                },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                success: true,
                message: 'Inicio de sesión exitoso',
                token: token,
                rol: 'cliente',
                data: {
                    id: cliente.id,
                    nombre: cliente.nombre,
                    correo: cliente.correo,
                    telefono: cliente.telefono
                }
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al iniciar sesión: ' + error.message,
                data: null
            });
        }
    },

    registro: async (req, res) => {
        try {
            const { nombre, telefono, correo } = req.body;
            const password = req.body.password || req.body.contrasena;

            if (!correo || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'El correo y la contraseña son obligatorios',
                    data: null
                });
            }

            const hash = await bcrypt.hash(password, 10);
            let cliente = await Cliente.findOne({ where: { correo } });

            if (cliente) {
                if (cliente.password) {
                    return res.status(400).json({
                        success: false,
                        message: 'Ya existe una cuenta registrada con ese correo',
                        data: null
                    });
                }

                await cliente.update({
                    nombre: nombre || cliente.nombre,
                    telefono: telefono || cliente.telefono,
                    password: hash,
                    activo: true
                });
            } else {
                cliente = await Cliente.create({
                    nombre,
                    telefono: telefono || null,
                    correo,
                    password: hash,
                    activo: true
                });
            }

            const token = jwt.sign(
                {
                    id: cliente.id,
                    nombre: cliente.nombre,
                    correo: cliente.correo,
                    rol: 'cliente'
                },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.status(201).json({
                success: true,
                message: 'Cuenta creada con éxito',
                token: token,
                rol: 'cliente',
                data: {
                    id: cliente.id,
                    nombre: cliente.nombre,
                    correo: cliente.correo,
                    telefono: cliente.telefono
                }
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al registrar cliente: ' + error.message,
                data: null
            });
        }
    },

    index: async (req, res) => {
        try {
            const registros = await Cliente.findAll({
                attributes: { exclude: ['password'] },
                include: [{ model: Direccion, as: 'direcciones' }],
                order: [['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de clientes obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener clientes: ' + error.message,
                data: null
            });
        }
    },

    show: async (req, res) => {
        try {
            const resultado = await Cliente.findByPk(req.params.id, {
                attributes: { exclude: ['password'] },
                include: [{ model: Direccion, as: 'direcciones' }]
            });

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Cliente obtenido correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener el cliente: ' + error.message,
                data: null
            });
        }
    },

    store: async (req, res) => {
        try {
            const tieneDatosDireccion = Boolean(
                req.body.calle_numero || req.body.colonia || req.body.ciudad || req.body.codigo_postal || req.body.referencias
            );

            if (tieneDatosDireccion && !req.body.calle_numero) {
                return res.status(400).json({
                    success: false,
                    message: 'Si agregas datos de dirección, la calle y número son obligatorios',
                    data: null
                });
            }

            const password = req.body.password || req.body.contrasena;
            const hash = password ? await bcrypt.hash(password, 10) : null;

            const resultado = await Cliente.create({
                nombre: req.body.nombre.trim(),
                telefono: req.body.telefono ? req.body.telefono.trim() : null,
                correo: req.body.correo ? req.body.correo.trim() : null,
                password: hash,
                activo: req.body.activo !== undefined ? req.body.activo : true
            });

            if (req.body.calle_numero) {
                await Direccion.create({
                    cliente_id: resultado.id,
                    destinatario: req.body.destinatario || req.body.nombre,
                    calle_numero: req.body.calle_numero.trim(),
                    colonia: req.body.colonia || null,
                    ciudad: req.body.ciudad || null,
                    estado: req.body.estado || null,
                    codigo_postal: req.body.codigo_postal || null,
                    referencias: req.body.referencias || null,
                    principal: req.body.principal !== undefined ? req.body.principal : true
                });
            }

            const clienteCompleto = await Cliente.findByPk(resultado.id, {
                attributes: { exclude: ['password'] },
                include: [{ model: Direccion, as: 'direcciones' }]
            });

            return res.status(201).json({
                success: true,
                message: 'Cliente creado con éxito',
                data: clienteCompleto
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear cliente: ' + error.message,
                data: null
            });
        }
    },


update: async (req, res) => {
    try {
        const cliente = await Cliente.findByPk(req.params.id);

        if (!cliente) {
            return res.status(404).json({
                success: false,
                message: 'Cliente no encontrado',
                data: null
            });
        }

        // VALIDAR DATOS DE DIRECCIÓN
        const tieneDatosDireccion = Boolean(
            req.body.calle_numero ||
            req.body.colonia ||
            req.body.ciudad ||
            req.body.estado ||
            req.body.codigo_postal ||
            req.body.referencias
        );

        if (tieneDatosDireccion && !req.body.calle_numero) {
            return res.status(400).json({
                success: false,
                message: 'La calle y número son obligatorios para guardar la dirección',
                data: null
            });
        }

        // ACTUALIZAR DATOS DEL CLIENTE
        const password = req.body.password || req.body.contrasena;

        const nuevoPassword = password
            ? await bcrypt.hash(password, 10)
            : cliente.password;

        await cliente.update({
            nombre: req.body.nombre !== undefined
                ? req.body.nombre.trim()
                : cliente.nombre,

            telefono: req.body.telefono !== undefined
                ? (req.body.telefono.trim() || null)
                : cliente.telefono,

            correo: req.body.correo !== undefined
                ? (req.body.correo.trim() || null)
                : cliente.correo,

            password: nuevoPassword,

            activo: req.body.activo !== undefined
                ? req.body.activo
                : cliente.activo
        });

        // ACTUALIZAR O CREAR DIRECCIÓN PRINCIPAL
        if (tieneDatosDireccion) {

            const dirPrincipal = await Direccion.findOne({
                where: {
                    cliente_id: cliente.id,
                    principal: true
                }
            });

            const datosDireccion = {
                destinatario: req.body.destinatario || cliente.nombre,
                calle_numero: req.body.calle_numero.trim(),
                colonia: req.body.colonia || null,
                ciudad: req.body.ciudad || null,
                estado: req.body.estado || null,
                codigo_postal: req.body.codigo_postal || null,
                referencias: req.body.referencias || null,
                principal: true
            };

            if (dirPrincipal) {
                await dirPrincipal.update(datosDireccion);
            } else {
                await Direccion.create({
                    cliente_id: cliente.id,
                    ...datosDireccion
                });
            }
        }

        // DEVOLVER CLIENTE ACTUALIZADO
        const clienteActualizado = await Cliente.findByPk(cliente.id, {
            attributes: {
                exclude: ['password']
            },
            include: [
                {
                    model: Direccion,
                    as: 'direcciones'
                }
            ]
        });

        return res.json({
            success: true,
            message: 'Cliente actualizado con éxito',
            data: clienteActualizado
        });

    } catch (error) {
        console.error('ERROR AL ACTUALIZAR CLIENTE:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al actualizar cliente: ' + error.message,
            data: null
        });
    }
},


    partialUpdate: async (req, res) => {
        try {
            const cliente = await Cliente.findByPk(req.params.id);

            if (!cliente) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado',
                    data: null
                });
            }

            const camposPermitidos = {};
            if (req.body.nombre !== undefined) camposPermitidos.nombre = req.body.nombre.trim();
            if (req.body.telefono !== undefined) camposPermitidos.telefono = req.body.telefono ? req.body.telefono.trim() : null;
            if (req.body.correo !== undefined) camposPermitidos.correo = req.body.correo ? req.body.correo.trim() : null;
            if (req.body.activo !== undefined && req.usuario?.rol === 'admin') {
                camposPermitidos.activo = req.body.activo;
            }

            const password = req.body.password || req.body.contrasena;
            if (password) {
                camposPermitidos.password = await bcrypt.hash(password, 10);
            }

            await cliente.update(camposPermitidos);

            const clienteSeguro = cliente.toJSON();
            delete clienteSeguro.password;

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: clienteSeguro
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina un cliente (bloqueado si tiene pedidos registrados)
    destroy: async (req, res) => {
        try {
            const cliente = await Cliente.findByPk(req.params.id);

            if (!cliente) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado',
                    data: null
                });
            }

            const totalPedidos = await Cotizacion.count({
                where: { cliente_id: cliente.id }
            });

            if (totalPedidos > 0) {
                return res.status(400).json({
                    success: false,
                    message: `No se puede eliminar a "${cliente.nombre}" porque tiene ${totalPedidos} pedido(s) registrado(s) en el historial.`,
                    data: null
                });
            }

            await cliente.destroy();

            return res.json({
                success: true,
                message: 'Cliente eliminado con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar cliente: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = clienteController;