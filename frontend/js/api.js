// Cliente HTTP para comunicarse con el backend

const API_URL = 'http://localhost:3000';

// Realiza una petición al backend y devuelve la respuesta en JSON
async function apiFetch(ruta, opciones = {}) {
  const configuracion = Object.assign({}, opciones);
  const encabezados = new Headers(configuracion.headers || {});
  const token = obtenerToken();

  if (token) {
    encabezados.set('Authorization', 'Bearer ' + token);
  }

  const esFormData = typeof FormData !== 'undefined' && configuracion.body instanceof FormData;

  if (configuracion.body && typeof configuracion.body === 'object' && !esFormData) {
    configuracion.body = JSON.stringify(configuracion.body);

    if (!encabezados.has('Content-Type')) {
      encabezados.set('Content-Type', 'application/json');
    }
  }

  configuracion.headers = encabezados;

  let respuesta;

  try {
    respuesta = await fetch(API_URL + ruta, configuracion);
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor');
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      cerrarSesion(true);
    }

    let datos = null;

    try {
      datos = await respuesta.json();
    } catch (error) {
      datos = null;
    }

    const mensaje = datos && datos.mensaje ? datos.mensaje : 'Error en la solicitud';
    const error = new Error(mensaje);
    error.status = respuesta.status;
    throw error;
  }

  if (respuesta.status === 204) return null;

  const texto = await respuesta.text();
  if (!texto) return null;

  return JSON.parse(texto);
}
