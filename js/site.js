import { daysSince, formatDays } from "./days.js";
import { initFrames, initMotion, initPausa } from "./motion.js";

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
  initFrames();
} catch (error) {
  // Sin carga diferida: se piden todos los videos.
  document.querySelectorAll("iframe[data-src]").forEach((f) => f.setAttribute("src", f.dataset.src));
  console.warn("No se pudo diferir la carga de videos:", error);
}

try {
  initPausa();
  initMotion();
} catch (error) {
  document.documentElement.classList.remove("js");
  console.warn("No se pudo iniciar el movimiento:", error);
}
