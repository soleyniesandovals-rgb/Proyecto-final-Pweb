require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const productos = [
  { nombre: 'Mouse inalambrico', descripcion: 'Mouse optico con 6 botones', precio: 850, categoria: 'accesorios', stock: 20, imagen: 'uploads/mouse.jpg' },
  { nombre: 'Teclado mecanico', descripcion: 'Teclado con switches rojos', precio: 2500, categoria: 'accesorios', stock: 15, imagen: 'uploads/teclado.jpg' },
  { nombre: 'Audifonos', descripcion: 'Audifonos con microfono', precio: 1200, categoria: 'audio', stock: 25, imagen: 'uploads/audifonos.jpg' },
  { nombre: 'Bocina bluetooth', descripcion: 'Bocina portatil resistente al agua', precio: 1800, categoria: 'audio', stock: 10, imagen: 'uploads/bocina.jpg' },
  { nombre: 'Monitor 24 pulgadas', descripcion: 'Monitor Full HD', precio: 9500, categoria: 'pantallas', stock: 8, imagen: 'uploads/monitor.jpg' },
  { nombre: 'Webcam HD', descripcion: 'Camara 1080p con microfono', precio: 1500, categoria: 'pantallas', stock: 12, imagen: 'uploads/webcam.jpg' }
]

const sembrar = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)

    // Borrar datos anteriores para no duplicar
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@tienda.com',
      password: await bcrypt.hash('admin123', 10),
      rol: 'admin'
    })

    await Usuario.create({
      nombre: 'Cliente de prueba',
      email: 'cliente@tienda.com',
      password: await bcrypt.hash('cliente123', 10),
      rol: 'cliente'
    })

    console.log('Datos de prueba creados')
  } catch (error) {
    console.error('Error al sembrar los datos:', error)
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()