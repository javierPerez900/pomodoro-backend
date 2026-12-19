import "dotenv/config";
import express from "express";
import cors from "cors";
import { Groq } from "groq-sdk";
import { POMODORO_SYSTEM_PROMPT } from "./pomodoroPrompt.js";

const app = express();
const PORT = process.env.PORT || 4000;

const groq = new Groq();

const allowedOrigins = [
  "http://localhost:3000",
  process.env.FRONTEND_URL, // dirección del frontend desplegado
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend funcionando" });
});

app.post("/api/pomodoro-ai", async (req, res) => {
  const { prompt } = req.body ?? {};

  // Protege tu cuota: texto obligatorio y de tamaño razonable
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 500) {
    return res.status(400).json({ error: "Texto inválido." });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: POMODORO_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
      max_completion_tokens: 2048,
      reasoning_effort: "medium",
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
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

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

export default app;
