# Tienda en línea - Proyecto Final de Programación Web Full Stack (Docente: Luis Soto)

Tienda en línea con backend en Node.js, Express, MongoDB (Mongoose) y JWT, organizado con arquitectura MVC, y frontend en HTML, CSS y JavaScript. El sistema maneja dos roles: cliente y admin.

- **Cliente:** se registra, inicia sesión, explora el catálogo, agrega productos al carrito, realiza pedidos y consulta su historial.
- **Admin:** gestiona los productos (crear, editar y eliminar, con foto) y cambia el estado de los pedidos.

## Integrantes

| Integrante | Matrícula | Área |
| --- | --- | --- |
| Soleyni Sandoval | 2025-2059 | Área 1: Autenticación y usuarios |
| Yerenny Asencio  | 2025-1958 | Área 2: Productos y catálogo |
| Ronny Tobal | 2024-0106 | Área 3: Carrito y pedidos |
| Minerva Perez | 2025-1144 | Área 4: Panel de administración y documentación |

### Qué desarrolló cada área

| Área | Backend | Frontend |
| --- | --- | --- |
| 1. Autenticación y usuarios | Modelo `Usuario`, registro, login con JWT, bcryptjs, middlewares `verificarToken` y `verificarRol` | `login.html`, `registro.html`, manejo de sesión y navegación según el rol |
| 2. Productos y catálogo | Modelo `Producto`, CRUD de productos, subida de fotos con multer, búsqueda y filtro por categoría | `index.html` (catálogo con búsqueda y filtro) y `detalle.html` |
| 3. Carrito y pedidos | Modelo `Pedido`, creación de pedidos, descuento de stock, historial del cliente | `carrito.html` (con localStorage) y `pedidos.html` (mis pedidos) |
| 4. Panel de administración y documentación | `seed.js`, rutas de admin `GET /pedidos` y `PUT /pedidos/:id/estado` | `admin.html` (productos con foto y pedidos), README e informe |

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

## Datos de prueba (seed)

El script `backend/seed.js` deja la base de datos lista para probar la tienda. Se ejecuta con:

```bash
npm run seed
```

Qué hace:

- Se conecta a la base de datos con la variable `MONGODB_URI` del archivo `.env`.
- **Borra** los productos, usuarios y pedidos anteriores, para que al ejecutarlo varias veces no se dupliquen los datos.
- Crea 6 productos de prueba en 3 categorías (accesorios, audio y pantallas), todos con stock y foto.
- Crea un usuario administrador y un usuario cliente, con la contraseña encriptada con bcryptjs.
- Muestra un mensaje en la consola al terminar y cierra la conexión.

Las fotos de los productos de prueba están en `backend/uploads/` (`mouse.jpg`, `teclado.jpg`, `audifonos.jpg`, `bocina.jpg`, `monitor.jpg` y `webcam.jpg`).

Importante: ejecutar el seed vacía los pedidos y usuarios existentes. No debe usarse sobre una base de datos con información real.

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

| Método | Ruta | Descripción | Acceso |
| --- | --- | --- | --- |
| GET | `/productos` | Listar productos. Acepta los parámetros `buscar` (texto en el nombre) y `categoria`. | Público |
| GET | `/productos/:id` | Detalle de un producto. | Público |
| POST | `/productos` | Crear un producto con foto. | Admin |
| PUT | `/productos/:id` | Actualizar un producto (la foto es opcional). | Admin |
| DELETE | `/productos/:id` | Eliminar un producto. | Admin |

Ejemplo de búsqueda y filtro:

```
GET /productos?buscar=mouse&categoria=accesorios
```

Para crear o editar un producto, la petición se envía como `multipart/form-data` con los campos `nombre`, `descripcion`, `precio`, `categoria`, `stock` y la foto en el campo `imagen` (JPG, PNG, WEBP o GIF, máximo 5 MB). Las fotos se guardan en `backend/uploads/`, se sirven en `http://localhost:3000/uploads/