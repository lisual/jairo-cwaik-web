import { daysSince, formatDays } from "./days.js";
import { initMotion } from "./motion.js";

const el = document.getElementById("dias");
if (el) {
  try {
    el.textContent = formatDays(daysSince(el.dataset.desde));
  } catch (error) {
    // Queda el valor de respaldo escrito en el HTML.
    console.warn("No se pudo calcular el contador de días:", error);
  }
}

try {
  initMotion();
} catch (error) {
  document.documentElement.classList.remove("js");
  console.warn("No se pudo iniciar el movimiento:", error);
}
