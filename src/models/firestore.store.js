// Capa de datos: único lugar que habla con Firestore
import { db } from "../config/firebase.js";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

const productsRef = collection(db, "products");

const toProduct = (snapshot) => ({ id: snapshot.id, ...snapshot.data() });

export const findAll = async () => {
  const snapshot = await getDocs(productsRef);
  return snapshot.docs.map(toProduct);
};

export const findById = async (id) => {
  const snapshot = await getDoc(doc(productsRef, id));
  return snapshot.exists() ? toProduct(snapshot) : null;
};

export const create = async (data) => {
  const docRef = await addDoc(productsRef, data);
  return { id: docRef.id, ...data };
};

export const update = async (id, data) => {
  const ref = doc(productsRef, id);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return null;
  await updateDoc(ref, data);
  return { ...toProduct(snapshot), ...data };
};

export const remove = async (id) => {
  const ref = doc(productsRef, id);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return false;
  await deleteDoc(ref);
  return true;
};
