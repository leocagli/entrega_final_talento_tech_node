import "dotenv/config";
import express from "express";
import cors from "cors";

import authRouter from "./src/routes/auth.routes.js";
import productsRouter from "./src/routes/products.routes.js";
import { getCategories } from "./src/controllers/products.controller.js";
import { verifyToken } from "./src/middlewares/auth.middleware.js";
import { notFound, errorHandler } from "./src/middlewares/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas públicas
app.get("/", (req, res) => {
  res.json({
    message: "API de productos - Entrega final Talento Tech",
    endpoints: {
      login: "POST /auth/login",
      ping: "GET /ping",
      products: "GET /api/products?category=&maxPrice=",
      categories: "GET /api/categories",
      productById: "GET /api/products/:id",
      create: "POST /api/products/create",
      update: "PUT /api/products/:id",
      remove: "DELETE /api/products/:id",
    },
  });
});

app.get("/ping", (req, res) => {
  res.type("text/plain").send("pong");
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
