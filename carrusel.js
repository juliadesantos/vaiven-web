// ── Carrusel de viajes (portada) ─────────────────────────
// Paneles que se pasan de costado: se arrastran con el mouse o el dedo,
// avanzan solos cada 6 segundos y se pausan al pasar el mouse o tocar.
(function () {
  document.querySelectorAll('[data-carrusel]').forEach(function (raiz) {
    var pista = raiz.querySelector('.carrusel-pista');
    var paneles = Array.prototype.slice.call(pista.children);
    var puntos = Array.prototype.slice.call(raiz.querySelectorAll('.carrusel-puntos button'));
    var actual = 0;
    var pausado = false;
    var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function ir(i) {
      actual = (i + paneles.length) % paneles.length;
      pista.scrollTo({ left: paneles[actual].offsetLeft - pista.offsetLeft, behavior: sinMovimiento ? 'auto' : 'smooth' });
    }

    // Marca el punto del panel que está a la vista
    function marcar() {
      var centro = pista.scrollLeft + pista.clientWidth * 0.3;
      paneles.forEach(function (p, i) {
        var dentro = p.offsetLeft - pista.offsetLeft <= centro && centro < p.offsetLeft - pista.offsetLeft + p.offsetWidth;
        if (dentro) actual = i;
      });
      puntos.forEach(function (b, i) { b.setAttribute('aria-current', i === actual ? 'true' : 'false'); });
    }
    pista.addEventListener('scroll', function () { window.requestAnimationFrame(marcar); }, { passive: true });

    puntos.forEach(function (b, i) { b.addEventListener('click', function () { ir(i); }); });

    // Flechas para pasar al anterior / siguiente (se agregan solas a cada carrusel)
    var ingles = document.documentElement.lang === 'en';
    [['anterior', -1, ingles ? 'Previous' : 'Anterior', '←'], ['siguiente', 1, ingles ? 'Next' : 'Siguiente', '→']].forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'carrusel-flecha carrusel-flecha-' + f[0];
      b.setAttribute('aria-label', f[2]);
      // flecha fina dibujada (chevron)
      b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + (f[1] < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
      b.addEventListener('click', function () { pausado = true; ir(actual + f[1]); });
      raiz.appendChild(b);
    });

    // Arrastrar con el mouse (en el celular el navegador ya lo hace con el dedo)
    var arrastrando = false, inicioX = 0, inicioScroll = 0, movio = false;
    pista.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      arrastrando = true; movio = false;
      inicioX = e.clientX; inicioScroll = pista.scrollLeft;
      pista.classList.add('arrastrando');
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastrando) return;
      var dx = e.clientX - inicioX;
      if (Math.abs(dx) > 5) movio = true;
      pista.scrollLeft = inicioScroll - dx;
    });
    window.addEventListener('pointerup', function (e) {
      if (!arrastrando) return;
      arrastrando = false;
      pista.classList.remove('arrastrando');
      // al soltar, se acomoda en el panel más cercano según hacia dónde se arrastró
      var dx = e.clientX - inicioX;
      if (dx < -60) ir(actual + 1);
      else if (dx > 60) ir(actual - 1);
      else ir(actual);
    });
    // si se arrastró, el clic no abre el link
    pista.addEventListener('click', function (e) { if (movio) { e.preventDefault(); movio = false; } }, true);

    // Pausa al pasar el mouse, tocar o navegar con el teclado
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) {
      raiz.addEventListener(ev, function () { pausado = true; }, { passive: true });
    });
    ['mouseleave', 'focusout'].forEach(function (ev) {
      raiz.addEventListener(ev, function () { pausado = false; });
    });

    if (!sinMovimiento) {
      setInterval(function () { if (!pausado && !document.hidden) ir(actual + 1); }, 6000);
    }
    marcar();
  });
})();
