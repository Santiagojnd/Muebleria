const multer = require('multer');
const path = require('path');

const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

const uploadCotizacion = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 20
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (extensionesPermitidas.includes(extension) && tiposPermitidos.includes(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error('Formato no permitido. Utiliza JPG, PNG, WEBP o PDF.'));
  }
});

module.exports = uploadCotizacion;