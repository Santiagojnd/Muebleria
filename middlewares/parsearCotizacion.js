
const parsearCotizacion = (req, res, next) => {
    try {
        if (typeof req.body.datos === 'string') {
            const datos = JSON.parse(req.body.datos);

            if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
                return res.status(400).json({
                    success: false,
                    message: 'Los datos de la cotización no tienen un formato válido'
                });
            }

            req.body = {
                ...datos
            };
        }

        next();

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: 'No se pudieron interpretar los datos de la cotización'
        });
    }
};

module.exports = parsearCotizacion;
