const express = require('express');
const { registro, login } = require('../controllers/authController');

const router = express.Router();

// Rutas públicas de autenticación
router.post('/registro', registro);
router.post('/login', login);

module.exports = router;
