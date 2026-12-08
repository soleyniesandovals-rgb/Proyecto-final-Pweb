const mongoose = require('mongoose');

// Cada producto comprado dentro del pedido
const itemSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: [true, 'El producto es obligatorio'],
  },
  // Se guardan el nombre y el precio del momento de la compra
  nombre: {
    type: String,
    required: true,
  },
  precio: {
    type: Number,
    required: true,
    min: [0, 'El precio no puede ser negativo'],
  },
  cantidad: {
    type: Number,
    required: [true, 'La cantidad es obligatoria'],
    min: [1, 'La cantidad mínima es 1'],
    validate: {
      validator: Number.isInteger,
      message: 'La cantidad debe ser un número entero',
    },
  },
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El usuario es obligatorio'],
  },
  items: {
    type: [itemSchema],
    validate: {
      validator: (lista) => lista.length > 0,
      message: 'El pedido debe tener al menos un producto',
    },
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'El total no puede ser negativo'],
  },
  estado: {
    type: String,
    enum: {
      values: ['pendiente', 'enviado', 'entregado'],
      message: 'El estado debe ser "pendiente", "enviado" o "entregado"',
    },
    default: 'pendiente',
  },
  fecha: {
    type: Date,
    default: Date.now,
  },
});

pedidoSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Pedido', pedidoSchema);