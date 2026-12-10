// Controladores: reciben la petición, llaman al servicio y arman la respuesta.
// Los errores se pasan a next() y los resuelve el middleware de errores.
import * as productsService from "../services/products.service.js";

export const getAll = async (req, res, next) => {
  try {
    const products = await productsService.getProducts(req.query);
    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const product = await productsService.getProductById(req.params.id);
    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const product = await productsService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const product = await productsService.updateProduct(req.params.id, req.body);
    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await productsService.deleteProduct(req.params.id);
    res.status(200).json({ mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await productsService.getCategories();
    res.status(200).json({ total: categories.length, categories });
  } catch (error) {
    next(error);
  }
};
