const express = require('express');
const { registro, login, perfil } = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

const router = express.Router();

// Rutas públicas de autenticación
router.post('/registro', registro);
router.post('/login', login);

// Ruta protegida para obtener el perfil del usuario autenticado
router.get('/perfil', verificarToken, perfil);

module.exports = router;
