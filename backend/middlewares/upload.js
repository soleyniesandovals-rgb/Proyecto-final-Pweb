const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Extension segun el tipo de archivo (no se confia en el nombre original)
const EXTENSIONES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const nombre = Date.now() + '-' + crypto.randomBytes(4).toString('hex');
    cb(null, nombre + EXTENSIONES[file.mimetype]);
  },
});

// Solo se aceptan imagenes
const filtroImagenes = (req, file, cb) => {
  if (EXTENSIONES[file.mimetype]) {
    return cb(null, true);
  }
  return cb(new Error('Solo se permiten imágenes JPG, PNG, WEBP o GIF'));
};

const upload = multer({
  storage: almacenamiento,
  fileFilter: filtroImagenes,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Recibe un archivo en el campo "imagen" y responde 400 si hay un error
const subirImagen = (req, res, next) => {
  upload.single('imagen')(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ mensaje: 'La imagen no puede pesar más de 5 MB' });
    }

    return res.status(400).json({ mensaje: error.message });
  });
};

module.exports = { subirImagen };