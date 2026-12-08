// Logica de la pantalla del carrito

const listaCarrito = document.getElementById('lista-carrito');
const panelResumen = document.getElementById('resumen');
const totalCarrito = document.getElementById('total-carrito');
const cantidadProductos = document.getElementById('cantidad-productos');
const botonPedido = document.getElementById('btn-pedido');
const mensajeEstado = document.getElementById('mensaje-estado');
const panelExito = document.getElementById('pedido-exito');
const textoExito = document.getElementById('texto-exito');

// Carrito en memoria (se guarda en localStorage con la clave "carrito")
let carrito = leerCarritoGuardado();

function guardarCarrito() {
  guardarCarritoLocal(carrito);
}

// Calcula el total del carrito (solo para mostrarlo; el servidor lo recalcula)
function calcularTotal() {
  const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
  return Math.round(total * 100) / 100;
}

// Arma el HTML de una fila del carrito
function crearFila(item) {
  const id = escaparHTML(item.id);
  const enlace = 'detalle.html?id=' + encodeURIComponent(item.id);
  const subtotal = Math.round(item.precio * item.cantidad * 100) / 100;

  return `
    <article class="fila-carrito" data-id="${id}">
      <a class="fila-imagen" href="${enlace}">
        <img src="${escaparHTML(urlImagen(item.imagen))}" alt="${escaparHTML(item.nombre)}" loading="lazy">
      </a>
      <div class="fila-info">
        <a class="fila-nombre" href="${enlace}">${escaparHTML(item.nombre)}</a>
        <p class="fila-precio">${formatearPrecio(item.precio)}</p>
        <p class="fila-stock">Disponibles: ${item.stock}</p>
      </div>
      <div class="fila-cantidad">
        <button type="button" data-accion="restar" aria-label="Quitar una unidad">-</button>
        <input type="number" min="1" max="${item.stock}" value="${item.cantidad}" data-accion="cantidad" aria-label="Cantidad de ${escaparHTML(item.nombre)}">
        <button type="button" data-accion="sumar" aria-label="Agregar una unidad">+</button>
      </div>
      <p class="fila-subtotal">${formatearPrecio(subtotal)}</p>
      <button class="fila-quitar" type="button" data-accion="quitar">Quitar</button>
    </article>`;
}

// Dibuja el carrito completo
function dibujar() {
  if (carrito.length === 0) {
    listaCarrito.innerHTML = '';
    panelResumen.hidden = true;
    mensajeEstado.innerHTML = 'Tu carrito está vacío. <a href="index.html">Ir al catálogo</a>';
    mensajeEstado.hidden = false;
    return;
  }

  mensajeEstado.hidden = true;
  panelResumen.hidden = false;
  listaCarrito.innerHTML = carrito.map(crearFila).join('');
  ponerImagenRespaldo(listaCarrito);

  const unidades = carrito.reduce((suma, item) => suma + item.cantidad, 0);
  cantidadProductos.textContent = unidades + (unidades === 1 ? ' unidad' : ' unidades');
  totalCarrito.textContent = formatearPrecio(calcularTotal());
}

// Cambia la cantidad de un producto sin pasar del stock
function cambiarCantidad(id, nuevaCantidad) {
  const item = carrito.find((producto) => producto.id === id);
  if (!item) return;

  let cantidad = Number(nuevaCantidad);

  if (!Number.isInteger(cantidad) || cantidad < 1) {
    cantidad = 1;
  }

  if (cantidad > item.stock) {
    cantidad = item.stock;
    mostrarAviso('Solo hay ' + item.stock + ' unidades disponibles', true);
  }

  item.cantidad = cantidad;
  guardarCarrito();
  dibujar();
}

// Quita un producto del carrito
function quitarProducto(id) {
  carrito = carrito.filter((producto) => producto.id !== id);
  guardarCarrito();
  dibujar();
}

// Revisa con el servidor los precios y el stock actuales de cada producto
async function actualizarDatos() {
  const resultados = await Promise.all(carrito.map(async (item) => {
    try {
      const producto = await apiFetch('/productos/' + encodeURIComponent(item.id));
      return { item, producto, eliminado: false };
    } catch (error) {
      // Si el producto ya no existe se quita; si es otro error se deja como estaba
      return { item, producto: null, eliminado: error.status === 404 || error.status === 400 };
    }
  }));

  const nuevoCarrito = [];
  let huboCambios = false;

  resultados.forEach(({ item, producto, eliminado }) => {
    if (eliminado) {
      huboCambios = true;
      return;
    }

    if (!producto) {
      nuevoCarrito.push(item);
      return;
    }

    if (producto.stock <= 0) {
      huboCambios = true;
      return;
    }

    const cantidad = Math.min(item.cantidad, producto.stock);

    if (cantidad !== item.cantidad || producto.precio !== item.precio) {
      huboCambios = true;
    }

    nuevoCarrito.push({
      id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad,
    });
  });

  carrito = nuevoCarrito;
  guardarCarrito();

  if (huboCambios) {
    mostrarAviso('Actualizamos tu carrito con los precios y el stock actuales', true);
  }
}

// Muestra la confirmacion despues de crear el pedido
function mostrarConfirmacion(pedido) {
  listaCarrito.innerHTML = '';
  panelResumen.hidden = true;
  mensajeEstado.hidden = true;
  textoExito.textContent = 'Total pagado: ' + formatearPrecio(pedido.total) + '. Estado: ' + pedido.estado + '.';
  panelExito.hidden = false;
}

// Envia el carrito al backend para crear el pedido
async function realizarPedido() {
  if (carrito.length === 0) return;

  if (!estaLogueado()) {
    window.location.href = 'login.html?redirect=carrito.html';
    return;
  }

  if (esAdmin()) {
    mostrarAviso('El administrador no puede realizar pedidos', true);
    return;
  }

  botonPedido.disabled = true;
  botonPedido.textContent = 'Enviando...';

  try {
    // Solo se envian el id y la cantidad; el precio lo calcula el servidor
    const items = carrito.map((item) => ({ producto: item.id, cantidad: item.cantidad }));
    const pedido = await apiFetch('/pedidos', { method: 'POST', body: { items } });

    carrito = [];
    guardarCarrito();
    mostrarConfirmacion(pedido);
  } catch (error) {
    mostrarAviso(error.message, true);
    botonPedido.disabled = false;
    botonPedido.textContent = 'Realizar pedido';

    // El stock pudo cambiar: se actualiza el carrito con los datos reales
    await actualizarDatos();
    dibujar();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  renderizarNav();

  if (carrito.length === 0) {
    dibujar();
    return;
  }

  dibujar();
  await actualizarDatos();
  dibujar();

  listaCarrito.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;

    const fila = boton.closest('.fila-carrito');
    const item = carrito.find((producto) => producto.id === fila.dataset.id);
    if (!item) return;

    if (boton.dataset.accion === 'sumar') cambiarCantidad(item.id, item.cantidad + 1);
    if (boton.dataset.accion === 'restar') cambiarCantidad(item.id, item.cantidad - 1);
    if (boton.dataset.accion === 'quitar') quitarProducto(item.id);
  });

  listaCarrito.addEventListener('change', (evento) => {
    const campo = evento.target.closest('input[data-accion="cantidad"]');
    if (!campo) return;

    const fila = campo.closest('.fila-carrito');
    cambiarCantidad(fila.dataset.id, campo.value);
  });

  botonPedido.addEventListener('click', realizarPedido);
});