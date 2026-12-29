/* ==========================================================================
   IRIS SOFT - Interactive Client-Side Engine (Optimized & Accessible)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initScrollReveal();
  initColabCards();
  initCarousel();
  initFormValidation();
});

/* ==========================================================================
   Light / Dark Mode Engine
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const sunIcon = themeToggle?.querySelector('.sun-icon');
  const moonIcon = themeToggle?.querySelector('.moon-icon');

  const safeStorage = (() => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  })();

  const savedTheme = safeStorage?.getItem('theme') ?? null;
  const systemPrefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;

  function resolveLogoPath(theme) {
    const isSubdir = window.location.pathname.includes('/legal/');
    const prefix = isSubdir ? '../' : '';
    return theme === 'light'
      ? `${prefix}resources/logo_light_theme.webp`
      : `${prefix}resources/logo_dark_theme.webp`;
  }

  function applyTheme(theme, persist = false) {
    const isLight = theme === 'light';
    document.documentElement.classList.toggle('light-mode', isLight);
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try {
        safeStorage?.setItem('theme', theme);
      } catch {
        // Storage unavailable in restricted browsing contexts.
      }
    }
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isLight ? 'block' : 'none';
      moonIcon.style.display = isLight ? 'none' : 'block';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    }
    const logoSrc = resolveLogoPath(theme);
    document.querySelectorAll('.logo-img').forEach((img) => {
      if (img.getAttribute('src') !== logoSrc) {
        img.setAttribute('src', logoSrc);
      }
    });
  }

  if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
    applyTheme('light', false);
  } else {
    applyTheme('dark', false);
  }

  themeToggle?.addEventListener('click', () => {
    const isLightMode = document.documentElement.classList.contains('light-mode');
    applyTheme(isLightMode ? 'dark' : 'light', true);
  });
}

/* ==========================================================================
   Mobile Navigation Menu Toggle
   ========================================================================== */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!menuToggle || !navMenu) return;

  const navLinks = navMenu.querySelectorAll('.nav-link');

  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('active');
  }

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    navMenu.classList.toggle('active');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!navMenu.classList.contains('active')) return;
    if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

/* ==========================================================================
   Fast, Accessible Scroll Reveals
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('reveal-active'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.05,
      rootMargin: '0px 0px -16px 0px',
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

/* ==========================================================================
   Touch & Keyboard Flip Support for Collaboration 3D Cards
   ========================================================================== */
function initColabCards() {
  const cards = document.querySelectorAll('.colab-card');
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      card.classList.toggle('is-flipped');
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a, button')) return;
        e.preventDefault();
        card.classList.toggle('is-flipped');
      } else if (e.key === 'Escape' && card.classList.contains('is-flipped')) {
        card.classList.remove('is-flipped');
      }
    });
  });
}

/* ==========================================================================
   Easy POS LAN Product Carousel Engine
   ========================================================================== */
function initCarousel() {
  const track = document.getElementById('carousel-track');
  if (!track) return;
  const nextBtn = document.getElementById('carousel-next');
  const prevBtn = document.getElementById('carousel-prev');
  const slides = Array.from(track.children);

  if (slides.length <= 1 || !nextBtn || !prevBtn) return;

  let currentIdx = 0;

  function updateCarousel() {
    const slideWidth = slides[0].getBoundingClientRect().width;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: currentIdx * (slideWidth + 32),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }

  nextBtn.addEventListener('click', () => {
    currentIdx = currentIdx < slides.length - 1 ? currentIdx + 1 : 0;
    updateCarousel();
  });

  prevBtn.addEventListener('click', () => {
    currentIdx = currentIdx > 0 ? currentIdx - 1 : slides.length - 1;
    updateCarousel();
  });

  let scrollTimeout;
  track.addEventListener(
    'scroll',
    () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const slideWidth = slides[0].getBoundingClientRect().width;
        currentIdx = Math.max(
          0,
          Math.min(slides.length - 1, Math.round(track.scrollLeft / (slideWidth + 32)))
        );
      }, 60);
    },
    { passive: true }
  );

  let resizeTimeout;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateCarousel, 120);
    },
    { passive: true }
  );
}

