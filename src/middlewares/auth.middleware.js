import { verify } from "../utils/jwt.js";

// Exige el header Authorization: Bearer <token>
export const verifyToken = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  try {
    req.user = verify(token);
    next();
  } catch {
    return res.status(403).json({ error: "Token inválido o vencido" });
  }
};
