import "dotenv/config";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";

import authRouter from "./src/routes/auth.routes.js";
import productsRouter from "./src/routes/products.routes.js";
import { getCategories } from "./src/controllers/products.controller.js";
import { verifyToken } from "./src/middlewares/auth.middleware.js";
import { notFound, errorHandler } from "./src/middlewares/error.middleware.js";
import { usingDatabase } from "./src/models/product.model.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());

// Página web (carpeta public): explica la entrega y permite probar la API en vivo
app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));

// Rutas públicas
app.get("/ping", (req, res) => {
  res.type("text/plain").send("pong");
});

app.get("/api", (req, res) => {
  res.json({
    mensaje: "API de productos - Entrega final Talento Tech",
    baseDeDatos: usingDatabase ? "supabase (postgresql)" : "memoria (modo de prueba)",
    rutas: {
      iniciarSesion: "POST /auth/login",
      ping: "GET /ping",
      listarProductos: "GET /api/products?category=&maxPrice=",
      categorias: "GET /api/categories",
      verProducto: "GET /api/products/:id",
      crearProducto: "POST /api/products/create",
      modificarProducto: "PUT /api/products/:id",
      eliminarProducto: "DELETE /api/products/:id",
    },
  });
});

app.use("/auth", authRouter);

// Rutas protegidas con JWT
app.use("/api/products", verifyToken, productsRouter);
app.get("/api/categories", verifyToken, getCategories);

// 404 y manejo centralizado de errores
app.use(notFound);
app.use(errorHandler);

// En Vercel se exporta la app como función serverless; en local se levanta el servidor
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

export default app;
