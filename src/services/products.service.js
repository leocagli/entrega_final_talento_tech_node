// Capa de servicios: lógica de negocio y validaciones
import * as Product from "../models/product.model.js";
import { HttpError } from "../utils/http-error.js";

// Valida y normaliza los datos de un producto.
// partial = true se usa en las actualizaciones (no exige todos los campos).
const buildProductData = (body = {}, { partial = false } = {}) => {
  const { title, price, stock, category, description } = body;
  const data = {};

  if (title !== undefined || !partial) {
    if (typeof title !== "string" || !title.trim()) {
      throw new HttpError(400, "El campo 'title' es obligatorio y debe ser texto");
    }
    data.title = title.trim();
  }

  if (price !== undefined || !partial) {
    const value = Number(price);
    if (price === null || price === "" || Number.isNaN(value) || value <= 0) {
      throw new HttpError(400, "El campo 'price' es obligatorio y debe ser un número mayor a 0");
    }
    data.price = value;
  }

  if (category !== undefined || !partial) {
    if (typeof category !== "string" || !category.trim()) {
      throw new HttpError(400, "El campo 'category' es obligatorio y debe ser texto");
    }
    data.category = category.trim().toLowerCase();
  }

  if (stock !== undefined) {
    const value = Number(stock);
    if (!Number.isInteger(value) || value < 0) {
      throw new HttpError(400, "El campo 'stock' debe ser un entero mayor o igual a 0");
    }
    data.stock = value;
  } else if (!partial) {
    data.stock = 0;
  }

  if (description !== undefined) {
    data.description = String(description).trim();
  }

  if (partial && Object.keys(data).length === 0) {
    throw new HttpError(400, "No se enviaron campos para actualizar");
  }

  return data;
};

// Lista productos con filtros opcionales: ?category=remeras&maxPrice=5000
export const getProducts = async ({ category, maxPrice } = {}) => {
  let products = await Product.findAll();

  if (category) {
    const wanted = String(category).toLowerCase();
    products = products.filter((p) => p.category === wanted);
  }
  if (maxPrice !== undefined) {
    const max = Number(maxPrice);
    if (Number.isNaN(max)) throw new HttpError(400, "maxPrice debe ser un número");
    products = products.filter((p) => p.price <= max);
  }

  return products;
};

export const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, `No existe un producto con id ${id}`);
  return product;
};

export const createProduct = async (body) => {
  const data = buildProductData(body);
  return Product.create({ ...data, createdAt: new Date().toISOString() });
};

export const updateProduct = async (id, body) => {
  const data = buildProductData(body, { partial: true });
  const updated = await Product.update(id, { ...data, updatedAt: new Date().toISOString() });
  if (!updated) throw new HttpError(404, `No existe un producto con id ${id}`);
  return updated;
};

export const deleteProduct = async (id) => {
  const deleted = await Product.remove(id);
  if (!deleted) throw new HttpError(404, `No existe un producto con id ${id}`);
};

// Devuelve las categorías existentes con la cantidad de productos de cada una
export const getCategories = async () => {
  const products = await Product.findAll();
  const counts = {};
  products.forEach(({ category }) => {
    counts[category] = (counts[category] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([category, totalProducts]) => ({ category, totalProducts }))
    .sort((a, b) => a.category.localeCompare(b.category));
};
