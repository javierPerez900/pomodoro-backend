import { Router } from "express";
import { pool } from "../config/db.js";
import { withDevice } from "../middlewares/requireDevice.js";
import { isMinutes, isCycles, isId } from "../utils/validators.js";
import { sendDbError } from "../utils/errors.js";

const router = Router();

const MAX_PRESETS = 20;
const SOURCES = ["manual", "local", "groq"];

// Lista las configuraciones guardadas del dispositivo
router.get("/", withDevice, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name,
              focus_time AS focusTime,
              break_time AS breakTime,
              max_cycles AS maxCycles,
              long_break_time AS longBreakTime,
              source, explanation,
              created_at AS createdAt
         FROM presets
        WHERE device_id = ?
        ORDER BY created_at DESC`,
      [req.deviceId],
    );
    res.json({ presets: rows });
  } catch (error) {
    sendDbError(res, error);
  }
});

// Guarda una configuración nueva
router.post("/", withDevice, async (req, res) => {
  const {
    name,
    focusTime,
    breakTime,
    maxCycles,
    longBreakTime,
    source = "manual",
    explanation = null,
  } = req.body ?? {};

  const cleanName = typeof name === "string" ? name.trim() : "";

  if (
    !cleanName ||
    cleanName.length > 60 ||
    !isMinutes(focusTime) ||
    !isMinutes(breakTime) ||
    !isMinutes(longBreakTime) ||
    !isCycles(maxCycles) ||
    !SOURCES.includes(source)
  ) {
    return res.status(400).json({ error: "Datos de configuración inválidos." });
  }

  const cleanExplanation =
    typeof explanation === "string" && explanation.trim()
      ? explanation.trim().slice(0, 500)
      : null;

  try {
    const [[{ total }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM presets WHERE device_id = ?",
      [req.deviceId],
    );
    if (total >= MAX_PRESETS) {
      return res.status(409).json({
        error: `Máximo ${MAX_PRESETS} configuraciones guardadas.`,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO presets
         (device_id, name, focus_time, break_time, max_cycles,
          long_break_time, source, explanation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.deviceId,
        cleanName,
        focusTime,
        breakTime,
        maxCycles,
        longBreakTime,
        source,
        cleanExplanation,
      ],
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Ya tienes una configuración con ese nombre." });
    }
    sendDbError(res, error);
  }
});

// Borra una configuración (solo si es de este dispositivo)
router.delete("/:id", withDevice, async (req, res) => {
  const id = Number(req.params.id);
  if (!isId(id)) {
    return res.status(400).json({ error: "Identificador inválido." });
  }

  try {
    const [result] = await pool.query(
      "DELETE FROM presets WHERE id = ? AND device_id = ?",
      [id, req.deviceId],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Configuración no encontrada." });
    }
    res.json({ ok: true });
  } catch (error) {
    sendDbError(res, error);
  }
});

export default router;
