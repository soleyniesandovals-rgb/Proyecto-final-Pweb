// Logica de la pantalla "Mis pedidos"

const listaPedidos = document.getElementById('lista-pedidos');
const mensajeEstado = document.getElementById('mensaje-estado');

// Muestra un mensaje en lugar de la lista (cargando, vacio o error)
function mostrarEstado(texto) {
  listaPedidos.innerHTML = '';
  mensajeEstado.textContent = texto;
  mensajeEstado.hidden = false;
}

// Da formato a la fecha del pedido
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-DO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Arma el HTML de un pedido
function crearPedido(pedido) {
  const filas = pedido.items.map((item) => {
    const subtotal = Math.round(item.precio * item.cantidad * 100) / 100;

    return `
      <li class="pedido-item">
        <span class="pedido-item-nombre">${escaparHTML(item.nombre)}</span>
        <span class="pedido-item-detalle">${item.cantidad} x ${formatearPrecio(item.precio)}</span>
        <span class="pedido-item-subtotal">${formatearPrecio(subtotal)}</span>
      </li>`;
  }).join('');

  const numero = String(pedido._id).slice(-6).toUpperCase();

  return `
    <article class="pedido-tarjeta">
      <header class="pedido-cabecera">
        <div>
          <h2 class="pedido-numero">Pedido #${escaparHTML(numero)}</h2>
          <p class="pedido-fecha">${escaparHTML(formatearFecha(pedido.fecha))}</p>
        </div>
        <span class="pedido-estado estado-${escaparHTML(pedido.estado)}">${escaparHTML(capitalizar(pedido.estado))}</span>
      </header>
      <ul class="pedido-items">${filas}</ul>
      <footer class="pedido-pie">
        <span>Total</span>
        <strong>${formatearPrecio(pedido.total)}</strong>
      </footer>
    </article>`;
}

// Pide el historial al backend y lo dibuja
async function cargarPedidos() {
  try {
    const pedidos = await apiFetch('/pedidos/mis-pedidos');

    if (pedidos.length === 0) {
      mensajeEstado.innerHTML = 'Aún no tienes pedidos. <a href="index.html">Ir al catálogo</a>';
      mensajeEstado.hidden = false;
      return;
    }

    mensajeEstado.hidden = true;
    listaPedidos.innerHTML = pedidos.map(crearPedido).join('');
  } catch (error) {
    mostrarEstado(error.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderizarNav();

  // Si no hay sesion, se manda al login y se vuelve a esta pagina despues
  if (!requerirLogin()) return;

  // El administrador no hace pedidos, por eso no tiene historial
  if (esAdmin()) {
    window.location.href = 'index.html';
    return;
  }

  cargarPedidos();
});