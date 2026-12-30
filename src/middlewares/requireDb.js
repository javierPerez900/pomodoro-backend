import { dbEnabled } from "../config/db.js";

export function requireDb(req, res, next) {
  if (!dbEnabled) {
    return res.status(503).json({ error: "Base de datos no disponible." });
  }
  next();
}
