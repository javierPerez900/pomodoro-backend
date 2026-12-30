import { Router } from "express";
import { pool } from "../config/db.js";
import { withDevice } from "../middlewares/requireDevice.js";
import { sendDbError } from "../utils/errors.js";

const router = Router();

// Estadísticas (usa el procedimiento almacenado)
router.get("/", withDevice, async (req, res) => {
  try {
    const [results] = await pool.query("CALL sp_estadisticas(?)", [
      req.deviceId,
    ]);
    const totals = results[0][0]; // primer SELECT del procedimiento
    const days = results[1]; // segundo SELECT

    res.json({
      totalPomodoros: totals.total_pomodoros,
      totalFocusMinutes: totals.total_focus_minutes,
      last7Days: days.map((d) => ({
        day: d.day,
        pomodoros: d.pomodoros,
        focusMinutes: d.focus_minutes,
      })),
    });
  } catch (error) {
    sendDbError(res, error);
  }
});

export default router;
