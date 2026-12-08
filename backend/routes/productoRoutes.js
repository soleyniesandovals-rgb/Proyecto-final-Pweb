const express = require('express');
const { listar, obtener, crear, actualizar, eliminar } = require('../controllers/productoController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');
const { subirImagen } = require('../middlewares/upload');

const router = express.Router();

// Rutas publicas
router.get('/', listar);
router.get('/:id', obtener);

// Rutas solo para admin (primero se valida el token y el rol, luego se sube la foto)
router.post('/', verificarToken, verificarRol('admin'), subirImagen, crear);
router.put('/:id', verificarToken, verificarRol('admin'), subirImagen, actualizar);
router.delete('/:id', verificarToken, verificarRol('admin'), eliminar);

module.exports = router;