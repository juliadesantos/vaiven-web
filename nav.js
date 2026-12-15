// ── Navigation ──────────────────────────────────
(function () {
  const nav = document.querySelector('nav');
  const toggle = document.querySelector('.nav-toggle');
  const mobile = document.querySelector('.nav-mobile');
  const isLight = nav && nav.classList.contains('nav-light-page');

  // Scroll behaviour
  function onScroll() {
    if (!nav) return;
    if (isLight) {
      nav.classList.toggle('light', window.scrollY > 20);
    } else {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (toggle && mobile) {
    const esIngles = document.documentElement.lang === 'en';
    function abrir(si) {
      // el menú se ubica justo debajo de la barra de arriba
      document.documentElement.style.setProperty('--alto-nav', nav.getBoundingClientRect().bottom + 'px');
      toggle.classList.toggle('open', si);
      mobile.classList.toggle('open', si);
      document.body.classList.toggle('menu-abierto', si);
      toggle.setAttribute('aria-expanded', si ? 'true' : 'false');
      toggle.setAttribute('aria-label', si ? (esIngles ? 'Close menu' : 'Cerrar menú') : (esIngles ? 'Open menu' : 'Abrir menú'));
    }
    toggle.addEventListener('click', () => abrir(!mobile.classList.contains('open')));
    mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => abrir(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) abrir(false); });
  }

  // Active link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // Form handling
  document.querySelectorAll('form[data-ajax]').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const success = form.nextElementSibling;
      if (success && success.classList.contains('form-success')) {
        form.style.display = 'none';
        success.style.display = 'block';
      }
    });
  });

  // Newsletter
  document.querySelectorAll('.newsletter-row').forEach(row => {
    row.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = row.querySelector('input');
      if (input && input.value) {
        row.innerHTML = '<p style="padding:14px 0;font-size:14px;color:var(--azul);">¡Gracias! Te sumamos a la lista.</p>';
      }
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    document.querySelectorAll('[data-lightbox]').forEach(el => {
      el.addEventListener('click', () => {
        lbImg.src = el.src || el.dataset.lightbox;
        lightbox.classList.add('open');
      });
    });
    lightbox.addEventListener('click', () => lightbox.classList.remove('open'));
  }
})();
