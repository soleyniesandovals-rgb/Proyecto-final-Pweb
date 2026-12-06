const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Genera un token JWT con los datos básicos del usuario
const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario._id, rol: usuario.rol, nombre: usuario.nombre },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// Registra un nuevo usuario con rol cliente
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' });
    }

    const emailNormalizado = email.toLowerCase().trim();

    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const usuarioExistente = await Usuario.findOne({ email: emailNormalizado });
    if (usuarioExistente) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }

    // Se encripta la contraseña antes de guardar
    const passwordEncriptada = await bcrypt.hash(password, 10);

    const nuevoUsuario = await Usuario.create({
      nombre,
      email: emailNormalizado,
      password: passwordEncriptada,
      rol: 'cliente',
    });

    const token = generarToken(nuevoUsuario);

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token,
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
        fechaRegistro: nuevoUsuario.fechaRegistro,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ mensaje: mensajes.join('. ') });
    }

    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }

    return res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

// Inicia sesión y devuelve un token
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
    }

    const emailNormalizado = email.toLowerCase().trim();

    // Se incluye la contraseña porque el modelo la oculta por defecto
    const usuario = await Usuario.findOne({ email: emailNormalizado }).select('+password');

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    const token = generarToken(usuario);

    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        fechaRegistro: usuario.fechaRegistro,
      },
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

// Devuelve los datos del usuario autenticado
const perfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id);

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    return res.status(200).json({
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        fechaRegistro: usuario.fechaRegistro,
      },
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

module.exports = {
  registro,
  login,
  perfil,
};
