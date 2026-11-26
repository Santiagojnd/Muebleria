const { validationResult } = require('express-validator');
const fs = require('fs');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }

    if (req.files) {
      if (Array.isArray(req.files)) {
        req.files.forEach(file => fs.unlink(file.path, () => {}));
      } else {
        Object.keys(req.files).forEach(fieldName => {
          req.files[fieldName].forEach(file => fs.unlink(file.path, () => {}));
        });
      }
    }

    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      data: formattedErrors
    });
  }

  next();
};

module.exports = handleValidationErrors;