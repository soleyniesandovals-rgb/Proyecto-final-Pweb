const mongoose = require('mongoose');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
  },
  email: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [emailRegex, 'El correo electrónico no tiene un formato válido'],
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    select: false,
  },
  rol: {
    type: String,
    enum: {
      values: ['cliente', 'admin'],
      message: 'El rol debe ser "cliente" o "admin"',
    },
    default: 'cliente',
  },
  fechaRegistro: {
    type: Date,
    default: Date.now,
  },
});

// Seguridad extra: evita exponer la contraseña y el campo interno __v en respuestas JSON.
// Nota: la contraseña también usa select: false, pero esta transformación añade otra capa.
usuarioSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Usuario', usuarioSchema);
