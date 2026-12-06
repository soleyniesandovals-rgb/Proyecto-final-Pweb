# Tienda en línea - Proyecto Final de Programación Web Full Stack (Docente: Luis Soto)

Tienda en línea con backend en Node.js, Express, MongoDB (Mongoose) y JWT, organizado con arquitectura MVC, y frontend en HTML, CSS y JavaScript. El sistema maneja dos roles: cliente y admin.

## Integrantes

| Integrante | Matrícula | Área |
| --- | --- | --- |
| Soleyni Sandoval | 2025-2059 | Área 1: Autenticación y usuarios |
| Yerenny Asencio  | 2025-1958 | Área 2: Productos y catálogo |
| Ronny Tobal | 2024-0106 | Área 3: Carrito y pedidos |
| Minerva Perez | 2025-1144 | Área 4: Panel de administración y documentación |

## Requisitos previos

- Node.js instalado (versión 18 o superior recomendada).
- Una base de datos MongoDB, ya sea local o en MongoDB Atlas.

## Instalación y ejecución

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/soleyniesandovals-rgb/Proyecto-final-Pweb.git
   ```

2. Entrar a la carpeta del proyecto:

   ```bash
   cd Proyecto-final-Pweb
   ```

3. Entrar a la carpeta del backend:

   ```bash
   cd backend
   ```

4. Instalar las dependencias:

   ```bash
   npm install
   ```

5. Crear el archivo `.env` a partir de `.env.example` y llenar los valores:

   ```bash
   cp .env.example .env
   ```

   En Windows (PowerShell) se puede usar:

   ```powershell
   Copy-Item .env.example .env
   ```

   Luego editar `.env` con los valores correspondientes (ver la sección de variables de entorno).

6. Cargar los datos iniciales (usuarios de prueba, productos, etc.):

   ```bash
   npm run seed
   ```

7. Iniciar el servidor en modo desarrollo:

   ```bash
   npm run dev
   ```

   El servidor queda disponible en `http://localhost:3000`.

8. Abrir el frontend:

   - Con el backend corriendo, abrir la carpeta `frontend` en Visual Studio Code.
   - Abrir `frontend/index.html` con la extensión Live Server (clic derecho, Open with Live Server).
   - El frontend se comunica con el backend en `http://localhost:3000`.

## Variables de entorno

El archivo `.env` se crea dentro de la carpeta `backend`.

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb+srv://usuario:clave@cluster.mongodb.net/tienda` | Cadena de conexión a la base de datos MongoDB (local o Atlas). |
| `PORT` | `3000` | Puerto en el que se ejecuta el servidor Express. |
| `JWT_SECRET` | `una frase larga y secreta` | Clave secreta usada para firmar y verificar los tokens JWT. |

El archivo `.env` nunca se sube a GitHub. Solo se versiona `.env.example` como plantilla; el `.gitignore` excluye `.env` y `.env.*`.

## Credenciales de prueba

| Rol | Email | Contraseña |
| --- | --- | --- |
| Admin | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

Estos usuarios se crean al ejecutar npm run seed. Antes de ejecutarlo no existen.

## Endpoints

### Autenticación

| Método | Ruta | Descripción | Acceso |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Registrar un cliente. Devuelve token y usuario. | Público |
| POST | `/auth/login` | Iniciar sesión. Devuelve token y usuario. | Público |
| GET | `/auth/perfil` | Datos del usuario autenticado. | Requiere token |

### Productos

Pendiente.

### Pedidos

Pendiente.

## Códigos de respuesta usados en autenticación

| Código | Significado |
| --- | --- |
| 200 | OK. La solicitud se procesó correctamente (por ejemplo, login exitoso o perfil obtenido). |
| 201 | Created. El recurso se creó correctamente (por ejemplo, registro de usuario). |
| 400 | Bad Request. Los datos enviados son inválidos o faltan campos obligatorios. |
| 401 | Unauthorized. No se envió el token, o el token es inválido o expiró, o las credenciales son incorrectas. |
| 403 | Forbidden. El usuario está autenticado pero no tiene el rol necesario para la acción. |
| 409 | Conflict. Ya existe un recurso con esos datos (por ejemplo, un email ya registrado). |

## Guía para el equipo

### Proteger rutas

Los middlewares `verificarToken` y `verificarRol` se encuentran en `backend/middlewares/authMiddleware.js`.

- `verificarToken` valida el token JWT enviado en el encabezado `Authorization: Bearer <token>` y coloca los datos del usuario en `req.usuario`.
- `verificarRol('admin')` o `verificarRol('cliente')` restringe el acceso según el rol del usuario autenticado.

`req.usuario` tiene la forma `{ id, rol, nombre }`.

Ejemplo de una ruta solo para admin:

```js
const express = require('express');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

const router = express.Router();

// Solo usuarios con rol admin
router.get('/admin', verificarToken, verificarRol('admin'), (req, res) => {
  res.json({ mensaje: `Bienvenido administrador ${req.usuario.nombre}` });
});

module.exports = router;
```

Ejemplo de una ruta solo para cliente:

```js
const express = require('express');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

const router = express.Router();

// Solo usuarios con rol cliente
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), (req, res) => {
  res.json({ mensaje: `Pedidos del usuario ${req.usuario.id}` });
});

module.exports = router;
```

### Contraseñas en el seed

Importante: el modelo `Usuario` NO encripta la contraseña automáticamente. Al crear usuarios desde `seed.js` hay que encriptarla manualmente con `bcrypt` antes de guardar:

```js
const bcrypt = require('bcryptjs');

const passwordEncriptada = await bcrypt.hash('clave', 10);
```

## Estructura del proyecto

```text
Proyecto-final-Pweb/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middlewares/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── Usuario.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── uploads/
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   ├── package-lock.json
│   └── seed.js (pendiente, área 4)
└── frontend/
    ├── css/
    │   └── auth.css
    ├── img/
    │   └── fondo.jpg
    ├── js/
    │   ├── api.js
    │   ├── auth.js
    │   ├── formulario.js
    │   ├── login.js
    │   └── registro.js
    ├── index.html
    ├── login.html
    └── registro.html
```
