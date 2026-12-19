// ── Portada: los videos pasan uno tras otro y se funden entre sí ──
// La lista está en data-videos del .hero-fondo. Se usan dos <video> que se turnan:
// mientras uno se ve, el otro carga el siguiente.
(function () {
  const fondo = document.querySelector('.hero-fondo[data-videos]');
  if (!fondo) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // queda la imagen fija

  const lista = fondo.dataset.videos.split(',').map(s => s.trim()).filter(Boolean);
  const carpeta = fondo.dataset.carpeta || '';
  const SEGUNDOS = 6;   // cuánto se ve cada video antes de fundirse con el siguiente
  const v = fondo.querySelectorAll('video');
  let i = 0, activo = 0, timer;

  function cargar(video, n) {
    video.preload = 'auto';
    video.src = carpeta + lista[n % lista.length];
    video.load();
  }

  function mostrar() {
    const actual = v[activo], otro = v[1 - activo];
    actual.currentTime = 0;
    const p = actual.play();
    if (p) p.catch(() => {});
    actual.classList.add('visible');
    otro.classList.remove('visible');
    // mientras se ve éste, el otro precarga el siguiente
    setTimeout(() => { otro.pause(); cargar(otro, i + 1); }, 1500);
    const dur = isFinite(actual.duration) && actual.duration > 1 ? Math.min(SEGUNDOS, actual.duration - 0.4) : SEGUNDOS;
    clearTimeout(timer);
    timer = setTimeout(siguiente, dur * 1000);
  }

  function siguiente() {
    i++; activo = 1 - activo;
    const video = v[activo];
    if (video.readyState >= 2) { mostrar(); return; }
    // si todavía no cargó, lo empuja a cargar y lo muestra apenas pueda
    let listo = false;
    const ir = () => { if (!listo) { listo = true; mostrar(); } };
    video.addEventListener('loadeddata', ir, { once: true });
    const p = video.play(); if (p) p.catch(() => {});
    setTimeout(ir, 4000);
  }

  cargar(v[0], 0);
  v[0].addEventListener('loadeddata', mostrar, { once: true });

  // si la pestaña queda oculta, pausa; al volver, sigue
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); v.forEach(x => x.pause()); }
    else mostrar();
  });
})();

// ── Mapa de destinos (último panel del carrusel): se dibuja cada vez que se llega a él ──
(function () {
  const mapa = document.querySelector('.mapa-video');
  if (!mapa || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // queda el mapa completo (poster)
  // mientras no se reprodujo, se ve el mapa vacío (primer cuadro) en vez del final
  mapa.removeAttribute('poster');
  mapa.preload = 'auto';
  let visible = false;
  new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      const ahora = e.isIntersecting && e.intersectionRatio > 0.6;
      if (ahora && !visible) {
        mapa.currentTime = 0;
        // si el navegador no deja reproducirlo (ej. ahorro de batería), muestra el mapa terminado
        const p = mapa.play(); if (p) p.catch(() => { mapa.currentTime = mapa.duration || 5.9; });
      }
      visible = ahora;
    });
  }, { threshold: [0, 0.6] }).observe(mapa);
})();
