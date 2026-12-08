const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true,
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    validate: {
      validator: (valor) => valor > 0,
      message: 'El precio debe ser mayor que 0',
    },
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    trim: true,
    lowercase: true,
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    validate: {
      validator: Number.isInteger,
      message: 'El stock debe ser un número entero',
    },
  },
  // Ruta de la foto, por ejemplo: uploads/mouse.jpg
  imagen: {
    type: String,
    required: [true, 'La imagen es obligatoria'],
    trim: true,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
});

productoSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Producto', productoSchema);