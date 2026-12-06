// Lógica de la pantalla de inicio de sesión

document.addEventListener('DOMContentLoaded', () => {
  if (estaLogueado()) {
    window.location.href = destinoDespuesDeLogin(obtenerUsuario());
    return;
  }

  const form = document.getElementById('form-login');
  if (!form) return;

  const boton = document.getElementById('btn-enviar');
  const textoBoton = boton ? boton.querySelector('span') : null;
  const textoOriginal = textoBoton ? textoBoton.textContent : 'Iniciar sesión';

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

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    let valido = true;

    if (!email) {
      mostrarErrorCampo('email', 'El correo es obligatorio');
      valido = false;
    } else if (!emailValido(email)) {
      mostrarErrorCampo('email', 'Escribe un correo válido');
      valido = false;
    }

    if (!password) {
      mostrarErrorCampo('password', 'La contraseña es obligatoria');
      valido = false;
    }

    if (!valido) return;

    cambiarEstadoBoton(true, 'Entrando...');

    try {
      const datos = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      guardarSesion(datos.token, datos.usuario);
      window.location.href = destinoDespuesDeLogin(datos.usuario);
    } catch (error) {
      mostrarAlerta(error.message, 'error');
      cambiarEstadoBoton(false, textoOriginal);
    }
  });
});
