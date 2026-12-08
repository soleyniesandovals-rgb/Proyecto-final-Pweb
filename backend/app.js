// Carga las variables de entorno desde el archivo .env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./config/db');

const app = express();

// Middlewares base
app.use(cors()); // Permite solicitudes desde otros orígenes (frontend)
app.use(express.json()); // Permite leer cuerpos JSON en las peticiones

// Sirve archivos estáticos de la carpeta uploads (por ejemplo, imágenes de productos)
// Accesibles en la ruta: http://localhost:PORT/uploads/<archivo>
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ruta de verificación rápida de la API
app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando' });
});

// Montaje de rutas (se habilitarán cuando se implementen los módulos)
app.use('/auth', require('./routes/authRoutes'));
app.use('/productos', require('./routes/productoRoutes'));
// app.use('/pedidos', require('./routes/pedidoRoutes'));

// Manejador para rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Puerto del servidor (usa 3000 por defecto si no está definido en .env)
const PORT = process.env.PORT || 3000;

// Inicia el servidor solo después de conectar a la base de datos
const iniciarServidor = async () => {
    await conectarDB();
    app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
    });
};

iniciarServidor();