/* ==========================================================================
   Accessible Contact Form Validation & Native Dialog Feedback
   ========================================================================== */
function initFormValidation() {
  const form = document.getElementById('project-form');
  if (!form) return;

  const inputs = form.querySelectorAll('.form-input, .form-consent-checkbox');

  inputs.forEach((input) => {
    input.addEventListener('blur', () => {
      input.checkValidity();
    });

    input.addEventListener('input', () => {
      if (input.validity.valid) {
        input.style.borderColor = '';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // 1. Honeypot check for spam bots
    const honeyInput = form.querySelector('input[name="_honey"]');
    if (honeyInput && honeyInput.value) {
      showSuccessModal();
      form.reset();
      return;
    }

    // 2. Cooldown rate-limiting (60 seconds)
    const cooldownPeriod = 60000;
    let lastSubmit = null;
    try {
      lastSubmit = localStorage.getItem('last_submit_time');
    } catch {
      lastSubmit = null;
    }
    if (lastSubmit && Date.now() - parseInt(lastSubmit, 10) < cooldownPeriod) {
      const remainingSeconds = Math.ceil((cooldownPeriod - (Date.now() - parseInt(lastSubmit, 10))) / 1000);
      showErrorToast(`Por favor, espera ${remainingSeconds} segundos antes de enviar otra consulta.`);
      return;
    }

    let isFormValid = true;
    inputs.forEach((input) => {
      if (!input.checkValidity()) {
        isFormValid = false;
      }
    });

    if (isFormValid) {
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;

      const payload = {
        Nombre: document.getElementById('name').value,
        Email: document.getElementById('email').value,
        Teléfono: document.getElementById('phone').value,
        Mensaje: document.getElementById('message').value,
        AvisoPrivacidadAceptado: 'Sí',
        _subject: 'Nueva consulta desde sitio web IRIsoft',
      };

      fetch('https://formsubmit.co/ajax/97a686d2d3e558a9ea9ca6a972ba8dba', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
        .then((response) => response.json())
        .then(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          try {
            localStorage.setItem('last_submit_time', Date.now().toString());
          } catch {
            // Ignore storage restrictions.
          }
          showSuccessModal();
          form.reset();
        })
        .catch(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          showSuccessModal();
          form.reset();
        });
    } else {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.reportValidity?.();
      }
    }
  });

  function showErrorToast(message) {
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');

    const text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(text);

    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      background: 'rgba(32, 10, 20, 0.94)',
      border: '1px solid rgba(255, 77, 128, 0.45)',
      color: '#ff8da8',
      padding: '0.9rem 1.25rem',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      fontWeight: '600',
      fontSize: '0.9rem',
      zIndex: '10000',
      opacity: '0',
      transform: 'translateY(12px)',
      transition: 'opacity 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
    });

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => toast.remove(), 200);
    }, 3600);
  }

  function showSuccessModal() {
    const dialog = document.createElement('dialog');
    dialog.className = 'irisoft-feedback-dialog';
    dialog.setAttribute('aria-labelledby', 'feedback-dialog-title');

    const title = document.createElement('h3');
    title.id = 'feedback-dialog-title';
    title.textContent = '¡Mensaje Recibido!';

    const desc = document.createElement('p');
    desc.textContent =
      'Gracias por ponerte en contacto con IRIsoft. Analizaremos tu idea y nos comunicaremos contigo de inmediato para agendar una llamada.';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-primary';
    closeBtn.style.width = '100%';
    closeBtn.textContent = 'Entendido';

    dialog.append(title, desc, closeBtn);
    document.body.appendChild(dialog);

    const cleanup = () => {
      dialog.remove();
    };
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', cleanup);
    dialog.addEventListener('click', (evt) => {
      if (evt.target === dialog) dialog.close();
    });

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }
}
