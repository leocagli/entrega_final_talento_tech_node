// Conexión a la base de datos PostgreSQL de Supabase.
// Al instalar Supabase desde el Marketplace de Vercel, la variable POSTGRES_URL se carga sola.
import "dotenv/config";
import postgres from "postgres";

export const databaseUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL || "";

const createClient = () => {
  // Se quitan los parámetros extra de la URL (por ejemplo ?sslmode=require&supa=...)
  // y la conexión segura se configura acá.
  const url = new URL(databaseUrl);
  const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
  url.search = "";

  return postgres(url.toString(), {
    ssl: isLocal ? false : { rejectUnauthorized: false },
    prepare: false, // necesario con el pooler de Supabase en funciones sin servidor
    max: 1, // en Vercel cada función usa una sola conexión
    idle_timeout: 20,
    onnotice: () => {}, // evita mensajes como "la tabla ya existe" en la consola
  });
};

export const sql = databaseUrl ? createClient() : null;
