// Modelo de productos.
// Si está configurada la base de datos de Supabase usa PostgreSQL; si no, un almacenamiento
// en memoria para que la prueba funcione igual (los servicios no notan la diferencia).
import { databaseUrl } from "../config/database.js";

export const usingDatabase = Boolean(databaseUrl);

const store = usingDatabase
  ? await import("./supabase.store.js")
  : await import("./memory.store.js");

if (!usingDatabase) {
  console.warn("Supabase no configurado: se usan datos en memoria (modo de prueba)");
}

export const { findAll, findById, create, update, remove } = store;
