export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isMinutes = (n) =>
  typeof n === "number" && Number.isFinite(n) && n > 0 && n <= 999;
export const isCycles = (n) => Number.isInteger(n) && n > 0 && n <= 100;
export const isId = (n) => Number.isInteger(n) && n > 0;
