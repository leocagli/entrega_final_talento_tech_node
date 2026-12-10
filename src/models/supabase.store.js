// Almacenamiento en Supabase (PostgreSQL).
// La tabla "products" se crea sola la primera vez y se cargan productos de ejemplo.
import { sql } from "../config/database.js";

const sampleProducts = [
  { title: "Remera básica", price: 12000, stock: 25, category: "remeras", description: "Algodón 100%" },
  { title: "Jean recto", price: 35000, stock: 10, category: "pantalones", description: "Denim azul" },
  { title: "Zapatillas urbanas", price: 68000, stock: 8, category: "calzado", description: "Suela de goma" },
  { title: "Gorra", price: 9000, stock: 30, category: "accesorios", description: "Talle único" },
];

// Columnas que se pueden guardar (nombre en la API -> nombre en la tabla)
const columns = {
  title: "title",
  price: "price",
  category: "category",
  stock: "stock",
  description: "description",
  createdAt: "created_at",
  updatedAt: "updated_at",
};

const toColumns = (data) => {
  const row = {};
  for (const [key, column] of Object.entries(columns)) {
    if (data[key] !== undefined) row[column] = data[key];
  }
  return row;
};

// Convierte una fila de la tabla al formato que devuelve la API
const toProduct = (row) => ({
  id: row.id,
  title: row.title,
  price: Number(row.price),
  category: row.category,
  stock: row.stock,
  ...(row.description ? { description: row.description } : {}),
  createdAt: row.created_at?.toISOString?.() ?? row.created_at,
  ...(row.updated_at ? { updatedAt: row.updated_at.toISOString?.() ?? row.updated_at } : {}),
});

// Prepara la tabla una sola vez por instancia del servidor
let ready;
const ensureTable = () => {
  ready ??= (async () => {
    const [{ exists }] = await sql`select to_regclass('public.products') is not null as exists`;
    if (exists) return;

    await sql`
      create table if not exists products (
        id uuid primary key default gen_random_uuid(),
        title text not null,
        price numeric(12, 2) not null check (price > 0),
        category text not null,
        stock integer not null default 0 check (stock >= 0),
        description text,
        created_at timestamptz not null default now(),
        updated_at timestamptz
      )
    `;
    // Con RLS activado y sin políticas, la tabla no queda expuesta por la API pública de Supabase;
    // solo accede este servidor.
    await sql`alter table products enable row level security`;
    await sql`insert into products ${sql(sampleProducts)}`;
    console.log("Tabla products creada en Supabase con productos de ejemplo");
  })().catch((error) => {
    ready = undefined; // si falló, se reintenta en la próxima petición
    throw error;
  });
  return ready;
};

// Un id que no tiene formato uuid no puede existir en la tabla
const isUuid = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export const findAll = async () => {
  await ensureTable();
  const rows = await sql`select * from products order by created_at, title`;
  return rows.map(toProduct);
};

export const findById = async (id) => {
  if (!isUuid(id)) return null;
  await ensureTable();
  const [row] = await sql`select * from products where id = ${id}`;
  return row ? toProduct(row) : null;
};

export const create = async (data) => {
  await ensureTable();
  const [row] = await sql`insert into products ${sql(toColumns(data))} returning *`;
  return toProduct(row);
};

export const update = async (id, data) => {
  if (!isUuid(id)) return null;
  await ensureTable();
  const [row] = await sql`update products set ${sql(toColumns(data))} where id = ${id} returning *`;
  return row ? toProduct(row) : null;
};

export const remove = async (id) => {
  if (!isUuid(id)) return false;
  await ensureTable();
  const rows = await sql`delete from products where id = ${id} returning id`;
  return rows.length > 0;
};
