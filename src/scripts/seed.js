// Agrega productos de ejemplo a la base de datos. Uso: npm run seed
// (No es obligatorio: la primera vez que la API se conecta, crea la tabla y carga ejemplos sola).
import * as Product from "../models/product.model.js";
import { sql } from "../config/database.js";

if (!Product.usingDatabase) {
  console.error("Configurá la variable POSTGRES_URL en el .env antes de cargar los productos");
  process.exit(1);
}

const products = [
  { title: "Buzo canguro", price: 28000, stock: 12, category: "buzos", description: "Frisa, con capucha" },
  { title: "Medias deportivas", price: 4500, stock: 50, category: "accesorios", description: "Pack x3" },
];

try {
  for (const product of products) {
    const created = await Product.create({ ...product, createdAt: new Date().toISOString() });
    console.log(`Creado: ${created.title} (${created.id})`);
  }
  console.log("Carga terminada");
} catch (error) {
  console.error("Error al cargar los productos:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
