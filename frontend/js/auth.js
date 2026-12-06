// Utilidades de sesión compartidas por todas las páginas

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

// Guarda el token y los datos del usuario en el navegador
function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

// Devuelve el token guardado o null
function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

// Devuelve el usuario guardado o null
function obtenerUsuario() {
  const guardado = localStorage.getItem(CLAVE_USUARIO);
  if (!guardado) return null;

  try {
    return JSON.parse(guardado);
  } catch (error) {
    return null;
  }
}

// Decodifica el payload del token y revisa que no haya expirado
function tokenVigente() {
  const token = obtenerToken();
  if (!token) return false;

  const partes = token.split('.');
  if (partes.length !== 3) return false;

  try {
    let base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = (4 - (base64.length % 4)) % 4;
    base64 += '='.repeat(relleno);

    const bytes = Uint8Array.from(atob(base64), (caracter) => caracter.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder('utf-8').decode(bytes));

    if (!payload || typeof payload.exp !== 'number') return false;

    return payload.exp * 1000 > Date.now();
  } catch (error) {
    return false;
  }
}

// Indica si hay una sesión activa y vigente
function estaLogueado() {
  return Boolean(obtenerToken()) && tokenVigente();
}

// Indica si el usuario actual es administrador
function esAdmin() {
  const usuario = obtenerUsuario();
  return estaLogueado() && Boolean(usuario) && usuario.rol === 'admin';
}

// Borra la sesión y opcionalmente redirige al login
function cerrarSesion(irAlLogin) {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);

  if (irAlLogin === true) {
    window.location.href = 'login.html';
  }
}

// Devuelve el nombre del archivo actual para usarlo como redirect
function paginaActual() {
  const archivo = window.location.pathname.split('/').pop();
  return archivo && archivo.includes('.') ? archivo : 'index.html';
}

// Exige una sesión activa para permanecer en la página
function requerirLogin() {
  if (estaLogueado()) return true;

  window.location.href = 'login.html?redirect=' + encodeURIComponent(paginaActual());
  return false;
}

// Exige una sesión de administrador para permanecer en la página
function requerirAdmin() {
  if (!estaLogueado()) {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(paginaActual());
    return false;
  }

  if (!esAdmin()) {
    window.location.href = 'index.html';
    return false;
  }

  return true;
}

// Escapa texto para poder insertarlo como HTML sin riesgo
function escaparHTML(texto) {
  return String(texto === null || texto === undefined ? '' : texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Llena el nav de la página según el estado y el rol del usuario
function renderizarNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const usuario = obtenerUsuario();
  const logueado = estaLogueado() && Boolean(usuario);
  const enlaces = ['<a href="index.html">Catálogo</a>'];

  if (!logueado) {
    enlaces.push('<a href="carrito.html">Carrito</a>');
    enlaces.push('<a href="login.html">Iniciar sesión</a>');
    enlaces.push('<a href="registro.html">Registrarse</a>');
  } else if (esAdmin()) {
    enlaces.push('<a href="admin.html">Panel admin</a>');
    enlaces.push('<span>Hola, ' + escaparHTML(usuario.nombre) + '</span>');
    enlaces.push('<a href="#" data-cerrar-sesion>Cerrar sesión</a>');
  } else {
    enlaces.push('<a href="carrito.html">Carrito</a>');
    enlaces.push('<a href="pedidos.html">Mis pedidos</a>');
    enlaces.push('<span>Hola, ' + escaparHTML(usuario.nombre) + '</span>');
    enlaces.push('<a href="#" data-cerrar-sesion>Cerrar sesión</a>');
  }

  nav.innerHTML = enlaces.join('');

  const botonCerrar = nav.querySelector('[data-cerrar-sesion]');
  if (botonCerrar) {
    botonCerrar.addEventListener('click', (evento) => {
      evento.preventDefault();
      cerrarSesion(true);
    });
  }
}
