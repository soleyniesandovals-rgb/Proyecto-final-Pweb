// Funciones compartidas por el catalogo y el detalle de producto

// Imagen de respaldo cuando un producto no tiene foto o no carga
const IMAGEN_VACIA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">' +
    '<rect width="400" height="300" fill="#16253f"/>' +
    '<text x="200" y="158" font-family="Arial" font-size="20" fill="#7f93b3" text-anchor="middle">Sin imagen</text>' +
    '</svg>'
);

// Devuelve la URL completa de la foto de un producto
function urlImagen(ruta) {
    if (!ruta) return IMAGEN_VACIA;
    if (/^https?:\/\//.test(ruta)) return ruta;

    return API_URL + '/' + String(ruta).replace(/^\/+/, '');
}

// Si una foto no carga, se muestra la imagen de respaldo
function ponerImagenRespaldo(contenedor) {
    contenedor.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
        img.src = IMAGEN_VACIA;
    }, { once: true });
    });
}

// Da formato de moneda al precio
function formatearPrecio(precio) {
    return 'RD$ ' + Number(precio).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    });
}

// Pone la primera letra en mayuscula
function capitalizar(texto) {
    const valor = String(texto || '');
    return valor.charAt(0).toUpperCase() + valor.slice(1);
}

// Muestra un aviso temporal en la parte de abajo de la pantalla
function mostrarAviso(mensaje, esError) {
    let aviso = document.getElementById('aviso');

    if (!aviso) {
        aviso = document.createElement('div');
        aviso.id = 'aviso';
        aviso.className = 'aviso';
        aviso.setAttribute('role', 'status');
        document.body.appendChild(aviso);
    }
    
    aviso.textContent = mensaje;
    aviso.classList.toggle('aviso-error', Boolean(esError));
    aviso.classList.add('aviso-visible');
    
    clearTimeout(mostrarAviso.temporizador);
    mostrarAviso.temporizador = setTimeout(() => {
    aviso.classList.remove('aviso-visible');
}, 2500);
}

// Lee el carrito guardado en el navegador (clave "carrito")
function leerCarritoGuardado() {
    try {
        const datos = JSON.parse(localStorage.getItem('carrito'));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

// Guarda el carrito en el navegador
function guardarCarritoLocal(items) {
    localStorage.setItem('carrito', JSON.stringify(items));
}

// Agrega un producto al carrito sin pasar del stock disponible
// Cada item guardado tiene la forma: { id, nombre, precio, imagen, stock, cantidad }
function agregarAlCarrito(producto, cantidad) {
    const unidades = Number(cantidad) || 1;
    const carrito = leerCarritoGuardado();
    const existente = carrito.find((item) => item.id === producto._id);
    const enCarrito = existente ? existente.cantidad : 0;

    if (enCarrito + unidades > producto.stock) {
        mostrarAviso('No hay más stock disponible de este producto', true);
        return false;
    }

    if (existente) {
        existente.cantidad += unidades;
        existente.precio = producto.precio;
        existente.stock = producto.stock;
    } else {
        carrito.push({
            id: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            stock: producto.stock,
            cantidad: unidades,
        });
    }

    guardarCarritoLocal(carrito);
    mostrarAviso('Producto agregado al carrito');
    return true;
}