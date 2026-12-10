// Servicio de autenticación.
// El usuario habilitado se define en las variables de entorno (ADMIN_EMAIL / ADMIN_PASSWORD).
import { signToken } from "../utils/jwt.js";
import { HttpError } from "../utils/http-error.js";

const getAdminUser = () => ({
  id: "admin",
  email: process.env.ADMIN_EMAIL || "admin@talentotech.com",
  password: process.env.ADMIN_PASSWORD || "admin123",
});

export const login = ({ email, password } = {}) => {
  if (!email || !password) {
    throw new HttpError(400, "El correo y la contraseña son obligatorios");
  }

  const user = getAdminUser();
  if (email !== user.email || password !== user.password) {
    throw new HttpError(401, "Credenciales inválidas");
  }

  return signToken({ id: user.id, email: user.email });
};
