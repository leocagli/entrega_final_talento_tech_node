// Almacenamiento en memoria: se usa solo si Firebase no está configurado.
// Sirve para probar la API sin base de datos; los datos se pierden al reiniciar.
import { randomUUID } from "node:crypto";

let products = [
  { id: "demo-1", title: "Remera básica", price: 12000, stock: 25, category: "remeras" },
  { id: "demo-2", title: "Jean recto", price: 35000, stock: 10, category: "pantalones" },
  { id: "demo-3", title: "Zapatillas urbanas", price: 68000, stock: 8, category: "calzado" },
  { id: "demo-4", title: "Gorra", price: 9000, stock: 30, category: "accesorios" },
];

export const findAll = async () => products.map((p) => ({ ...p }));

export const findById = async (id) => {
  const product = products.find((p) => p.id === id);
  return product ? { ...product } : null;
};

export const create = async (data) => {
  const product = { id: randomUUID(), ...data };
  products.push(product);
  return { ...product };
};

export const update = async (id, data) => {
  const product = products.find((p) => p.id === id);
  if (!product) return null;
  Object.assign(product, data);
  return { ...product };
};

export const remove = async (id) => {
  const before = products.length;
  products = products.filter((p) => p.id !== id);
  return products.length < before;
};
