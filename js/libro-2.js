/* Donna Pet · Libro de marca · Versión 2
   Sin librerías. La página se ve completa aunque este archivo no cargue. */
(() => {
  'use strict';
  const d = document;
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Aparecer al bajar ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-ver]').forEach((el) => io.observe(el));

  // ---------- Burbujas: se revientan al tocarlas y vuelve a salir otra ----------
  $$('.pompa').forEach((p) => p.addEventListener('pointerdown', () => {
    if (p.classList.contains('revienta')) return;
    p.classList.remove('vuelve');
    p.classList.add('revienta');
    setTimeout(() => { p.classList.remove('revienta'); p.classList.add('vuelve'); }, 2600);
  }));

  // ---------- Tipografía: el perro ladra al aparecer y cada vez que lo tocan ----------
  const perro = d.querySelector('[data-ladrido]');
  if (perro) {
    const ladrar = () => {
      perro.classList.remove('ladra');
      void perro.offsetWidth;            // reinicia la animación
      perro.classList.add('ladra');
    };
    perro.addEventListener('click', ladrar);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { ladrar(); o.disconnect(); } }, { threshold: 0.6 }).observe(perro);
  }

  // ---------- Fotografía: cada disparo pasa a la foto siguiente; las miniaturas van directo ----------
  const visor = d.querySelector('[data-visor]');
  if (visor) {
    const fotos = $$('figure', visor), minis = $$('[data-foto]', visor);
    let n = 0;
    const ver = (i) => {
      n = i;
      fotos.forEach((f, k) => f.classList.toggle('activa', k === n));
      minis.forEach((m, k) => (k === n ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
      visor.classList.remove('dispara');
      void visor.offsetWidth;            // reinicia el destello
      visor.classList.add('dispara');
    };
    visor.querySelector('[data-disparo]').addEventListener('click', () => ver((n + 1) % fotos.length));
    minis.forEach((m, k) => m.addEventListener('click', () => ver(k)));
  }

  // ---------- Voz: la misma conversación, bien y mal escrita ----------
  const voz = d.querySelector('[data-voz]');
  if (voz) {
    const tonos = $$('[data-tono]', voz);
    tonos.forEach((b) => b.addEventListener('click', () => {
      voz.classList.toggle('voz--no', b.dataset.tono === 'no');
      tonos.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    }));
  }

  // ---------- Cursos: la ronda gira sola y se puede arrastrar ----------
  const ronda = d.querySelector('[data-ronda]');
  if (ronda) {
    const PASEO = RM ? 0 : 9;            // grados por segundo
    const items = $$('li', ronda);
    let giro = 0, vel = PASEO, antes = 0, cuadro = 0, visible = false, x0 = null, t0 = 0;

    const pintar = () => {
      ronda.style.setProperty('--giro', giro.toFixed(2) + 'deg');
      // Los de adelante (abajo) tapan a los de atrás; el título siempre queda encima
      items.forEach((li, i) => {
        const s = Math.sin((90 + giro + i * 60) * Math.PI / 180);
        li.style.zIndex = 40 + Math.round(s * 10);
      });
    };
    const andar = (t) => {
      const dt = Math.min((t - antes) / 1000, 0.05); antes = t;
      if (x0 === null) {
        vel += (PASEO - vel) * Math.min(dt * 1.6, 1);   // el impulso se apaga hasta volver al paseo
        giro += vel * dt;
        pintar();
      }
      cuadro = visible && (vel || x0 !== null || PASEO) ? requestAnimationFrame(andar) : 0;
    };
    const arrancar = () => { if (!cuadro && visible) { antes = performance.now(); cuadro = requestAnimationFrame(andar); } };
    pintar();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!RM) arrancar(); }).observe(ronda);

    ronda.addEventListener('pointerdown', (e) => {
      x0 = e.clientX; t0 = e.timeStamp; vel = 0;
      ronda.setPointerCapture(e.pointerId);
      ronda.classList.add('agarrada');
    });
    ronda.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      const paso = -(e.clientX - x0) / ronda.clientWidth * 150;
      const dt = Math.max((e.timeStamp - t0) / 1000, 0.008);
      vel = Math.max(-260, Math.min(260, vel * 0.6 + (paso / dt) * 0.4));
      giro += paso; x0 = e.clientX; t0 = e.timeStamp;
      pintar();
    });
    const soltar = () => { x0 = null; ronda.classList.remove('agarrada'); if (RM) vel = 0; else arrancar(); };
    ronda.addEventListener('pointerup', soltar);
    ronda.addEventListener('pointercancel', soltar);
  }

  // ---------- Color: tocar para copiar ----------
  const aviso = d.querySelector('[data-aviso]');
  const copiar = async (t) => {
    try { await navigator.clipboard.writeText(t); return true; } catch { /* sin permiso: se intenta a la antigua */ }
    const c = d.createElement('textarea');
    c.value = t; c.style.cssText = 'position:fixed;opacity:0'; d.body.append(c); c.select();
    const ok = d.execCommand('copy'); c.remove();
    return ok;
  };
  $$('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await copiar(b.dataset.copiar);
    aviso.textContent = ok ? `Copiaste ${b.dataset.copiar}` : `El código es ${b.dataset.copiar}`;
  }));
})();
