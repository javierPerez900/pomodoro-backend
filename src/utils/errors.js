export function sendDbError(res, error) {
  console.error("Error de base de datos:", error);
  res.status(500).json({ error: "Error en la base de datos." });
}
