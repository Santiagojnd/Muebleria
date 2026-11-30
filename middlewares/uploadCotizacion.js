
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const carpetaDestino = path.join(
    __dirname,
    '..',
    'uploads',
    'cotizaciones'
);

// Crear la carpeta automáticamente si no existe
if (!fs.existsSync(carpetaDestino)) {
    fs.mkdirSync(carpetaDestino, { recursive: true });
}

const almacenamiento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, carpetaDestino);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const nombreSeguro = `cotizacion-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, nombreSeguro);
    }
});

const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

const tiposPermitidos = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
];

const uploadCotizacion = multer({
    storage: almacenamiento,

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 20
    },

    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const extensionValida = extensionesPermitidas.includes(extension);
        const tipoValido = tiposPermitidos.includes(file.mimetype);

        if (extensionValida && tipoValido) {
            return cb(null, true);
        }

        cb(new Error('Formato no permitido. Utiliza JPG, PNG, WEBP o PDF.'));
    }
});

module.exports = uploadCotizacion;
