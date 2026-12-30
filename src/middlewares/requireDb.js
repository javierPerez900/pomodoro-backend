import { dbEnabled } from "../config/db.js";

// La base de datos debe estar configurada
export function requireDb(req, res, next) {
  if (!dbEnabled) {
    return res.status(503).json({ error: "Base de datos no disponible." });
  }
  next();
}
