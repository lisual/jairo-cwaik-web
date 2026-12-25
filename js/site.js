import { daysSince, formatDays } from "./days.js";

const el = document.getElementById("dias");
if (el) {
  try {
    el.textContent = formatDays(daysSince(el.dataset.desde));
  } catch (error) {
    // Queda el valor de respaldo escrito en el HTML.
    console.warn("No se pudo calcular el contador de días:", error);
  }
}
