// Utilidades para los formularios de login y registro

// Muestra un mensaje de error debajo de un campo
function mostrarErrorCampo(id, mensaje) {
  const error = document.getElementById('error-' + id);
  const input = document.getElementById(id);

  if (error) {
    error.textContent = mensaje;
  }

  if (input) {
    input.classList.add('input-error');
  }
}

// Limpia el texto de los errores y el estado visual de los campos
function limpiarErrores(form) {
  if (!form) return;

  form.querySelectorAll('.error-campo').forEach((elemento) => {
    elemento.textContent = '';
  });

  form.querySelectorAll('.input-error').forEach((elemento) => {
    elemento.classList.remove('input-error');
  });
}

// Muestra la alerta general del formulario con el tipo indicado
function mostrarAlerta(mensaje, tipo) {
  const alerta = document.getElementById('alerta');
  if (!alerta) return;

  alerta.textContent = mensaje;
  alerta.classList.remove('oculto', 'alerta-error', 'alerta-exito');
  alerta.classList.add(tipo === 'exito' ? 'alerta-exito' : 'alerta-error');
}

// Revisa que el correo tenga un formato válido
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

// Activa los botones de ojo para mostrar u ocultar las contraseñas
function activarOjosPassword() {
  const botones = document.querySelectorAll('.boton-ojo');

  botones.forEach((boton) => {
    if (boton.dataset.activo === 'true') return;
    boton.dataset.activo = 'true';

    boton.addEventListener('click', (evento) => {
      evento.preventDefault();

      // El clic puede caer sobre el SVG, así que se busca el botón desde el objetivo
      const botonPresionado = evento.target.closest('.boton-ojo');
      if (!botonPresionado) return;

      const contenedor = botonPresionado.closest('.campo-entrada');
      const input = contenedor ? contenedor.querySelector('input') : null;
      if (!input) return;

      const mostrando = input.type === 'password';
      input.type = mostrando ? 'text' : 'password';
      botonPresionado.setAttribute('aria-label', mostrando ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });
  });
}

// Decide a qué página ir después de iniciar sesión
function destinoDespuesDeLogin(usuario) {
  const parametros = new URLSearchParams(window.location.search);
  const redireccion = parametros.get('redirect');

  if (redireccion && /^[A-Za-z0-9_-]+\.html$/.test(redireccion)) {
    return redireccion;
  }

  if (usuario && usuario.rol === 'admin') {
    return 'admin.html';
  }

  return 'index.html';
}
