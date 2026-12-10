# Entrega final – Talento Tech · Node.js

API REST para administrar productos, hecha con **Node.js y Express**, con los datos guardados en **Firebase Firestore** y las rutas protegidas con **tokens JWT**. Incluye una **página web** que explica la entrega y permite probar la API en vivo, y está publicada en **Vercel**.

## 🌐 Página de la entrega

### 👉 [entrega-final-talento-tech-node.vercel.app](https://entrega-final-talento-tech-node.vercel.app)

La página explica el proyecto y tiene una prueba en vivo conectada a la API.
Usuario de prueba: `admin@talentotech.com` / contraseña `admin123`

[![Página de la entrega](docs/pagina-inicio.png)](https://entrega-final-talento-tech-node.vercel.app)

<details>
<summary>Ver más capturas</summary>

**Arquitectura explicada en la página**

![Arquitectura](docs/pagina-arquitectura.png)

**Prueba en vivo: inicio de sesión, productos y panel con cada petición**

![Prueba en vivo](docs/pagina-demo.png)

</details>

## Tecnologías

- Node.js (módulos ES) y Express 5
- Firebase Firestore
- jsonwebtoken (JWT)
- dotenv y cors

## Página web

En la carpeta `public/` hay una página (HTML, CSS y JavaScript, sin frameworks) que Express muestra en la raíz del sitio. Tiene dos partes:

1. **Explicación de la entrega:** qué incluye el proyecto, cómo está organizado en capas, la lista de rutas de la API y los códigos de respuesta.
2. **Prueba en vivo:** usa la API real del mismo sitio. Permite iniciar sesión, listar y filtrar productos, ver el detalle, crearlos, modificarlos y borrarlos. Un panel al costado muestra cada petición enviada y la respuesta del servidor con su código. También se puede probar qué pasa sin token o con datos inválidos.

Como la página y la API se publican juntas, no hace falta configurar otra dirección ni permisos de CORS.

## Estructura (arquitectura en capas)

```
index.js                      # arranque de la app, middlewares y rutas
public/                       # página web: index.html, styles.css y app.js
src/
├── config/firebase.js        # conexión a Firestore
├── routes/                   # definición de las rutas de la API
├── controllers/              # reciben la petición y arman la respuesta
├── services/                 # lógica de negocio y validaciones
├── models/                   # acceso a los datos: Firestore (o memoria si no está configurado)
├── middlewares/              # verificación del token, rutas inexistentes y manejo de errores
├── utils/                    # funciones de ayuda para JWT y errores HTTP
└── scripts/seed.js           # carga de productos de ejemplo en Firestore
```

## Instalación

```bash
git clone https://github.com/leocagli/entrega_final_talento_tech_node.git
cd entrega_final_talento_tech_node
npm install
cp .env.example .env    # completar con los datos de Firebase y una clave para JWT
npm run seed            # (opcional) carga productos de ejemplo en Firestore
npm run dev             # o: npm start
```

La página y la API quedan en `http://localhost:3000`.

### Modo de prueba sin Firebase

Si las variables `FIREBASE_*` no están cargadas, la API no falla: usa productos de ejemplo guardados en memoria y lo avisa en la consola y en `GET /api`. Sirve para probar todo sin base de datos, pero los cambios se pierden al reiniciar. Con las variables de Firebase configuradas, los datos se guardan en Firestore.

### Firebase

1. Crear un proyecto en la [consola de Firebase](https://console.firebase.google.com/).
2. Activar **Firestore Database**.
3. En *Configuración del proyecto → Tus apps*, registrar una app web y copiar sus datos al `.env`.
4. Los productos se guardan en la colección `products`.

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto local (por defecto 3000) |
| `JWT_SECRET` | Clave para firmar los tokens |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `1h`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Correo y contraseña del usuario habilitado |
| `FIREBASE_*` | Datos de la app web de Firebase |

## Rutas de la API

| Método | Ruta | ¿Pide token? | Qué hace |
|---|---|---|---|
| GET | `/` | No | Página web (explicación y prueba en vivo) |
| GET | `/api` | No | Información de la API y base de datos en uso |
| GET | `/ping` | No | Prueba de que el servidor responde (`pong`) |
| POST | `/auth/login` | No | Inicia sesión y devuelve un token JWT |
| GET | `/api/products` | Sí | Lista productos (filtros `?category=` y `?maxPrice=`) |
| GET | `/api/products/:id` | Sí | Devuelve un producto |
| POST | `/api/products/create` | Sí | Crea un producto |
| PUT | `/api/products/:id` | Sí | Modifica campos de un producto |
| DELETE | `/api/products/:id` | Sí | Elimina un producto |
| GET | `/api/categories` | Sí | Categorías con su cantidad de productos |

Las rutas protegidas necesitan este encabezado:

```
Authorization: Bearer <token>
```

### Ejemplos

**Iniciar sesión**

```http
POST /auth/login
Content-Type: application/json

{ "email": "admin@talentotech.com", "password": "admin123" }
```

Respuesta `200`: `{ "token": "eyJhbGciOi..." }`

**Crear un producto**

```http
POST /api/products/create
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Remera básica", "price": 12000, "category": "remeras", "stock": 25 }
```

Campos (con los mismos nombres que el ejemplo del curso):

| Campo | Qué es | Reglas |
|---|---|---|
| `title` | Nombre del producto | Texto, obligatorio |
| `price` | Precio | Número mayor a 0, obligatorio |
| `category` | Categoría | Texto, obligatorio (se guarda en minúsculas) |
| `stock` | Unidades disponibles | Entero mayor o igual a 0, opcional |
| `description` | Descripción | Texto, opcional |

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| 200 / 201 | Todo salió bien / se creó el producto |
| 400 | Faltan datos, son inválidos o el JSON está mal formado |
| 401 | No se envió el token o el correo y la contraseña no coinciden |
| 403 | El token es inválido o ya venció |
| 404 | El producto o la ruta no existen |
| 500 | Error del servidor (por ejemplo, una falla de Firestore) |

## Publicación en Vercel

El proyecto está conectado a este repositorio: cada cambio que se sube a la rama `main` se publica solo en https://entrega-final-talento-tech-node.vercel.app

Para publicarlo en otra cuenta:

1. Importar el repositorio en [vercel.com](https://vercel.com/new).
2. En *Settings → Environment Variables*, cargar las mismas variables del `.env` (como mínimo `JWT_SECRET`, y las de Firebase para usar Firestore).
3. Publicar. El archivo `vercel.json` manda todas las rutas a `index.js`, que sirve tanto la API como la página.
