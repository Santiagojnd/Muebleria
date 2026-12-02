const { Categoria, Producto } = require('../modelos');
const path = require('path');
const fs = require('fs');

const categoriaController = {

    // Lista todas las categorías
    index: async (req, res) => {
        try {
            const registros = await Categoria.findAll({
                order: [['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de categorías obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener categorías: ' + error.message,
                data: null
            });
        }
    },

    // Busca una categoría por ID
    show: async (req, res) => {
        try {
            const resultado = await Categoria.findByPk(req.params.id, {
                include: [{ model: Producto, as: 'productos' }]
            });

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Catálogo no encontrado',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Categoría obtenida correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener la categoría: ' + error.message,
                data: null
            });
        }
    },

    // Crea una categoría con imagen
    store: async (req, res) => {
        try {
            const rutaImagen = req.file ? `/uploads/categoria/${req.file.filename}` : null;

            const resultado = await Categoria.create({
                nombre: req.body.nombre.trim(),
                descripcion: req.body.descripcion ? req.body.descripcion.trim() : null,
                imagen: rutaImagen,
                estado: req.body.estado || 'activo'
            });

            return res.status(201).json({
                success: true,
                message: 'Categoría creada con éxito',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al crear categoría: ' + error.message,
                data: null
            });
        }
    },

    // Actualiza una categoría
    update: async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    success: false,
                    message: 'Catálogo no encontrado',
                    data: null
                });
            }

            let nuevaImagen = categoria.imagen;

            if (req.file) {
                if (categoria.imagen) {
                    const rutaAnterior = path.join(__dirname, '..', categoria.imagen);
                    if (fs.existsSync(rutaAnterior)) fs.unlinkSync(rutaAnterior);
                }
                nuevaImagen = `/uploads/categoria/${req.file.filename}`;
            }

            await categoria.update({
                nombre: req.body.nombre ? req.body.nombre.trim() : categoria.nombre,
                descripcion: req.body.descripcion !== undefined ? (req.body.descripcion.trim() || null) : categoria.descripcion,
                imagen: nuevaImagen,
                estado: req.body.estado || categoria.estado
            });

            return res.json({
                success: true,
                message: 'Categoría actualizada con éxito',
                data: categoria
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar categoría: ' + error.message,
                data: null
            });
        }
    },

    // Actualización parcial
    partialUpdate: async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    success: false,
                    message: 'Catálogo no encontrado',
                    data: null
                });
            }

            if (req.body.estado && !['activo', 'inactivo', 'agotado'].includes(req.body.estado)) {
                return res.status(400).json({
                    success: false,
                    message: 'Estado no válido. Permitidos: activo, inactivo o agotado',
                    data: null
                });
            }

            const camposPermitidos = {};
            if (req.body.nombre !== undefined) camposPermitidos.nombre = req.body.nombre.trim();
            if (req.body.descripcion !== undefined) camposPermitidos.descripcion = req.body.descripcion;
            if (req.body.estado !== undefined) camposPermitidos.estado = req.body.estado;

            await categoria.update(camposPermitidos);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: categoria
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina una categoría (bloqueado si tiene productos registrados)
    destroy: async (req, res) => {
        try {
            const categoria = await Categoria.findByPk(req.params.id);

            if (!categoria) {
                return res.status(404).json({
                    success: false,
                    message: 'Catálogo no encontrado',
                    data: null
                });
            }

            const totalProductos = await Producto.count({
                where: { categoria_id: categoria.id }
            });

            if (totalProductos > 0) {
                return res.status(400).json({
                    success: false,
                    message: `No se puede eliminar "${categoria.nombre}" porque tiene ${totalProductos} producto(s) registrado(s) adentro. Elimina o cambia de catálogo esos productos primero.`,
                    data: null
                });
            }

            if (categoria.imagen) {
                const rutaArchivo = path.join(__dirname, '..', categoria.imagen);
                if (fs.existsSync(rutaArchivo)) fs.unlinkSync(rutaArchivo);
            }

            await categoria.destroy();

            return res.json({
                success: true,
                message: 'Catálogo eliminado con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar catálogo: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = categoriaController;