// Carga productos de ejemplo en Firestore. Uso: npm run seed
import * as Product from "../models/product.model.js";

if (!Product.usingFirestore) {
  console.error("Configurá las variables FIREBASE_* en el .env antes de cargar los productos");
  process.exit(1);
}

const sampleProducts = [
  { title: "Remera básica", price: 12000, stock: 25, category: "remeras", description: "Algodón 100%" },
  { title: "Jean recto", price: 35000, stock: 10, category: "pantalones", description: "Denim azul" },
  { title: "Zapatillas urbanas", price: 68000, stock: 8, category: "calzado", description: "Suela de goma" },
  { title: "Gorra", price: 9000, stock: 30, category: "accesorios", description: "Talle único" },
];

try {
  for (const product of sampleProducts) {
    const created = await Product.create({ ...product, createdAt: new Date().toISOString() });
    console.log(`Creado: ${created.title} (${created.id})`);
  }
  console.log("Carga terminada");
  process.exit(0);
} catch (error) {
  console.error("Error al cargar los productos:", error.message);
  process.exit(1);
}
