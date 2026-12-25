// Movimiento de la página: aparición al hacer scroll, conteo de cifras, carga
// diferida de los videos y botón de pausa. Todo es mejora progresiva: sin JS, o
// con "reducir movimiento", el contenido se ve completo y quieto.

const REVEAL = ".block__head, .card, .timeline > li, .reel, .ep, .story__part, .races li, .quote, .edu > div, .stat, .clients, .spinoff, .bio";
const RED_DE_SEGURIDAD_MS = 4000;

/** Valor intermedio del conteo, con desaceleración al final. `t` va de 0 a 1. */
export function countAt(target, t) {
  if (!Number.isFinite(target) || target < 0) throw new RangeError("target inválido");
  const k = Math.min(1, Math.max(0, t));
  return Math.round(target * (1 - Math.pow(1 - k, 3)));
}

/** 2500 → "2.500" */
export function miles(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Pasa data-src a src. Devuelve true si cargó algo. */
export function cargarFrame(frame) {
  const src = frame.dataset?.src;
  if (!src || frame.getAttribute("src")) return false;
  frame.setAttribute("src", src);
  return true;
}

/** Los videos se piden recién cuando su tarjeta se acerca a la pantalla. */
export function initFrames(doc = document, win = window) {
  const frames = [...doc.querySelectorAll("iframe[data-src]")];
  if (!("IntersectionObserver" in win)) { frames.forEach(cargarFrame); return; }
  const io = new win.IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      cargarFrame(e.target);
      io.unobserve(e.target);
    }
  }, { rootMargin: "300px 120px" });
  frames.forEach((f) => io.observe(f));
}

export function initPausa(doc = document) {
  const btn = doc.querySelector(".pausa");
  if (!btn) return;
  btn.hidden = false;
  btn.addEventListener("click", () => {
    const pausado = doc.documentElement.classList.toggle("sin-movimiento");
    btn.setAttribute("aria-pressed", String(pausado));
    btn.textContent = pausado ? "Reanudar movimiento" : "Pausar movimiento";
  });
}

function mostrar(el, win) {
  if (el.classList.contains("is-in")) return;
  el.classList.add("is-in");
  // Al terminar, se quita `reveal` para que no pise el hover ni las transiciones propias.
  el.addEventListener("transitionend", () => el.classList.remove("reveal"), { once: true });
  const num = el.querySelector?.("[data-count]");
  if (num) contar(num, win);
}

export function initMotion(doc = document, win = window) {
  const reduce = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in win)) return;

  // Solo se oculta lo que está debajo de la pantalla: lo ya visible no parpadea.
  const ocultos = [...doc.querySelectorAll(REVEAL)].filter((el) => el.getBoundingClientRect().top > win.innerHeight);
  if (ocultos.length === 0) return;

  doc.documentElement.classList.add("js");
  const io = new win.IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      mostrar(e.target, win);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  ocultos.forEach((el) => { el.classList.add("reveal"); io.observe(el); });

  // Red de seguridad: si el observer no dispara (pestaña en segundo plano, capturas),
  // lo que ya está dentro de la pantalla se muestra igual.
  const rescatar = () => {
    for (const el of ocultos) {
      if (el.classList.contains("is-in")) continue;
      if (el.getBoundingClientRect().top < win.innerHeight) { io.unobserve(el); mostrar(el, win); }
    }
  };
  win.setTimeout(rescatar, RED_DE_SEGURIDAD_MS);
  win.addEventListener("scroll", () => win.setTimeout(rescatar, RED_DE_SEGURIDAD_MS), { passive: true, once: true });
}

function contar(el, win) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const prefix = el.dataset.prefix ?? "";
  const dur = 1400;
  const t0 = win.performance.now();
  const paso = (now) => {
    const t = (now - t0) / dur;
    el.textContent = prefix + miles(countAt(target, t));
    if (t < 1) win.requestAnimationFrame(paso);
  };
  win.requestAnimationFrame(paso);
}
