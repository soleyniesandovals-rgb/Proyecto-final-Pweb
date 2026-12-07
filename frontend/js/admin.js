// Lógica del panel de administración (productos y pedidos)

const ESTADOS = ['pendiente', 'enviado', 'entregado'];
let productos = [];

function mostrarMensaje(texto, tipo) {
  const caja = document.getElementById('mensaje');
  caja.textContent = texto;
  caja.className = 'admin-mensaje ' + tipo;
  caja.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function ocultarMensaje() {
  document.getElementById('mensaje').hidden = true;
}

function urlImagen(ruta) {
  if (!ruta) return '';
  if (/^https?:\/\//i.test(ruta)) return ruta;
  return API_URL + '/' + String(ruta).replace(/^\/+/, '');
}

function formatoPrecio(valor) {
  return 'RD$ ' + Number(valor).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/* ---------- Productos ---------- */

async function cargarProductos() {
  try {
    const datos = await apiFetch('/productos');
    productos = Array.isArray(datos) ? datos : (datos && datos.productos) || [];
    renderizarProductos();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

function renderizarProductos() {
  const cuerpo = document.getElementById('tabla-productos');

  if (productos.length === 0) {
    cuerpo.innerHTML = '<tr><td colspan="6" class="admin-vacio">No hay productos todavía.</td></tr>';
    return;
  }

  cuerpo.innerHTML = productos.map((p) => `
    <tr>
      <td><img class="admin-foto" src="${escaparHTML(urlImagen(p.imagen))}" alt="${escaparHTML(p.nombre)}"></td>
      <td>${escaparHTML(p.nombre)}</td>
      <td>${escaparHTML(p.categoria)}</td>
      <td>${formatoPrecio(p.precio)}</td>
      <td>${escaparHTML(p.stock)}</td>
      <td>
        <div class="admin-acciones">
          <button type="button" class="admin-boton pequeno" data-accion="editar" data-id="${escaparHTML(p._id)}">Editar</button>
          <button type="button" class="admin-boton pequeno peligro" data-accion="eliminar" data-id="${escaparHTML(p._id)}">Eliminar</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function limpiarFormulario() {
  document.getElementById('form-producto').reset();
  document.getElementById('producto-id').value = '';
  document.getElementById('titulo-form').textContent = 'Nuevo producto';
  document.getElementById('btn-guardar').textContent = 'Guardar producto';
  document.getElementById('btn-cancelar').hidden = true;
  document.getElementById('ayuda-imagen').textContent = 'La foto es obligatoria al crear.';
}

function editarProducto(id) {
  const p = productos.find((item) => item._id === id);
  if (!p) return;

  document.getElementById('producto-id').value = p._id;
  document.getElementById('nombre').value = p.nombre;
  document.getElementById('categoria').value = p.categoria;
  document.getElementById('precio').value = p.precio;
  document.getElementById('stock').value = p.stock;
  document.getElementById('descripcion').value = p.descripcion;
  document.getElementById('imagen').value = '';

  document.getElementById('titulo-form').textContent = 'Editar producto';
  document.getElementById('btn-guardar').textContent = 'Guardar cambios';
  document.getElementById('btn-cancelar').hidden = false;
  document.getElementById('ayuda-imagen').textContent = 'Deja la foto vacía para conservar la actual.';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function eliminarProducto(id) {
  const p = productos.find((item) => item._id === id);
  if (!p || !confirm('¿Eliminar "' + p.nombre + '"?')) return;

  try {
    await apiFetch('/productos/' + id, { method: 'DELETE' });
    mostrarMensaje('Producto eliminado.', 'exito');
    await cargarProductos();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

async function guardarProducto(evento) {
  evento.preventDefault();
  ocultarMensaje();

  const id = document.getElementById('producto-id').value;
  const nombre = document.getElementById('nombre').value.trim();
  const categoria = document.getElementById('categoria').value.trim();
  const descripcion = document.getElementById('descripcion').value.trim();
  const precio = Number(document.getElementById('precio').value);
  const stock = Number(document.getElementById('stock').value);
  const archivo = document.getElementById('imagen').files[0];

  if (!nombre || !categoria || !descripcion) {
    return mostrarMensaje('Completa nombre, categoría y descripción.', 'error');
  }
  if (!(precio > 0)) {
    return mostrarMensaje('El precio debe ser mayor que 0.', 'error');
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return mostrarMensaje('El stock debe ser un número entero, no negativo.', 'error');
  }
  if (!id && !archivo) {
    return mostrarMensaje('Debes elegir una foto para el producto.', 'error');
  }

  const datos = new FormData();
  datos.append('nombre', nombre);
  datos.append('categoria', categoria);
  datos.append('descripcion', descripcion);
  datos.append('precio', precio);
  datos.append('stock', stock);
  if (archivo) datos.append('imagen', archivo);

  try {
    await apiFetch(id ? '/productos/' + id : '/productos', {
      method: id ? 'PUT' : 'POST',
      body: datos
    });
    mostrarMensaje(id ? 'Producto actualizado.' : 'Producto creado.', 'exito');
    limpiarFormulario();
    await cargarProductos();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

/* ---------- Pedidos ---------- */

async function cargarPedidos() {
  const cuerpo = document.getElementById('tabla-pedidos');

  try {
    const datos = await apiFetch('/pedidos');
    const pedidos = Array.isArray(datos) ? datos : (datos && datos.pedidos) || [];

    if (pedidos.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="5" class="admin-vacio">No hay pedidos todavía.</td></tr>';
      return;
    }

    cuerpo.innerHTML = pedidos.map((pedido) => {
      const cliente = pedido.usuario && typeof pedido.usuario === 'object'
        ? (pedido.usuario.nombre || pedido.usuario.email)
        : pedido.usuario;

      const lineas = (pedido.items || [])
        .map((i) => escaparHTML(i.nombre) + ' x' + escaparHTML(i.cantidad))
        .join('<br>');

      const opciones = ESTADOS.map((e) =>
        '<option value="' + e + '"' + (e === pedido.estado ? ' selected' : '') + '>' + e + '</option>'
      ).join('');

      return `
        <tr>
          <td>${escaparHTML(new Date(pedido.fecha).toLocaleString('es-DO'))}</td>
          <td>${escaparHTML(cliente)}</td>
          <td>${lineas}</td>
          <td>${formatoPrecio(pedido.total)}</td>
          <td><select data-pedido="${escaparHTML(pedido._id)}">${opciones}</select></td>
        </tr>
      `;
    }).join('');
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

async function cambiarEstado(id, estado) {
  try {
    await apiFetch('/pedidos/' + id + '/estado', { method: 'PUT', body: { estado } });
    mostrarMensaje('Estado actualizado a "' + estado + '".', 'exito');
  } catch (error) {
    mostrarMensaje(error.message, 'error');
    await cargarPedidos();
  }
}

/* ---------- Inicio ---------- */

function mostrarSeccion(nombre) {
  ocultarMensaje();
  document.getElementById('seccion-productos').hidden = nombre !== 'productos';
  document.getElementById('seccion-pedidos').hidden = nombre !== 'pedidos';

  document.querySelectorAll('.admin-pestana').forEach((boton) => {
    boton.classList.toggle('activa', boton.dataset.seccion === nombre);
  });

  if (nombre === 'pedidos') cargarPedidos();
}

document.addEventListener('DOMContentLoaded', () => {
  renderizarNav();
  if (!requerirAdmin()) return;

  document.querySelectorAll('.admin-pestana').forEach((boton) => {
    boton.addEventListener('click', () => mostrarSeccion(boton.dataset.seccion));
  });

  document.getElementById('form-producto').addEventListener('submit', guardarProducto);
  document.getElementById('btn-cancelar').addEventListener('click', limpiarFormulario);

  document.getElementById('tabla-productos').addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    if (boton.dataset.accion === 'editar') editarProducto(boton.dataset.id);
    if (boton.dataset.accion === 'eliminar') eliminarProducto(boton.dataset.id);
  });

  document.getElementById('tabla-pedidos').addEventListener('change', (evento) => {
    const select = evento.target.closest('select[data-pedido]');
    if (select) cambiarEstado(select.dataset.pedido, select.value);
  });

  cargarProductos();
});