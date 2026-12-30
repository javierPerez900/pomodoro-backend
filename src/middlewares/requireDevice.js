import { requireDb } from "./requireDb.js";
import { UUID_REGEX } from "../utils/validators.js";

// Exige un identificador de dispositivo válido (UUID)
export function requireDevice(req, res, next) {
  const deviceId = req.get("X-Device-Id");
  if (!deviceId || !UUID_REGEX.test(deviceId)) {
    return res
      .status(400)
      .json({ error: "Identificador de dispositivo inválido." });
  }
  req.deviceId = deviceId;
  next();
}

export const withDevice = [requireDb, requireDevice];
