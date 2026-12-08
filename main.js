/* ==========================================================================
   Celestial Creates — Low-Degree Floating Scatter, Slow Scroll Reveals & Cursor (v9)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('open');
    });
  }

  // 2. Shiny Celestial Cursor Glow
  if (window.matchMedia('(pointer: fine)').matches) {
    const cursorGlow = document.createElement('div');
    cursorGlow.className = 'celestial-cursor-glow';
    document.body.appendChild(cursorGlow);

    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });

    document.querySelectorAll('a, button, .art-thumb, .scatter-tile, .reveal-piece').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorGlow.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorGlow.classList.remove('is-active'));
    });
  }

  // 3. Low-Degree Flotation & Gentle Scroll Drift on Scattered Messy Catalog Tiles
  const scatterTiles = document.querySelectorAll('.scatter-tile');
  if (scatterTiles.length) {
    const tileConfigs = Array.from(scatterTiles).map((tile, idx) => {
      const baseRot = parseFloat(tile.getAttribute('data-rot') || '0');
      const driftSpeed = parseFloat(tile.getAttribute('data-speed') || '0.06');
      const amp = 2.5 + (idx % 2) * 1.0; // Subtle, calm flotation: 2.5px to 3.5px
      const freq = 0.0011 + (idx % 4) * 0.0002;
      const phase = idx * 1.35;
      return { tile, baseRot, driftSpeed, amp, freq, phase };
    });

    let scrollY = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        scrollY = window.scrollY;
      },
      { passive: true }
    );

    const animateScatter = (now) => {
      tileConfigs.forEach(({ tile, baseRot, driftSpeed, amp, freq, phase }) => {
        const floatY = Math.sin(now * freq + phase) * amp;
        const floatX = Math.cos(now * freq * 0.8 + phase) * (amp * 0.45);
        const scrollShift = -scrollY * driftSpeed;
        const microTilt = baseRot + Math.sin(now * freq * 0.7 + phase) * 0.45;
        tile.style.transform = `translate3d(${floatX.toFixed(2)}px, ${(floatY + scrollShift).toFixed(2)}px, 0) rotate(${microTilt.toFixed(2)}deg)`;
      });
      requestAnimationFrame(animateScatter);
    };

    requestAnimationFrame(animateScatter);
  }

  // 4. Slow Staggered Scroll-Triggered Collection Reveals
  const revealPieces = document.querySelectorAll('.reveal-piece');
  if (revealPieces.length) {
    const pieceObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
            setTimeout(() => {
              entry.target.classList.add('is-visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealPieces.forEach((el) => pieceObserver.observe(el));
  }

  const revealTargets = document.querySelectorAll('.art-card, .card, .section-header, .cta-box');
  revealTargets.forEach((el) => el.classList.add('reveal-on-scroll'));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // 5. Category Filtering (Services / Gallery Page)
  const filterButtons = document.querySelectorAll('.filter-btn');
  const artCards = document.querySelectorAll('.art-card[data-category]');
  if (filterButtons.length && artCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        artCards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          card.style.display = show ? 'flex' : 'none';
          if (show) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  // 6. Artwork Lightbox Modal
  const lightbox = document.getElementById('artLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxOrderBtn = document.getElementById('lightboxOrderBtn');
  const lightboxClose = document.getElementById('lightboxClose');

  if (lightbox && lightboxImg) {
    document.querySelectorAll('.art-card').forEach((card) => {
      const thumb = card.querySelector('.art-thumb');
      const img = card.querySelector('.art-thumb img');
      const title = card.querySelector('h3');
      const meta = card.querySelector('.art-meta');
      const price = card.querySelector('.art-price');

      if (thumb && img && title) {
        thumb.addEventListener('click', () => {
          lightboxImg.src = img.getAttribute('src');
          lightboxImg.alt = img.getAttribute('alt') || title.textContent;
          lightboxTitle.textContent = title.textContent;
          lightboxMeta.textContent = `${meta ? meta.textContent : ''} ${price ? '• ' + price.textContent : ''}`;
          if (lightboxOrderBtn) {
            lightboxOrderBtn.href = `contact.html?mode=order&item=${encodeURIComponent(title.textContent)}`;
          }
          lightbox.classList.add('open');
          lightbox.setAttribute('aria-hidden', 'false');
        });
      }
    });

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    };

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
    });
  }

  // 7. Order / Customization Form Prefill & Submission
  const commissionForm = document.getElementById('commissionForm');
  const prefillNotice = document.getElementById('prefillNotice');
  const serviceSelect = document.getElementById('service');
  const messageField = document.getElementById('message');
  const formStatus = document.getElementById('formStatus');

  if (commissionForm) {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const item = params.get('item');

    if (mode || item) {
      if (serviceSelect) {
        serviceSelect.value = mode === 'custom' ? 'Custom Piece Request' : 'Order Ready Piece';
      }
      if (item && messageField) {
        messageField.value =
          mode === 'custom'
            ? `Hi Nisarg! I'd like to customize "${item}" — preferred color/size: `
            : `Hi Nisarg! I'd like to order "${item}" from Celestial Creates.`;
      }
      if (prefillNotice) {
        prefillNotice.style.display = 'block';
        prefillNotice.textContent = item
          ? `Pre-filled for: ${item} (${mode === 'custom' ? 'Custom Request' : 'Direct Order'})`
          : 'Pre-filled for a Custom Piece Request.';
      }
    }

    commissionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('name')?.value.trim();
      const emailVal = document.getElementById('email')?.value.trim();
      const serviceVal = serviceSelect?.value;
      const msgVal = messageField?.value.trim();

      if (!nameVal || !emailVal || !serviceVal || !msgVal) {
        if (formStatus) {
          formStatus.style.color = '#c93b2b';
          formStatus.textContent = 'Please complete all fields so Nisarg can respond to your request.';
        }
        return;
      }

      if (formStatus) {
        formStatus.style.color = '#1b7a43';
        formStatus.textContent = `Thank you, ${nameVal}! Your ${serviceVal.toLowerCase()} has been recorded. You can also DM @celestial.creates on Instagram for instant updates.`;
      }
      commissionForm.reset();
    });
  }

  // 8. FAQ Accordion
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      if (parent) parent.classList.toggle('open');
    });
  });
});
