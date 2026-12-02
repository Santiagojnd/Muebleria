const multer = require('multer');
const path = require('path');
const fs = require('fs');

const dir = path.join(__dirname, '../uploads/categoria');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp'];
const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `categoria-${uniqueSuffix}${extension}`);
  }
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const extensionValida = extensionesPermitidas.includes(extension);
  const tipoValido = tiposPermitidos.includes(file.mimetype);

  if (extensionValida && tipoValido) {
    return cb(null, true);
  }

  cb(new Error('Formato no válido. Solo se permiten imágenes JPG, JPEG, PNG o WEBP.'));
};

const uploadCategoria = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = uploadCategoria;