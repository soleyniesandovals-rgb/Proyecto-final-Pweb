const express = require('express');
const { crear, misPedidos, listarTodos, cambiarEstado } = require('../controllers/pedidoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

const router = express.Router();

// Rutas solo para clientes
router.post('/', verificarToken, verificarRol('cliente'), crear);
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), misPedidos);

// Rutas solo para admin
router.get('/', verificarToken, verificarRol('admin'), listarTodos);
router.put('/:id/estado', verificarToken, verificarRol('admin'), cambiarEstado);

module.exports = router;