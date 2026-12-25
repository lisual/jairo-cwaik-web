const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Fecha calendario (año, mes, día) de un instante en una zona horaria.
 * @param {Date} instant
 * @param {string} timeZone
 * @returns {number} milisegundos UTC de la medianoche de ese día calendario
 */
function calendarDayUtc(instant, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(get("year"), get("month") - 1, get("day"));
}

/**
 * Días calendario transcurridos desde `startIso` (día 0) hasta `now`,
 * medidos en la zona horaria indicada. Nunca devuelve un número negativo.
 * @param {string} startIso fecha "AAAA-MM-DD"
 * @param {Date} [now]
 * @param {string} [timeZone]
 * @returns {number}
 */
export function daysSince(startIso, now = new Date(), timeZone = "America/Argentina/Buenos_Aires") {
  const match = ISO_DATE.exec(String(startIso));
  if (!match) throw new RangeError(`Fecha inválida: "${startIso}". Se espera AAAA-MM-DD.`);
  const [, y, m, d] = match.map(Number);
  const start = Date.UTC(y, m - 1, d);
  const probe = new Date(start);
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) {
    throw new RangeError(`Fecha inexistente: "${startIso}".`);
  }
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new RangeError("`now` debe ser una fecha válida.");
  }
  const today = calendarDayUtc(now, timeZone);
  return Math.max(0, Math.round((today - start) / MS_PER_DAY));
}

/** Formato argentino con punto de miles: 2138 -> "2.138". */
export function formatDays(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
