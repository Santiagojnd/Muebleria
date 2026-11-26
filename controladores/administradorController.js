const { Administrador } = require('../modelos');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const administradorController = {

    // Iniciar sesión de administrador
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

            const admin = await Administrador.findOne({
                where: { correo: correo, activo: true }
            });

            if (!admin) {
                return res.status(401).json({
                    success: false,
                    message: 'Correo o contraseña incorrectos',
                    data: null
                });
            }

            // Validar contraseña encriptada (o encriptar si es el registro inicial)
            let valida = false;
            if (admin.password.startsWith('$2')) {
                valida = await bcrypt.compare(password, admin.password);
            } else if (admin.password === password) {
                valida = true;
                const hash = await bcrypt.hash(password, 10);
                await admin.update({ password: hash });
            }

            if (!valida) {
                return res.status(401).json({
                    success: false,
                    message: 'Correo o contraseña incorrectos',
                    data: null
                });
            }

            const token = jwt.sign(
                {
                    id: admin.id,
                    nombre: admin.nombre,
                    correo: admin.correo,
                    rol: 'admin'
                },
                'clave_secreta_escenzza_2026',
                { expiresIn: '8h' }
            );

            return res.json({
                success: true,
                message: 'Inicio de sesión exitoso',
                token: token,
                rol: 'admin',
                data: {
                    id: admin.id,
                    nombre: admin.nombre,
                    correo: admin.correo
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

    // Lista todos los administradores
    index: async (req, res) => {
        try {
            const registros = await Administrador.findAll({
                attributes: { exclude: ['password'] }
            });

            return res.json({
                success: true,
                message: 'Lista de administradores obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener administradores: ' + error.message,
                data: null
            });
        }
    },

    // Busca un administrador por ID
    show: async (req, res) => {
        try {
            const resultado = await Administrador.findByPk(req.params.id, {
                attributes: { exclude: ['password'] }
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
                message: 'Administrador obtenido correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener el administrador: ' + error.message,
                data: null
            });
        }
    },

    // Crea un administrador
    store: async (req, res) => {
        try {
            const password = req.body.password || req.body.contrasena;
            const hash = await bcrypt.hash(password, 10);

            const resultado = await Administrador.create({
                nombre: req.body.nombre,
                correo: req.body.correo,
                password: hash,
                activo: req.body.activo !== undefined ? req.body.activo : true
            });

            return res.status(201).json({
                success: true,
                message: 'Administrador creado con éxito',
                data: {
                    id: resultado.id,
                    nombre: resultado.nombre,
                    correo: resultado.correo,
                    activo: resultado.activo
                }
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear administrador: ' + error.message,
                data: null
            });
        }
    },

    // Actualiza un administrador
    update: async (req, res) => {
        try {
            const admin = await Administrador.findByPk(req.params.id);

            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            const password = req.body.password || req.body.contrasena;
            const nuevoPassword = password ? await bcrypt.hash(password, 10) : admin.password;

            await admin.update({
                nombre: req.body.nombre || admin.nombre,
                correo: req.body.correo || admin.correo,
                password: nuevoPassword,
                activo: req.body.activo !== undefined ? req.body.activo : admin.activo
            });

            return res.json({
                success: true,
                message: 'Administrador actualizado con éxito',
                data: {
                    id: admin.id,
                    nombre: admin.nombre,
                    correo: admin.correo,
                    activo: admin.activo
                }
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar administrador: ' + error.message,
                data: null
            });
        }
    },

    // Actualización parcial
    partialUpdate: async (req, res) => {
        try {
            const admin = await Administrador.findByPk(req.params.id);

            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            if (req.body.password) {
                req.body.password = await bcrypt.hash(req.body.password, 10);
            }

            await admin.update(req.body);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

// Elimina un administrador
    destroy: async (req, res) => {
        try {
            if (req.usuario && Number(req.params.id) === Number(req.usuario.id)) {
                return res.status(400).json({
                    success: false,
                    message: 'No puedes eliminar tu propia cuenta mientras tienes sesión activa',
                    data: null
                });
            }

            const totalActivos = await Administrador.count({ where: { activo: true } });
            if (totalActivos <= 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe existir al menos un administrador activo en el sistema',
                    data: null
                });
            }

            const admin = await Administrador.findByPk(req.params.id);

            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            await admin.destroy();

            return res.json({
                success: true,
                message: 'Administrador eliminado con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar administrador: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = administradorController;