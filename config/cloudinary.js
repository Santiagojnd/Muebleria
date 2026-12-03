const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const subirACloudinary = (buffer, carpeta, mimetype) => {
  return new Promise((resolve, reject) => {
    const esPdf = mimetype === 'application/pdf';
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `escenzza/${carpeta}`,
        resource_type: esPdf ? 'raw' : 'image'
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

module.exports = { cloudinary, subirACloudinary };