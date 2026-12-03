const multer = require('multer');
const path = require('path');

const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp'];
const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (extensionesPermitidas.includes(extension) && tiposPermitidos.includes(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Formato no válido. Solo se permiten imágenes JPG, JPEG, PNG o WEBP.'));
};

const uploadCategoria = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = uploadCategoria;