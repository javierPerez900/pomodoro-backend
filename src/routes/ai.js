import { Router } from "express";
import { requestPomodoroConfig } from "../services/groq.js";

const router = Router();

router.post("/", async (req, res) => {
  const { prompt } = req.body ?? {};

  // Texto obligatorio y de tamaño razonable
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 500) {
    return res.status(400).json({ error: "Texto inválido." });
  }

  try {
    const content = await requestPomodoroConfig(prompt);
    if (!content) {
      return res
        .status(502)
        .json({ error: "La IA no devolvió una respuesta." });
    }

    res.json({ content });
  } catch (error) {
    console.error("Error con Groq:", error);
    res.status(500).json({ error: "No se pudo consultar la IA." });
  }
});

export default router;
