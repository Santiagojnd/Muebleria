const { Producto, Categoria, ProductoImagen, CotizacionDetalle } = require('../modelos');
const path = require('path');
const fs = require('fs');

const limpiarArchivosSubidos = (files) => {
    if (!files) return;

    Object.keys(files).forEach((campo) => {
        files[campo].forEach((file) => {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        });
    });
};

const productoController = {

    // LISTAR PRODUCTOS ACTIVOS
    index: async (req, res) => {
        try {
            const registros = await Producto.findAll({
                where: {
                    activo: true
                },
                include: [
                    {
                        model: Categoria,
                        as: 'categoria',
                        where: {
                            estado: 'activo'
                        }
                    },
                    {
                        model: ProductoImagen,
                        as: 'imagenes'
                    }
                ],
                order: [['id', 'DESC']]
            });

            return res.json({
                success: true,
                message: 'Lista de productos obtenida correctamente',
                data: registros
            });

        } catch (error) {
            console.error('Error al listar productos:', error);

            return res.status(500).json({
                success: false,
                message: 'Error al obtener los productos',
                error: error.message
            });
        }
    },

    // BUSCAR UN PRODUCTO POR ID
    show: async (req, res) => {
        try {
            const resultado = await Producto.findByPk(req.params.id, {
                include: [
                    { model: Categoria, as: 'categoria' },
                    { model: ProductoImagen, as: 'imagenes' }
                ]
            });

            if (!resultado) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado',
                    data: null
                });
            }

            return res.json({
                success: true,
                message: 'Producto obtenido correctamente',
                data: resultado
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al obtener el producto: ' + error.message,
                data: null
            });
        }
    },

    // CREAR UN PRODUCTO
    store: async (req, res) => {
        const files = req.files || {};

        try {
            const categoriaExiste = await Categoria.findByPk(req.body.categoria_id);

            if (!categoriaExiste) {
                limpiarArchivosSubidos(files);

                return res.status(404).json({
                    success: false,
                    message: 'El catálogo seleccionado no existe',
                    data: null
                });
            }

            if (files.imagenes && files.imagenes.length > 6) {
                limpiarArchivosSubidos(files);

                return res.status(400).json({
                    success: false,
                    message: 'Solo se permiten máximo 6 fotografías por producto',
                    data: null
                });
            }

            const plano_url = files.plano
                ? `/uploads/producto/${files.plano[0].filename}`
                : null;

            const resultado = await Producto.create({
                categoria_id: req.body.categoria_id,
                nombre: req.body.nombre.trim(),
                descripcion: req.body.descripcion ? req.body.descripcion.trim() : null,
                sku: req.body.sku ? req.body.sku.trim() : null,

                precio_estimado:
                    req.body.precio_estimado !== '' &&
                    req.body.precio_estimado !== undefined
                        ? req.body.precio_estimado
                        : null,

                existencias:
                    req.body.existencias !== '' &&
                    req.body.existencias !== undefined
                        ? Number(req.body.existencias)
                        : 0,

                medidas: req.body.medidas ? req.body.medidas.trim() : null,
                materiales: req.body.materiales ? req.body.materiales.trim() : null,
                acabados: req.body.acabados ? req.body.acabados.trim() : null,
                herrajes: req.body.herrajes ? req.body.herrajes.trim() : null,
                plano_url,

                activo: req.body.activo !== undefined
                    ? (req.body.activo === true || req.body.activo === 'true')
                    : true
            });

            if (files.imagenes && files.imagenes.length > 0) {
                const imagenes = files.imagenes.map((img, i) => ({
                    producto_id: resultado.id,
                    url: `/uploads/producto/${img.filename}`,
                    texto_alternativo: resultado.nombre,
                    orden: i,
                    es_principal: i === 0
                }));

                await ProductoImagen.bulkCreate(imagenes);
            }

            return res.status(201).json({
                success: true,
                message: 'Producto creado con éxito',
                data: resultado
            });

        } catch (error) {
            limpiarArchivosSubidos(files);

            return res.status(500).json({
                success: false,
                message: 'Error al crear producto: ' + error.message,
                data: null
            });
        }
    },

    // ACTUALIZAR UN PRODUCTO
    update: async (req, res) => {
        const files = req.files || {};

        try {
            const producto = await Producto.findByPk(req.params.id);

            if (!producto) {
                limpiarArchivosSubidos(files);

                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado',
                    data: null
                });
            }

            if (req.body.categoria_id) {
                const categoriaExiste = await Categoria.findByPk(req.body.categoria_id);

                if (!categoriaExiste) {
                    limpiarArchivosSubidos(files);

                    return res.status(404).json({
                        success: false,
                        message: 'El catálogo seleccionado no existe',
                        data: null
                    });
                }
            }

            if (files.imagenes && files.imagenes.length > 0) {
                const fotosActuales = await ProductoImagen.count({
                    where: { producto_id: producto.id }
                });

                if (fotosActuales + files.imagenes.length > 6) {
                    limpiarArchivosSubidos(files);

                    return res.status(400).json({
                        success: false,
                        message: `Este producto ya tiene ${fotosActuales} foto(s). El límite máximo es 6 fotos en total.`,
                        data: null
                    });
                }
            }

            let plano_url = producto.plano_url;

            if (files.plano) {
                if (producto.plano_url) {
                    const oldPath = path.join(__dirname, '..', producto.plano_url);

                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }

                plano_url = `/uploads/producto/${files.plano[0].filename}`;
            }

            await producto.update({
                categoria_id: req.body.categoria_id || producto.categoria_id,
                nombre: req.body.nombre ? req.body.nombre.trim() : producto.nombre,

                descripcion: req.body.descripcion !== undefined
                    ? (req.body.descripcion.trim() || null)
                    : producto.descripcion,

                sku: req.body.sku !== undefined
                    ? (req.body.sku.trim() || null)
                    : producto.sku,

                precio_estimado: req.body.precio_estimado !== undefined
                    ? (req.body.precio_estimado === '' ? null : req.body.precio_estimado)
                    : producto.precio_estimado,

                existencias: req.body.existencias !== undefined
                    ? Number(req.body.existencias)
                    : producto.existencias,

                medidas: req.body.medidas !== undefined
                    ? (req.body.medidas.trim() || null)
                    : producto.medidas,

                materiales: req.body.materiales !== undefined
                    ? (req.body.materiales.trim() || null)
                    : producto.materiales,

                acabados: req.body.acabados !== undefined
                    ? (req.body.acabados.trim() || null)
                    : producto.acabados,

                herrajes: req.body.herrajes !== undefined
                    ? (req.body.herrajes.trim() || null)
                    : producto.herrajes,

                plano_url,

                activo: req.body.activo !== undefined
                    ? (req.body.activo === true || req.body.activo === 'true')
                    : producto.activo
            });

            if (files.imagenes && files.imagenes.length > 0) {
                const tienePrincipal = await ProductoImagen.findOne({
                    where: {
                        producto_id: producto.id,
                        es_principal: true
                    }
                });

                const imagenes = files.imagenes.map((img, i) => ({
                    producto_id: producto.id,
                    url: `/uploads/producto/${img.filename}`,
                    texto_alternativo: producto.nombre,
                    orden: i,
                    es_principal: !tienePrincipal && i === 0
                }));

                await ProductoImagen.bulkCreate(imagenes);
            }

            return res.json({
                success: true,
                message: 'Producto actualizado con éxito',
                data: producto
            });

        } catch (error) {
            limpiarArchivosSubidos(files);

            return res.status(500).json({
                success: false,
                message: 'Error al actualizar producto: ' + error.message,
                data: null
            });
        }
    },

    // ACTUALIZACIÓN PARCIAL
    partialUpdate: async (req, res) => {
        try {
            const producto = await Producto.findByPk(req.params.id);

            if (!producto) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado',
                    data: null
                });
            }

            if (
                req.body.precio_estimado !== undefined &&
                Number(req.body.precio_estimado) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'El precio estimado no puede ser negativo',
                    data: null
                });
            }

            if (
                req.body.existencias !== undefined &&
                (
                    !Number.isInteger(Number(req.body.existencias)) ||
                    Number(req.body.existencias) < 0
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Las existencias deben ser un entero mayor o igual a 0',
                    data: null
                });
            }

            const camposPermitidos = {};
            const permitidos = [
                'categoria_id', 'nombre', 'descripcion', 'sku',
                'precio_estimado', 'existencias', 'medidas',
                'materiales', 'acabados', 'herrajes', 'activo'
            ];
            permitidos.forEach((campo) => {
                if (req.body[campo] !== undefined) {
                    camposPermitidos[campo] = req.body[campo];
                }
            });

            await producto.update(camposPermitidos);

            return res.json({
                success: true,
                message: 'Registro actualizado parcialmente',
                data: producto
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al actualizar parcialmente: ' + error.message,
                data: null
            });
        }
    },

    // ELIMINAR UN PRODUCTO
    destroy: async (req, res) => {
        try {
            const producto = await Producto.findByPk(req.params.id, {
                include: [
                    { model: ProductoImagen, as: 'imagenes' }
                ]
            });

            if (!producto) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado',
                    data: null
                });
            }

            const enPedidos = await CotizacionDetalle.count({
                where: { producto_id: producto.id }
            });

            if (enPedidos > 0) {
                return res.status(400).json({
                    success: false,
                    message: `No se puede eliminar "${producto.nombre}" porque está incluido en ${enPedidos} pedido(s). Desactívalo para ocultarlo sin perder el historial.`,
                    data: null
                });
            }

            if (producto.imagenes) {
                producto.imagenes.forEach(img => {
                    const rutaImg = path.join(__dirname, '..', img.url);

                    if (fs.existsSync(rutaImg)) {
                        fs.unlinkSync(rutaImg);
                    }
                });
            }

            if (producto.plano_url) {
                const rutaPlano = path.join(__dirname, '..', producto.plano_url);

                if (fs.existsSync(rutaPlano)) {
                    fs.unlinkSync(rutaPlano);
                }
            }

            await producto.destroy();

            return res.json({
                success: true,
                message: 'Producto eliminado con éxito',
                data: null
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al eliminar producto: ' + error.message,
                data: null
            });
        }
    }
};

module.exports = productoController;
