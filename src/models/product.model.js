// Modelo de productos.
// Si están las variables de Firebase usa Firestore; si no, un almacenamiento en memoria
// para que la prueba funcione igual (los servicios no notan la diferencia).
import "dotenv/config";

export const usingFirestore = Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_API_KEY);

const store = usingFirestore
  ? await import("./firestore.store.js")
  : await import("./memory.store.js");

if (!usingFirestore) {
  console.warn("Firebase no configurado: se usan datos en memoria (modo de prueba)");
}

export const { findAll, findById, create, update, remove } = store;
