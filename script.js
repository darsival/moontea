document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Sticky header ---------- */
  const header = document.getElementById('site-header');
  const hero = document.querySelector('.hero');

  const setHeaderState = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-solid');
    } else {
      header.classList.remove('is-solid');
    }
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  if (hero) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        document.body.classList.toggle('at-hero', entry.isIntersecting);
      });
    }, { threshold: 0.25 });
    heroObserver.observe(hero);
  }

  /* ---------- Mobile nav ---------- */
  const navToggle  = document.getElementById('nav-toggle');
  const navClose   = document.getElementById('nav-close');
  const mainNav    = document.getElementById('main-nav');
  const navOverlay = document.getElementById('nav-overlay');

  let lastFocused = null;

  function openNav() {
    lastFocused = document.activeElement;
    mainNav.classList.add('is-open');
    if (navOverlay) navOverlay.classList.add('is-visible');
    document.body.classList.add('nav-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Zavřít menu');
    const firstLink = mainNav.querySelector('.nav-links a');
    if (firstLink) firstLink.focus({ preventScroll: true });
  }

  function closeNav() {
    mainNav.classList.remove('is-open');
    if (navOverlay) navOverlay.classList.remove('is-visible');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Otevřít menu');
    if (lastFocused) lastFocused.focus({ preventScroll: true });
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      if (mainNav.classList.contains('is-open')) closeNav();
      else openNav();
    });

    if (navClose) navClose.addEventListener('click', closeNav);
    if (navOverlay) navOverlay.addEventListener('click', closeNav);

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) closeNav();
    });

    // simple focus trap while the panel is open
    mainNav.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !mainNav.classList.contains('is-open')) return;
      const focusable = mainNav.querySelectorAll('a, button');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- Menu category tabs ---------- */
  const tabs = document.querySelectorAll('.menu-tab');
  const panels = document.querySelectorAll('.menu-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-target');

      tabs.forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      panels.forEach(panel => {
        panel.classList.toggle('is-active', panel.id === target);
      });
    });
  });

  /* ---------- Gallery lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  const openLightbox = (img) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.gallery-grid .g-item img').forEach(img => {
    img.closest('.g-item').addEventListener('click', () => openLightbox(img));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Live open / closed status ---------- */
  // Schedule indexed by JS day: 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu,5=Fri,6=Sat
  const SCHEDULE = {
    0: { open: 10, close: 18 }, // Neděle
    1: { open: 8,  close: 19 }, // Pondělí
    2: { open: 8,  close: 19 }, // Úterý
    3: { open: 8,  close: 19 }, // Středa
    4: { open: 8,  close: 19 }, // Čtvrtek
    5: { open: 8,  close: 19 }, // Pátek
    6: { open: 10, close: 18 }, // Sobota
  };

  const statusText = document.getElementById('status-text');
  const statusDot  = document.getElementById('status-dot');
  const hoursToday = document.getElementById('hours-today');
  const yearEl     = document.getElementById('year');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function pad(n) { return String(n).padStart(2, '0'); }

  function updateStatus() {
    const now  = new Date();
    const day  = now.getDay();
    const hour = now.getHours();
    const min  = now.getMinutes();

    const { open, close } = SCHEDULE[day];
    const nowMins  = hour * 60 + min;
    const isOpen   = nowMins >= open * 60 && nowMins < close * 60;

    let label;
    if (isOpen) {
      label = `Otevřeno · zavírá v ${pad(close)}:00`;
    } else if (nowMins < open * 60) {
      label = `Zavřeno · otevírá v ${pad(open)}:00`;
    } else {
      // Already closed today — show tomorrow's opening
      const tomorrow = (day + 1) % 7;
      const nextOpen = SCHEDULE[tomorrow].open;
      label = `Zavřeno · otevírá zítra v ${pad(nextOpen)}:00`;
    }

    if (statusText) statusText.textContent = label;
    if (hoursToday) hoursToday.textContent = label;
    if (statusDot) {
      statusDot.style.background = isOpen ? 'var(--leaf-light)' : 'var(--strawberry)';
    }
  }

  updateStatus();
});
