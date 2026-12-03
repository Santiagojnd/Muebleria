const multer = require('multer');
const path = require('path');

const extensionesImagenes = ['.jpg', '.jpeg', '.png', '.webp'];
const tiposImagenes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const extensionesPlano = [...extensionesImagenes, '.pdf'];
const tiposPlano = [...tiposImagenes, 'application/pdf'];

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const esPlano = file.fieldname === 'plano';

  const extensionValida = (esPlano ? extensionesPlano : extensionesImagenes).includes(extension);
  const tipoValido = (esPlano ? tiposPlano : tiposImagenes).includes(file.mimetype);

  if (extensionValida && tipoValido) {
    return cb(null, true);
  }
  cb(new Error('Formato de archivo no válido para el producto.'));
};

const uploadProducto = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = uploadProducto;