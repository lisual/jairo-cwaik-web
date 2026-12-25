// Movimiento de la página: aparición al hacer scroll y conteo de cifras.
// Todo es mejora progresiva: sin JS, o con "reducir movimiento", el contenido se ve completo.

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

export function initMotion(doc = document, win = window) {
  const reduce = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in win)) return;

  doc.documentElement.classList.add("js");
  const targets = doc.querySelectorAll(
    ".block__head, .card, .timeline > li, .reel, .ep, .story__part, .races li, .quote, .edu > div, .stat, .clients, .spinoff, .bio"
  );
  const io = new win.IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
      const num = e.target.querySelector?.("[data-count]");
      if (num) contar(num, win);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  targets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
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
