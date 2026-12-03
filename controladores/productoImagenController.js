const { ProductoImagen, Producto } = require('../modelos');
const { subirACloudinary } = require('../config/cloudinary');

const productoImagenController = {

    index: async (req, res) => {
        try {
            const filtro = {};
            if (req.query.producto_id) {
                filtro.producto_id = req.query.producto_id;
            }

            const registros = await ProductoImagen.findAll({
                where: filtro,
                include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre'] }],
                order: [['es_principal', 'DESC'], ['orden', 'ASC'], ['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de imágenes obtenida correctamente',
                data: registros
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener imágenes: ' + error.message,
                data: null
            });
        }
    },

    show: async (req, res) => {
        try {
            const resultado = await ProductoImagen.findByPk(req.params.id, {
                include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre'] }]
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
                message: 'Imagen obtenida correctamente',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener la imagen: ' + error.message,
                data: null
            });
        }
    },

    store: async (req, res) => {
        try {
            const producto = await Producto.findByPk(req.body.producto_id);
            if (!producto) {
                return res.status(404).json({
                    success: false,
                    message: 'El producto indicado no existe',
                    data: null
                });
            }

            const totalFotos = await ProductoImagen.count({ where: { producto_id: req.body.producto_id } });
            if (totalFotos >= 6) {
                return res.status(400).json({
                    success: false,
                    message: 'El producto ya alcanzó el límite máximo de 6 fotografías',
                    data: null
                });
            }

            const rutaImagen = req.file
                ? await subirACloudinary(req.file.buffer, 'productos', req.file.mimetype)
                : req.body.url;

            const esPrincipal = totalFotos === 0 || req.body.es_principal === true || req.body.es_principal === 'true';

            if (esPrincipal) {
                await ProductoImagen.update(
                    { es_principal: false },
                    { where: { producto_id: req.body.producto_id } }
                );
            }

            const resultado = await ProductoImagen.create({
                producto_id: req.body.producto_id,
                url: rutaImagen,
                texto_alternativo: req.body.texto_alternativo || producto.nombre,
                orden: req.body.orden || 0,
                es_principal: esPrincipal
            });

            return res.status(201).json({
                success: true,
                message: 'Imagen agregada con éxito',
                data: resultado
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al guardar imagen: ' + error.message,
                data: null
            });
        }
    },

    update: async (req, res) => {
        try {
            const imagen = await ProductoImagen.findByPk(req.params.id);

            if (!imagen) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            let nuevaUrl = imagen.url;
            if (req.file) {
                nuevaUrl = await subirACloudinary(req.file.buffer, 'productos', req.file.mimetype);
            } else if (req.body.url) {
                nuevaUrl = req.body.url;
            }

            const esPrincipal = req.body.es_principal !== undefined
                ? (req.body.es_principal === true || req.body.es_principal === 'true')
                : imagen.es_principal;

            if (esPrincipal) {
                await ProductoImagen.update(
                    { es_principal: false },
                    { where: { producto_id: imagen.producto_id } }
                );
            }

            await imagen.update({
                producto_id: req.body.producto_id || imagen.producto_id,
                url: nuevaUrl,
                texto_alternativo: req.body.texto_alternativo !== undefined ? req.body.texto_alternativo : imagen.texto_alternativo,
                orden: req.body.orden !== undefined ? req.body.orden : imagen.orden,
                es_principal: esPrincipal
            });

            return res.json({
                success: true,
                message: 'Imagen actualizada con éxito',
                data: imagen
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar imagen: ' + error.message,
                data: null
            });
        }
    },

    partialUpdate: async (req, res) => {
        try {
            const imagen = await ProductoImagen.findByPk(req.params.id);

            if (!imagen) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            const camposPermitidos = {};
            if (req.body.texto_alternativo !== undefined) camposPermitidos.texto_alternativo = req.body.texto_alternativo;
            if (req.body.orden !== undefined) camposPermitidos.orden = req.body.orden;
            if (req.body.es_principal !== undefined) {
                camposPermitidos.es_principal = req.body.es_principal === true || req.body.es_principal === 'true';
            }

            if (camposPermitidos.es_principal) {
                await ProductoImagen.update(
                    { es_principal: false },
                    { where: { producto_id: imagen.producto_id } }
                );
            }

            await imagen.update(camposPermitidos);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: imagen
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // Elimina una imagen y reasigna principal si hace falta
    destroy: async (req, res) => {
        try {
            const imagen = await ProductoImagen.findByPk(req.params.id);

            if (!imagen) {
                return res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
                    data: null
                });
            }

            const productoId = imagen.producto_id;
            const eraPrincipal = imagen.es_principal;

            await imagen.destroy();

            if (eraPrincipal) {
                const siguienteFoto = await ProductoImagen.findOne({
                    where: { producto_id: productoId },
                    order: [['orden', 'ASC'], ['id', 'ASC']]
                });
                if (siguienteFoto) {
                    await siguienteFoto.update({ es_principal: true });
                }
            }

            return res.json({
                success: true,
                message: 'Imagen eliminada con éxito',
                data: null
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar imagen: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = productoImagenController;