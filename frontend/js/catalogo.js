// Logica de catalogo

const listaProductos = document.getElementById('lista-productos');
const campoBuscar = document.getElementById('buscar');
const selectCategoria = document.getElementById('categoria');
const formFiltros = document.getElementById('form-filtros');
const mensajeEstado = document.getElementById('mensaje-estado');

let productosMostrados = [];
let numeroUltimaPeticion = 0;
let temporizadorBusqueda;

// Muestra un mensaje en lugar de la lista (cargando, vacio o error)
function mostrarEstado(texto) {
    listaProductos.innerHTML = '';
    mensajeEstado.textContent = texto;
    mensajeEstado.hidden = false;
}

// Arma el HTML de una tarjeta de producto
function crearTarjeta(producto) {
    const agotado = producto.stock <= 0;
    const id = escaparHTML(producto._id);
    const enlace = 'detalle.html?id=' + encodeURIComponent(producto._id);
    let boton = '';

  // El administrador no compra, por eso no ve el boton
    if (!esAdmin()) {
        boton = agotado
        ? '<button class="boton-agregar" type="button" disabled>Agotado</button>'
        : '<button class="boton-agregar" type="button" data-agregar="' + id + '">Agregar al carrito</button>';
    }
    
    return `
    <article class="tarjeta-producto">
    <a class="tarjeta-imagen" href="${enlace}">
        <img src="${escaparHTML(urlImagen(producto.imagen))}" alt="${escaparHTML(producto.nombre)}" loading="lazy">
    </a>
    <div class="tarjeta-cuerpo">
        <span class="etiqueta-categoria">${escaparHTML(capitalizar(producto.categoria))}</span>
        <h2 class="tarjeta-nombre"><a href="${enlace}">${escaparHTML(producto.nombre)}</a></h2>
        <p class="tarjeta-precio">${formatearPrecio(producto.precio)}</p>
        <p class="tarjeta-stock${agotado ? ' sin-stock' : ''}">${agotado ? 'Agotado' : 'Stock: ' + producto.stock}</p>
        ${boton}
    </div>
    </article>`;
}

// Dibuja la lista de productos
function mostrarProductos(productos) {
    productosMostrados = productos;

    if (productos.length === 0) {
        mostrarEstado('No se encontraron productos.');
    return;
    }

    mensajeEstado.hidden = true;
    listaProductos.innerHTML = productos.map(crearTarjeta).join('');
    ponerImagenRespaldo(listaProductos);
}

// Llena el filtro con las categorias que existen
function rellenarCategorias(productos) {
    const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort();
    
    categorias.forEach((categoria) => {
        const opcion = document.createElement('option');
        opcion.value = categoria;
        opcion.textContent = capitalizar(categoria);
        selectCategoria.appendChild(opcion);
    });
}

// Pide los productos al backend usando la busqueda y el filtro actuales
async function cargarProductos(llenarCategorias) {
    const numeroPeticion = ++numeroUltimaPeticion;
    const parametros = new URLSearchParams();
    const buscar = campoBuscar.value.trim();
    const categoria = selectCategoria.value;

    if (buscar) parametros.set('buscar', buscar);
    if (categoria) parametros.set('categoria', categoria);

    const consulta = parametros.toString();

    try {
        const productos = await apiFetch('/productos' + (consulta ? '?' + consulta : ''));
        
        // Si ya salio una peticion mas nueva, se ignora esta respuesta
        if (numeroPeticion !== numeroUltimaPeticion) return;

        if (llenarCategorias) rellenarCategorias(productos);
        mostrarProductos(productos);

    } catch (error) {
        if (numeroPeticion !== numeroUltimaPeticion) return;
        mostrarEstado(error.message);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderizarNav();
    cargarProductos(true);

  // Busca mientras se escribe, esperando un momento para no saturar el servidor
    campoBuscar.addEventListener('input', () => {
    clearTimeout(temporizadorBusqueda);
    temporizadorBusqueda = setTimeout(() => cargarProductos(false), 300);
    });

    selectCategoria.addEventListener('change', () => cargarProductos(false));

    formFiltros.addEventListener('submit', (evento) => {
        evento.preventDefault();
        clearTimeout(temporizadorBusqueda);
        cargarProductos(false);
    });

    listaProductos.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-agregar]');
        if (!boton) return;

    const producto = productosMostrados.find((item) => item._id === boton.dataset.agregar);
    if (producto) agregarAlCarrito(producto, 1);
});
});