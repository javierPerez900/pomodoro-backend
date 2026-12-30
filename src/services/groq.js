import { Groq } from "groq-sdk";
import { env } from "../config/env.js";
import { POMODORO_SYSTEM_PROMPT } from "../prompts/pomodoroPrompt.js";

// Si falta GROQ_API_KEY, el servidor falla al arrancar con un mensaje claro
const groq = new Groq({ apiKey: env.groqApiKey });

// Devuelve el texto JSON que genera la IA, o null si no hubo respuesta
export async function requestPomodoroConfig(userText) {
  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      { role: "system", content: POMODORO_SYSTEM_PROMPT },
      { role: "user", content: userText },
    ],
    temperature: 0.2,
    max_completion_tokens: 2048,
    reasoning_effort: "medium",
    response_format: { type: "json_object" },
  });

  return completion.choices[0]?.message?.content ?? null;
}
