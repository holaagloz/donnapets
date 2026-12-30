/* Donna Pet · Libro de marca
   Portada "Recién salida del baño". Movimiento "fresco, mullido y pulcro": lo grande
   entra con calma, lo chico (dedos de la huella, brillos, la plaquita)
   con un rebote corto.

   Firma de la portada, paso a paso:
   1. La cúpula se infla desde abajo, como una pompa que se asienta.
   2. La espuma brota desde la base y se asienta.
   3. Donna sale de la espuma.
   4. El titular se limpia de izquierda a derecha, como una pasada de toalla.
   5. Un brillo recorre la cúpula, cae la plaquita, suben las burbujas y pisa
      la huella del botón "Agendá por WhatsApp".
   Después la cúpula respira, la espuma se mece, las burbujas flotan, los
   brillos titilan y la plaquita se balancea. */
(() => {
  'use strict';

  // ---------- 1. Ayudantes, banderas y tokens ----------
  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { return fn(); } catch (e) { console.warn('[donna]', e); return null; } };

  // Valores de los capítulos
  const M = { ease: 'power4.out', easeIO: 'power3.inOut', pop: 'back.out(1.4)', dur: 1.05, stagger: 0.08, dist: 22, lerp: 0.085 };
  // Los de la portada
  const P = { ease: 'power3.out', pop: 'back.out(2.2)', dur: 0.9, stagger: 0.12, dist: 18 };

  // Las dos formas de la cúpula (mismos comandos, otros números): respira entre ellas
  const CUPULA_A = 'M42 2C70 -4 98 12 100 42C102 64 100 84 92 100H8C2 86 -2 66 1 46C4 22 18 7 42 2Z';
  const CUPULA_B = 'M47 1C75 -2 99 16 99 44C99 66 99 84 93 100H7C1 84 -1 64 2 44C5 20 21 5 47 1Z';

  if (!hasGSAP) { html.classList.remove('js'); return; }   // sin librerías: todo visible y quieto
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // ---------- 2. Scroll suave ----------
  let lenis = null;
  if (!RM && window.Lenis && M.lerp) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- 3. Anclas internas ----------
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const el = id && d.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.4 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  });

  // ---------- La huella que pisa: el cojín aparece y los dedos caen uno por uno ----------
  const pisar = (svg) => {
    const tl = gsap.timeline();
    tl.fromTo($$('.h-cojin', svg), { scale: 0.4, autoAlpha: 0, transformOrigin: '50% 50%' },
      { scale: 1, autoAlpha: 1, duration: 0.5, ease: M.pop })
      .fromTo($$('.h-dedo', svg), { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' },
        { scale: 1, autoAlpha: 1, duration: 0.42, stagger: 0.09, ease: M.pop }, '-=0.22');
    return tl;
  };

  // La huella del botón de la portada: el cojín baja como un sello
  const pisarSello = (svg) => gsap.timeline()
    .fromTo($$('.h-cojin', svg), { scale: 1.6, autoAlpha: 0, transformOrigin: '50% 50%' },
      { scale: 1, autoAlpha: 1, duration: 0.36, ease: 'power3.in' })
    .fromTo($$('.h-dedo', svg), { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' },
      { scale: 1, autoAlpha: 1, duration: 0.4, stagger: 0.08, ease: P.pop }, '-=0.04');

  // ---------- Bucles lentos ----------
  const bucles = [];
  const pararBucles = () => { bucles.splice(0).forEach((t) => t.kill()); };
  const ambiente = () => {
    bucles.push(gsap.to('[data-cupula-forma]', { attr: { d: CUPULA_B }, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    bucles.push(gsap.to('[data-espuma]', { scaleY: 1.025, scaleX: 0.992, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    $$('.escena [data-burbuja], [data-tapa-burbuja]').forEach((b, i) => bucles.push(gsap.to(b, {
      y: i % 2 ? -12 : -18, x: i % 2 ? 6 : -5, duration: 5.5 + i * 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.4,
    })));
    // La película tiembla: se estira apenas a lo ancho y a lo alto, como una pompa en el aire
    $$('.escena [data-burbuja] img, [data-tapa-burbuja] img').forEach((b, i) => bucles.push(gsap.fromTo(b,
      { scaleX: 0.982, scaleY: 1.018, rotate: -3 },
      { scaleX: 1.018, scaleY: 0.982, rotate: 3, duration: 1.7 + i * 0.23, ease: 'sine.inOut', yoyo: true, repeat: -1 })));
    $$('[data-brillo], [data-brillo-titular]').forEach((b, i) => bucles.push(gsap.to(b, {
      scale: 0.5, rotate: 45, autoAlpha: 0.4, transformOrigin: '50% 50%', duration: 1.4, ease: 'sine.inOut',
      yoyo: true, repeat: -1, repeatDelay: 1.6 + i * 0.8, delay: 1 + i * 0.9,
    })));
    bucles.push(gsap.to('[data-plaquita]', { rotate: -2.5, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  };

  // ---------- La firma de la portada ----------
  const firmaPortada = () => {
    pararBucles();
    gsap.set('[data-cupula-forma]', { attr: { d: CUPULA_A } });
    gsap.set($$('[data-espuma], .escena [data-burbuja], [data-tapa-burbuja]'), { clearProps: 'transform' });
    return gsap.timeline({ defaults: { ease: P.ease }, onComplete: ambiente })
      .fromTo('.nav__inner', { y: -12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0)
      // 1. La cúpula se infla desde abajo
      .fromTo('[data-cupula]', { scale: 0.35, autoAlpha: 0, transformOrigin: '50% 85%' },
        { scale: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.3)' }, 0.05)
      // 2. La espuma brota y se asienta
      .fromTo('[data-espuma]', { scaleX: 0.5, scaleY: 0, autoAlpha: 0 },
        { scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.6)' }, 0.45)
      // 3. Donna sale de la espuma
      .fromTo('[data-donna]', { yPercent: 40, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1.15, ease: P.ease }, 0.8)
      // 4. El titular se limpia de izquierda a derecha
      .fromTo('[data-linea]', { clipPath: 'inset(-30% 100% -30% 0%)', x: -18, autoAlpha: 1 },
        { clipPath: 'inset(-30% -8% -30% 0%)', x: 0, duration: P.dur, stagger: P.stagger * 1.4, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.3)
      .fromTo('[data-in]', { autoAlpha: 0, y: P.dist },
        { autoAlpha: 1, y: 0, duration: P.dur, stagger: P.stagger * 0.8 }, 0.8)
      // 5. Brillo, plaquita, burbujas y la huella del botón
      .fromTo('[data-cupula-barrido]', { attr: { x: -60 } }, { attr: { x: 150 }, duration: 1.25, ease: 'power2.inOut' }, 1.5)
      .fromTo('[data-cupula-brillo]', { autoAlpha: 0 }, { autoAlpha: 0.7, duration: 0.6, ease: 'none' }, 1.75)
      .fromTo('[data-plaquita]', { y: -28, rotate: 12, autoAlpha: 0 },
        { y: 0, rotate: -4, autoAlpha: 1, duration: 1.4, ease: 'elastic.out(1, 0.5)' }, 1.6)
      .fromTo('.escena [data-burbuja]', { y: 60, scale: 0.5, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 1.6, stagger: 0.18, ease: 'power2.out' }, 1.2)
      .fromTo('[data-tapa-burbuja]', { y: 80, scale: 0.7, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 1.8, stagger: 0.2, ease: M.easeIO }, 0.3)
      .fromTo('[data-brillo], [data-brillo-titular]', { scale: 0, rotate: -90, autoAlpha: 0, transformOrigin: '50% 50%' },
        { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.6, stagger: 0.12, ease: P.pop }, 1.75)
      .add(pisarSello($('[data-huella-cta]')), 2.05);
  };

  // ---------- Hoja de muestra: "Ver de nuevo" y menos movimiento ----------
  const repetir = $('[data-ver-de-nuevo]');
  const aviso = $('[data-aviso-rm]');
  if (RM) {
    if (aviso) aviso.hidden = false;
    if (repetir) repetir.addEventListener('click', () => {
      gsap.fromTo('[data-portada] .portada__texto > *, .escena > *, .pie-portada',
        { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: 'none' });
    });
    return;   // nada más se mueve solo
  }

  // ---------- 5. Revelados con el scroll ----------
  safe(() => {
    gsap.set('[data-reveal]', { autoAlpha: 0, y: M.dist });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: M.dur, stagger: M.stagger, ease: M.ease, overwrite: true }),
    });
  });

  // Los símbolos de la sección 1 se acomodan uno por uno al aparecer su panel
  safe(() => {
    $$('.simbolos__lista').forEach((lista) => {
      const items = $$('.simbolo', lista);
      gsap.set(items, { scale: 0, rotate: -30, autoAlpha: 0, transformOrigin: '50% 50%' });
      ScrollTrigger.create({
        trigger: lista, start: 'top 88%', once: true,
        onEnter: () => gsap.to(items, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.55, stagger: 0.06, ease: M.pop, delay: 0.25 }),
      });
    });
  });

  // La huella vuelve a pisar en el pie y en la muestra de elementos (capítulo 05).
  // Las del capítulo 02 tienen su propio paso (más abajo).
  safe(() => {
    $$('[data-huella-pisa]').forEach((svg) => {
      gsap.set($$('.h-cojin, .h-dedo', svg), { autoAlpha: 0 });
      ScrollTrigger.create({ trigger: svg, start: 'top 85%', once: true, onEnter: () => pisar(svg) });
    });
  });

  // Burbujas de los capítulos: aparecen subiendo y luego flotan (las de la portada las mueve la firma)
  safe(() => {
    $$('[data-burbuja]').filter((b) => !b.closest('.escena')).forEach((b, i) => {
      gsap.from(b, { autoAlpha: 0, y: 40, scale: 0.6, duration: 1.4, ease: M.ease,
        scrollTrigger: { trigger: b, start: 'top 92%', once: true },
        onComplete: () => { gsap.to(b, { y: i % 2 ? -10 : -14, x: i % 2 ? 5 : -4, rotate: i % 2 ? 6 : -5,
          duration: 6 + (i % 3) * 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } });
    });
  });

  // Las huellas de colores (capítulo 02) pisan una tras otra, como pasos
  safe(() => {
    $$('[data-huellas]').forEach((lista) => {
      gsap.set($$('.h-cojin, .h-dedo', lista), { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: lista, start: 'top 85%', once: true,
        onEnter: () => $$('svg', lista).forEach((svg, i) => gsap.delayedCall(i * 0.14, () => pisar(svg))),
      });
    });
  });

  const splitReveals = () => safe(() => {
    if (!window.SplitText) return;
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'linea', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 125, duration: M.dur, stagger: M.stagger, ease: M.ease,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });
  });

  // ---------- 7. Arranque ----------
  // La firma se arma de una vez (deja todo en su punto de partida) y corre cuando
  // las letras están listas, con un tope de 1.2 s. Un toque o una tecla la termina.
  let tl = safe(() => firmaPortada().pause());
  const saltar = () => { if (tl && tl.isActive()) tl.progress(1); };
  const escucharSalto = () => {
    d.addEventListener('pointerdown', saltar, { once: true });
    d.addEventListener('keydown', saltar, { once: true });
  };
  Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
    .then(() => {
      if (tl) { tl.play(); escucharSalto(); }
      splitReveals();
      ScrollTrigger.refresh();
    });
  if (repetir) repetir.addEventListener('click', () => safe(() => { if (tl) tl.kill(); tl = firmaPortada(); escucharSalto(); }));
})();
