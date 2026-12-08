const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

// Un id de MongoDB tiene 24 caracteres hexadecimales
const idValido = (id) => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id);

// Devuelve el stock a los productos cuando el pedido no se pudo completar
const devolverStock = async (descontados) => {
  await Promise.allSettled(
    descontados.map(({ producto, cantidad }) =>
      Producto.updateOne({ _id: producto }, { $inc: { stock: cantidad } })
    )
  );
};

// POST /pedidos (solo cliente)
// Recibe: { items: [{ producto: "<id>", cantidad: 2 }, ...] }
const crear = async (req, res) => {
  const descontados = [];

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido debe tener al menos un producto' });
    }

    // Se validan los datos y se juntan los productos repetidos
    const cantidades = new Map();

    for (const item of items) {
      if (!item || !idValido(item.producto)) {
        return res.status(400).json({ mensaje: 'Uno de los productos no es válido' });
      }

      const cantidad = Number(item.cantidad);

      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'La cantidad debe ser un número entero mayor que 0' });
      }

      cantidades.set(item.producto, (cantidades.get(item.producto) || 0) + cantidad);
    }

    const itemsPedido = [];
    let total = 0;

    for (const [id, cantidad] of cantidades) {
      // Descuenta el stock solo si alcanza (la condición y el descuento van en una sola operación)
      const producto = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      );

      if (!producto) {
        // No alcanzó el stock o el producto no existe: se deshace lo ya descontado
        await devolverStock(descontados);

        const existente = await Producto.findById(id);

        if (!existente) {
          return res.status(404).json({ mensaje: 'Uno de los productos ya no existe' });
        }

        return res.status(400).json({
          mensaje: `Stock insuficiente para "${existente.nombre}". Disponible: ${existente.stock}`,
        });
      }

      descontados.push({ producto: producto._id, cantidad });

      // El precio sale de la base de datos, nunca del navegador
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
      });

      total += producto.precio * cantidad;
    }

    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsPedido,
      total: Math.round(total * 100) / 100,
    });

    return res.status(201).json(pedido);
  } catch (error) {
    await devolverStock(descontados);

    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message });
    }

    console.error(error);
    return res.status(500).json({ mensaje: 'Error del servidor' });
  }
};

// GET /pedidos/mis-pedidos (solo cliente): solo devuelve los pedidos del usuario del token
const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    return res.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ mensaje: 'Error del servidor' });
  }
};

// GET /pedidos (solo admin): lista todos los pedidos con el nombre del cliente
const listarTodos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 });
    return res.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ mensaje: 'Error del servidor' });
  }
};

// PUT /pedidos/:id/estado (solo admin)
// Recibe: { "estado": "enviado" }
const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!idValido(id)) {
      return res.status(400).json({ mensaje: 'ID de pedido no válido' });
    }

    if (!['pendiente', 'enviado', 'entregado'].includes(estado)) {
      return res.status(400).json({ mensaje: 'El estado debe ser "pendiente", "enviado" o "entregado"' });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { new: true, runValidators: true }
    ).populate('usuario', 'nombre email');

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }

    return res.status(200).json(pedido);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ mensaje: 'Error del servidor' });
  }
};

module.exports = { crear, misPedidos, listarTodos, cambiarEstado };