// Logica de la pantalla de detalle de producto

const contenedorDetalle = document.getElementById('detalle-producto');
const mensajeEstado = document.getElementById('mensaje-estado');

// Muestra un mensaje en lugar del producto (error o no encontrado)
function mostrarEstado(texto) {
    contenedorDetalle.innerHTML = '';
    mensajeEstado.textContent = texto;
    mensajeEstado.hidden = false;
}

// Dibuja la informacion del producto
function mostrarDetalle(producto) {
    const agotado = producto.stock <= 0;
    let compra = '';

    if (agotado) {
        compra = '<p class="aviso-agotado">Producto agotado</p>';
    } else if (!esAdmin()) {
        compra = `
        <div class="compra">
        <label class="compra-etiqueta" for="cantidad">Cantidad</label>
        <input class="compra-cantidad" type="number" id="cantidad" min="1" max="${producto.stock}" value="1">
        <button class="boton-agregar" type="button" id="btn-agregar">Agregar al carrito</button>
        </div>`;
    }

    const textoStock = agotado
        ? 'Sin stock disponible'
        : producto.stock + (producto.stock === 1 ? ' unidad disponible' : ' unidades disponibles');

    document.title = producto.nombre + ' - Mi Tienda';
    mensajeEstado.hidden = true;

    contenedorDetalle.innerHTML = `
        <div class="detalle-imagen">
            <img src="${escaparHTML(urlImagen(producto.imagen))}" alt="${escaparHTML(producto.nombre)}">
        </div>
        <div class="detalle-info">
            <span class="etiqueta-categoria">${escaparHTML(capitalizar(producto.categoria))}</span>
            <h1 class="detalle-nombre">${escaparHTML(producto.nombre)}</h1>
            <p class="detalle-precio">${formatearPrecio(producto.precio)}</p>
            <p class="detalle-descripcion">${escaparHTML(producto.descripcion)}</p>
            <p class="detalle-stock${agotado ? ' sin-stock' : ''}">${textoStock}</p>
            ${compra}
        </div>`;

    ponerImagenRespaldo(contenedorDetalle);

    const botonAgregar = document.getElementById('btn-agregar');

    if (botonAgregar) {
        botonAgregar.addEventListener('click', () => {
            const cantidad = parseInt(document.getElementById('cantidad').value, 10);

    if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarAviso('Ingresa una cantidad válida', true);
        return;
        }

    if (cantidad > producto.stock) {
        mostrarAviso('Solo hay ' + producto.stock + ' unidades disponibles', true);
        return;
        }

        agregarAlCarrito(producto, cantidad);
    });
    }
}

// Pide el producto al backend usando el id de la URL
async function cargarDetalle() {
    const id = new URLSearchParams(window.location.search).get('id');

    if (!id) {
        mostrarEstado('No se indicó ningún producto.');
        return;
    }

    try {
        const producto = await apiFetch('/productos/' + encodeURIComponent(id));
        mostrarDetalle(producto);
    } catch (error) {
        mostrarEstado(error.message);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderizarNav();
    cargarDetalle();
});