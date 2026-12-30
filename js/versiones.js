/* Barra "Versión 1 / Versión 2": al cambiar, lleva a la misma sección en el otro libro. */
(() => {
  'use strict';
  const COMUNES = ['idea', 'logo', 'color', 'letras', 'servicios', 'cursos', 'tienda', 'elementos', 'fotografia', 'voz', 'aplicaciones'];
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-version]');
    if (!a) return;
    if (a.hasAttribute('aria-current')) { e.preventDefault(); return; }
    // La sección que ocupa el centro de la pantalla; en la portada no hace falta ancla
    const y = innerHeight / 2;
    const aqui = COMUNES.find((id) => {
      const el = document.getElementById(id);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top <= y && r.bottom > y;
    });
    a.hash = aqui || '';
  });
})();
