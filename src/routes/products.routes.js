import { Router } from "express";
import * as controller from "../controllers/products.controller.js";

const router = Router();

// Todas estas rutas están montadas en /api/products y protegidas con JWT
router.get("/", controller.getAll);
router.post("/create", controller.create); // la ruta de creación va antes de "/:id"
router.get("/:id", controller.getById);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;
