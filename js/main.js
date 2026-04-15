/* ============================================================
   Tree Pro + Odds & Ends — Main JS
   ============================================================ */
(function () {
  'use strict';

  // ── Sticky Header ──────────────────────────────────────────
  const header = document.getElementById('site-header');
  if (header && !header.classList.contains('scrolled')) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Mobile Nav ─────────────────────────────────────────────
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
    document.addEventListener('click', e => {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // ── Service Bubbles + Accordion ────────────────────────────
  const bubbles  = document.querySelectorAll('.bubble');
  const panels   = document.querySelectorAll('.acc-panel');
  const accHeaders = document.querySelectorAll('.acc-header');

  // Bubble click → open matching panel, close others
  bubbles.forEach(bubble => {
    bubble.addEventListener('click', () => {
      const target = bubble.dataset.target;
      bubbles.forEach(b => b.classList.remove('active'));
      bubble.classList.add('active');

      panels.forEach(panel => {
        if (panel.id === target) {
          const wasOpen = panel.classList.contains('open');
          panel.classList.add('open');
          panel.querySelector('.acc-header').setAttribute('aria-expanded', 'true');
          if (!wasOpen) {
            setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
          }
        } else {
          panel.classList.remove('open');
          panel.querySelector('.acc-header').setAttribute('aria-expanded', 'false');
        }
      });
    });
  });

  // Accordion header click → toggle that panel
  accHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const panel = header.closest('.acc-panel');
      const isOpen = panel.classList.toggle('open');
      header.setAttribute('aria-expanded', isOpen);

      // Sync bubble active state
      if (isOpen) {
        panels.forEach(p => {
          if (p !== panel) {
            p.classList.remove('open');
            p.querySelector('.acc-header').setAttribute('aria-expanded', 'false');
          }
        });
        bubbles.forEach(b => {
          b.classList.toggle('active', b.dataset.target === panel.id);
        });
      }
    });

    // Keyboard support
    header.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); header.click(); }
    });
  });

  // ── Scroll Reveal ──────────────────────────────────────────
  const revealEls = document.querySelectorAll(
    '.svc-card, .review-card, .area-card, .why-card, .perks li, .story-content, .story-img-col, .et-item'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));

  // Stagger grids
  document.querySelectorAll('.services-grid, .reviews-grid, .areas-grid, .why-grid').forEach(grid => {
    grid.querySelectorAll('.reveal').forEach((child, i) => {
      child.style.transitionDelay = (i * 0.07) + 's';
    });
  });

  // ── Contact / Estimate Forms ────────────────────────────────
  ['contact-form', 'estimate-form'].forEach(id => {
    const form = document.getElementById(id);
    const success = document.getElementById('form-success');
    if (!form) return;

    form.addEventListener('submit', e => {
      const name  = (form.querySelector('[name="name"]') || {}).value || '';
      const phone = (form.querySelector('[name="phone"]') || {}).value || '';
      if (!name.trim() || !phone.trim()) {
        e.preventDefault();
        let err = form.querySelector('.form-error');
        if (!err) {
          err = document.createElement('p');
          err.className = 'form-error';
          err.style.cssText = 'color:#cc6f1f;font-size:.875rem;margin-bottom:10px;font-weight:600;';
          form.prepend(err);
        }
        err.textContent = 'Please fill in your name and phone number.';
        return;
      }

      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      })
        .then(() => {
          form.hidden = true;
          if (success) { success.hidden = false; success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        })
        .catch(() => form.submit());
    });
  });

  // ── Footer / Year ───────────────────────────────────────────
  document.querySelectorAll('#year, .year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  // ── Smooth Scroll ───────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  // ── Phone tracking ──────────────────────────────────────────
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      if (typeof gtag === 'function') gtag('event', 'phone_call', { event_category: 'contact' });
    });
  });

  console.log('%c🌲 Tree Pro + Odds & Ends', 'color:#3a9960;font-size:1.2rem;font-weight:bold;');
})();

(function () {
  const filters = document.querySelectorAll('.gfilter');
  const items   = document.querySelectorAll('.gitem');
  if (!filters.length) return;
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      items.forEach(item => {
        const cats = item.dataset.cat || '';
        item.classList.toggle('hidden', cat !== 'all' && !cats.includes(cat));
      });
    });
  });
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lb-backdrop');
  const lbImg    = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose  = document.getElementById('lb-close');
  const lbPrev   = document.getElementById('lb-prev');
  const lbNext   = document.getElementById('lb-next');
  if (!lightbox) return;
  let current = 0;
  const visibleItems = () => [...items].filter(i => !i.classList.contains('hidden'));
  function openLightbox(index) {
    const visible = visibleItems();
    current = index;
    const item = visible[current];
    lbImg.src = item.querySelector('img').src;
    lbImg.alt = item.querySelector('img').alt;
    lbCaption.textContent = item.querySelector('.gitem-tag')?.textContent || '';
    lightbox.hidden = false;
    lightbox.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lightbox.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
  items.forEach((item) => {
    item.addEventListener('click', () => {
      const visible = visibleItems();
      const visIndex = visible.indexOf(item);
      if (visIndex !== -1) openLightbox(visIndex);
    });
  });
  lbClose.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); current = (current - 1 + visibleItems().length) % visibleItems().length; openLightbox(current); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); current = (current + 1) % visibleItems().length; openLightbox(current); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lbPrev.click();
    if (e.key === 'ArrowRight') lbNext.click();
  });
})();
