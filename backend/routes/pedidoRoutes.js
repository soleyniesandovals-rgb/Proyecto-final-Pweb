const express = require('express');
const { crear, misPedidos } = require('../controllers/pedidoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

const router = express.Router();

// Rutas solo para clientes
router.post('/', verificarToken, verificarRol('cliente'), crear);
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), misPedidos);

// Las rutas del admin (GET / y PUT /:id/estado) las agrega el Área 4

module.exports = router;