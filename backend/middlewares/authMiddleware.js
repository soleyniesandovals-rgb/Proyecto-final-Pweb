// Uso en rutas: para productos, proteger con verificarToken y verificarRol('admin').
// Para pedidos, proteger con verificarToken y verificarRol('cliente').

const jwt = require('jsonwebtoken');

// Verifica que la petición incluya un token JWT válido
const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado: no se envió el token' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = {
      id: decoded.id,
      rol: decoded.rol,
      nombre: decoded.nombre,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
};

// Verifica que el usuario autenticado tenga uno de los roles permitidos
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' });
    }

    return next();
  };
};

module.exports = {
  verificarToken,
  verificarRol,
};
