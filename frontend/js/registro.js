// Lógica de la pantalla de registro

document.addEventListener('DOMContentLoaded', () => {
  if (estaLogueado()) {
    window.location.href = destinoDespuesDeLogin(obtenerUsuario());
    return;
  }

  const form = document.getElementById('form-registro');
  if (!form) return;

  const boton = document.getElementById('btn-enviar');
  const textoBoton = boton ? boton.querySelector('span') : null;
  const textoOriginal = textoBoton ? textoBoton.textContent : 'Crear cuenta';

  activarOjosPassword();

  function cambiarTextoBoton(texto) {
    if (textoBoton) {
      textoBoton.textContent = texto;
    } else if (boton) {
      boton.textContent = texto;
    }
  }

  function cambiarEstadoBoton(deshabilitado, texto) {
    if (boton) boton.disabled = deshabilitado;
    cambiarTextoBoton(texto);
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    limpiarErrores(form);

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmar = document.getElementById('confirmar').value;

    let valido = true;

    if (nombre.length < 2) {
      mostrarErrorCampo('nombre', 'El nombre debe tener al menos 2 caracteres');
      valido = false;
    }

    if (!email) {
      mostrarErrorCampo('email', 'El correo es obligatorio');
      valido = false;
    } else if (!emailValido(email)) {
      mostrarErrorCampo('email', 'Escribe un correo válido');
      valido = false;
    }

    if (password.length < 6) {
      mostrarErrorCampo('password', 'La contraseña debe tener al menos 6 caracteres');
      valido = false;
    }

    if (confirmar !== password) {
      mostrarErrorCampo('confirmar', 'Las contraseñas no coinciden');
      valido = false;
    }

    if (!valido) return;

    cambiarEstadoBoton(true, 'Creando cuenta...');

    try {
      const datos = await apiFetch('/auth/registro', {
        method: 'POST',
        body: { nombre, email, password },
      });

      guardarSesion(datos.token, datos.usuario);
      mostrarAlerta('Cuenta creada', 'exito');

      setTimeout(() => {
        window.location.href = destinoDespuesDeLogin(datos.usuario);
      }, 1000);
    } catch (error) {
      if (error.status === 409) {
        mostrarErrorCampo('email', error.message);
      } else {
        mostrarAlerta(error.message, 'error');
      }

      cambiarEstadoBoton(false, textoOriginal);
    }
  });
});
