const multer = require('multer');
const path = require('path');
const fs = require('fs');

const dir = path.join(__dirname, '../uploads/producto');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const extensionesImagenes = ['.jpg', '.jpeg', '.png', '.webp'];
const tiposImagenes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const extensionesPlano = [...extensionesImagenes, '.pdf'];
const tiposPlano = [...tiposImagenes, 'application/pdf'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `producto-${uniqueSuffix}${extension}`);
  }
});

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
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = uploadProducto;