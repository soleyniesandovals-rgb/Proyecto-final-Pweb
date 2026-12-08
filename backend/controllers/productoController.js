const fs = require('fs');
const Producto = require('../models/Producto');

const CAMPOS_EDITABLES = ['nombre', 'descripcion', 'precio', 'categoria', 'stock'];

// Un id de MongoDB tiene 24 caracteres hexadecimales
const idValido = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Devuelve el texto sin espacios sobrantes, o vacio si el valor no es texto
const textoSeguro = (valor) => (typeof valor === 'string' ? valor.trim() : '');

// Escapa los caracteres especiales para usar el texto en una expresion regular
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ruta de la imagen tal como se guarda en la base de datos
const rutaImagen = (archivo) => `uploads/${archivo.filename}`;

// Borra la imagen recien subida cuando la operacion no se completa
const descartarArchivo = (req) => {
    if (req.file) {
    fs.unlink(req.file.path, () => {});
    }
};

// Responde segun el tipo de error
const responderError = (req, res, error) => {
    descartarArchivo(req);

    if (error.name === 'ValidationError') {
        const mensajes = Object.values(error.errors).map((err) =>
            err.name === 'CastError' ? `El valor del campo "${err.path}" no es válido` : err.message
    );
    return res.status(400).json({ mensaje: mensajes.join('. ') });
    }

    console.error(error);
    return res.status(500).json({ mensaje: 'Error del servidor' });
};

// GET /productos/buscar=texto&categoria=nombre
const listar = async (req, res) => {
    try {
        const filtro = {};
        const buscar = textoSeguro(req.query.buscar);
        const categoria = textoSeguro(req.query.categoria).toLowerCase();

        if (buscar) {
        filtro.nombre = { $regex: escaparRegex(buscar), $options: 'i' };
        }

        if (categoria) {
            filtro.categoria = categoria;
        }

        const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });
        return res.status(200).json(productos);
        } catch (error) {
        return responderError(req, res, error);
    }
};

// GET /productos/:id
const obtener = async (req, res) => {
    try {
        if (!idValido(req.params.id)) {
        return res.status(400).json({ mensaje: 'ID de producto no válido' });
    }
    
    const producto = await Producto.findById(req.params.id);

    if (!producto) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.status(200).json(producto);
    } catch (error) {
    return responderError(req, res, error);
    }
};

// POST /productos (solo admin, con foto en el campo "imagen")
const crear = async (req, res) => {
    try {
        if (!req.file) {
        return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' });
    }

    const { nombre, descripcion, precio, categoria, stock } = req.body;

    const producto = await Producto.create({
        nombre,
        descripcion,
        precio,
        categoria,
        stock,
        imagen: rutaImagen(req.file),
    });

    return res.status(201).json(producto);
    } catch (error) {
    return responderError(req, res, error);
    }
};

// PUT /productos/:id (solo admin, la foto es opcional)
const actualizar = async (req, res) => {
    try {
        if (!idValido(req.params.id)) {
        descartarArchivo(req);
        return res.status(400).json({ mensaje: 'ID de producto no válido' });
    }

    const producto = await Producto.findById(req.params.id);

    if (!producto) {
        descartarArchivo(req);
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    CAMPOS_EDITABLES.forEach((campo) => {
        if (req.body[campo] !== undefined) {
        producto[campo] = req.body[campo];
        }
    });

    // Si llega una foto nueva se reemplaza la ruta guardada
    if (req.file) {
        producto.imagen = rutaImagen(req.file);
    }

    await producto.save();
    return res.status(200).json(producto);
    } catch (error) {
        return responderError(req, res, error);
    }
};

// DELETE /productos/:id (solo admin)
const eliminar = async (req, res) => {
    try {
        if (!idValido(req.params.id)) {
            return res.status(400).json({ mensaje: 'ID de producto no válido' });
    }

    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    
    return res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
} catch (error) {
    return responderError(req, res, error);
    }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };