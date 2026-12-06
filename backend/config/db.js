const mongoose = require('mongoose');

// Conecta a MongoDB usando la URI definida en las variables de entorno
const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error.message);
    // Finaliza el proceso si no se puede conectar a la base de datos
    process.exit(1);
  }
};

module.exports = conectarDB;
