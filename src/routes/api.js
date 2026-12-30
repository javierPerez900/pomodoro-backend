import { Router } from "express";
import healthRoutes from "./health.js";
import aiRoutes from "./ai.js";
import presetsRoutes from "./presets.js";
import sessionsRoutes from "./sessions.js";
import statsRoutes from "./stats.js";

const router = Router();

router.use(healthRoutes); //              /api/health, /api/db-health
router.use("/pomodoro-ai", aiRoutes);
router.use("/presets", presetsRoutes);
router.use("/sessions", sessionsRoutes);
router.use("/stats", statsRoutes);

export default router;
