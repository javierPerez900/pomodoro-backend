import { Router } from "express";
import { pool } from "../config/db.js";
import { withDevice } from "../middlewares/requireDevice.js";
import { isMinutes, isId } from "../utils/validators.js";
import { sendDbError } from "../utils/errors.js";

const router = Router();

// Registra un pomodoro completado (usando un procedimiento almacenado)
router.post("/", withDevice, async (req, res) => {
  const { presetId = null, focusMinutes } = req.body ?? {};

  if (!isMinutes(focusMinutes) || (presetId !== null && !isId(presetId))) {
    return res.status(400).json({ error: "Datos de sesión inválidos." });
  }

  try {
    // El preset, si se indica, debe ser de este mismo dispositivo
    if (presetId !== null) {
      const [owned] = await pool.query(
        "SELECT id FROM presets WHERE id = ? AND device_id = ?",
        [presetId, req.deviceId],
      );
      if (owned.length === 0) {
        return res.status(400).json({ error: "Configuración inexistente." });
      }
    }

    const [results] = await pool.query("CALL sp_registrar_sesion(?, ?, ?)", [
      req.deviceId,
      presetId,
      focusMinutes,
    ]);
    // results[0] = filas del SELECT del procedimiento
    res.status(201).json({ sessionId: results[0][0].session_id });
  } catch (error) {
    // 45000 = error lanzado con SIGNAL dentro del procedimiento
    if (error.sqlState === "45000") {
      return res.status(400).json({ error: error.sqlMessage });
    }
    sendDbError(res, error);
  }
});

// Las 10 sesiones más recientes
router.get("/recent", withDevice, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id,
              focus_minutes AS focusMinutes,
              completed_at AS completedAt
         FROM sessions
        WHERE device_id = ?
        ORDER BY completed_at DESC, id DESC
        LIMIT 10`,
      [req.deviceId],
    );
    res.json({ sessions: rows });
  } catch (error) {
    sendDbError(res, error);
  }
});

export default router;
