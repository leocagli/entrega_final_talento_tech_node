# Entrega final – Talento Tech · Node.js

API REST para administrar productos, hecha con **Node.js + Express**, con datos en **Firebase Firestore** y rutas protegidas con **JWT**. Incluye un **frontend** que explica la entrega y permite probar la API en vivo, y está desplegada en **Vercel**.

## 🌐 Página de la entrega

### 👉 [entrega-final-talento-tech-node.vercel.app](https://entrega-final-talento-tech-node.vercel.app)

La página explica el proyecto y tiene una demo en vivo conectada a la API.
Usuario de prueba: `admin@talentotech.com` / `admin123`

[![Página de la entrega](docs/pagina-inicio.png)](https://entrega-final-talento-tech-node.vercel.app)

<details>
<summary>Ver más capturas</summary>

**Arquitectura explicada en la página**

![Arquitectura](docs/pagina-arquitectura.png)

**Demo en vivo: login, productos y consola con cada request**

![Demo en vivo](docs/pagina-demo.png)

</details>

## Tecnologías

- Node.js (ES Modules) y Express 5
- Firebase Firestore
- jsonwebtoken (JWT)
- dotenv y cors

## Frontend

En la carpeta `public/` hay una página (HTML, CSS y JavaScript sin frameworks) que Express sirve en la raíz del sitio. Tiene dos partes:

1. **Explicación de la entrega:** qué incluye el proyecto, cómo está organizado en capas, la lista de endpoints y los códigos de respuesta.
2. **Demo en vivo:** se conecta a la API real del mismo dominio. Permite iniciar sesión, listar y filtrar productos, ver el detalle, crearlos, editarlos y borrarlos. Una consola al costado muestra cada request enviada y la respuesta del servidor con su código de estado (también se puede probar qué pasa sin token o con datos inválidos).

Como el frontend y la API se publican juntos, no hace falta configurar una URL aparte ni CORS.

## Estructura (arquitectura en capas)

```
index.js                      # arranque de la app, middlewares y montaje de rutas
public/                       # frontend: index.html, styles.css y app.js
src/
├── config/firebase.js        # conexión a Firestore
├── routes/                   # definición de endpoints
├── controllers/              # reciben la request y arman la respuesta
├── services/                 # lógica de negocio y validaciones
├── models/                   # acceso a datos: Firestore (o memoria si no está configurado)
├── middlewares/              # autenticación JWT, 404 y manejo de errores
├── utils/                    # helpers de JWT y errores HTTP
└── scripts/seed.js           # carga de productos de ejemplo
```

## Instalación

```bash
git clone https://github.com/leocagli/entrega_final_talento_tech_node.git
cd entrega_final_talento_tech_node
npm install
cp .env.example .env    # completar con tus datos de Firebase y una clave JWT
npm run seed            # (opcional) carga productos de ejemplo
npm run dev             # o: npm start
```

La página y la API quedan en `http://localhost:3000`.

### Modo demo sin Firebase

Si las variables `FIREBASE_*` no están cargadas, la API no falla: usa productos de ejemplo guardados en memoria y lo avisa en la consola y en `GET /api`. Sirve para probar todo sin base de datos, pero los cambios se pierden al reiniciar. Con las variables de Firebase configuradas, los datos se guardan en Firestore.

### Firebase

1. Crear un proyecto en la [consola de Firebase](https://console.firebase.google.com/).
2. Activar **Firestore Database**.
3. En *Configuración del proyecto → Tus apps* registrar una app web y copiar los datos al `.env`.
4. Los productos se guardan en la colección `products`.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (por defecto 3000) |
| `JWT_SECRET` | Clave para firmar los tokens |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `1h`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Usuario habilitado para el login |
| `FIREBASE_*` | Datos de la app web de Firebase |

## Endpoints

| Método | Ruta | Protegida | Descripción |
|---|---|---|---|
| GET | `/` | No | Frontend (explicación + demo) |
| GET | `/api` | No | Información de la API y base de datos en uso |
| GET | `/ping` | No | Prueba de vida (`pong`) |
| POST | `/auth/login` | No | Devuelve un token JWT |
| GET | `/api/products` | Sí | Lista productos (filtros `?category=` y `?maxPrice=`) |
| GET | `/api/products/:id` | Sí | Devuelve un producto |
| POST | `/api/products/create` | Sí | Crea un producto |
| PUT | `/api/products/:id` | Sí | Actualiza campos de un producto |
| DELETE | `/api/products/:id` | Sí | Elimina un producto |
| GET | `/api/categories` | Sí | Categorías con cantidad de productos |

Las rutas protegidas necesitan el header:

```
Authorization: Bearer <token>
```

### Ejemplos

**Login**

```http
POST /auth/login
Content-Type: application/json

{ "email": "admin@talentotech.com", "password": "admin123" }
```

Respuesta `200`: `{ "token": "eyJhbGciOi..." }`

**Crear producto**

```http
POST /api/products/create
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Remera básica", "price": 12000, "category": "remeras", "stock": 25 }
```

Campos: `title` (texto, obligatorio), `price` (número mayor a 0, obligatorio), `category` (texto, obligatorio), `stock` (entero ≥ 0, opcional), `description` (opcional).

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| 200 / 201 | Operación correcta / producto creado |
| 400 | Datos inválidos o JSON mal formado |
| 401 | Falta el token o las credenciales son incorrectas |
| 403 | Token inválido o vencido |
| 404 | Producto o ruta inexistente |
| 500 | Error del servidor (por ejemplo, falla de Firestore) |

## Deploy en Vercel

El proyecto está conectado a este repositorio: cada push a `main` se despliega solo en https://entrega-final-talento-tech-node.vercel.app

Para desplegarlo en otra cuenta:

1. Importar el repositorio en [vercel.com](https://vercel.com/new).
2. En *Settings → Environment Variables* cargar las mismas variables del `.env` (como mínimo `JWT_SECRET`; las de Firebase para usar Firestore).
3. Desplegar. El archivo `vercel.json` manda todas las rutas a `index.js`, que sirve tanto la API como el frontend.
