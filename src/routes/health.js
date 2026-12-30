import { Router } from "express";
import { pool } from "../config/db.js";
import { requireDb } from "../middlewares/requireDb.js";
import { sendDbError } from "../utils/errors.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ ok: true, message: "Backend funcionando" });
});

// Comprueba que la conexión con MySQL funciona
router.get("/db-health", requireDb, async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, message: "Conexión con MySQL correcta" });
  } catch (error) {
    sendDbError(res, error);
  }
});

export default router;
