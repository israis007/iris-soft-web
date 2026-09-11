/* ==========================================================================
   IRIS SOFT - Interactive Client-Side Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initScrollReveal();
  initCarousel();
  initFormValidation();
  initAiTerminal();
  initInteractiveScenes();
  initContactBigBang();
});

/* ==========================================================================
   Light / Dark Mode Engine
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const sunIcon = themeToggle.querySelector('.sun-icon');
  const moonIcon = themeToggle.querySelector('.moon-icon');
  
  // Read theme from localStorage or default to system dark preference
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  
  if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
    enableLightMode();
  } else {
    enableDarkMode();
  }

  themeToggle.addEventListener('click', () => {
    const isLightMode = document.documentElement.classList.contains('light-mode');
    if (isLightMode) {
      enableDarkMode();
    } else {
      enableLightMode();
    }
  });

  function enableLightMode() {
    document.documentElement.classList.add('light-mode');
    localStorage.setItem('theme', 'light');
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
    document.querySelectorAll('.logo-img').forEach(img => {
      img.src = 'resources/logo_light_theme.png';
    });
  }

  function enableDarkMode() {
    document.documentElement.classList.remove('light-mode');
    localStorage.setItem('theme', 'dark');
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
    document.querySelectorAll('.logo-img').forEach(img => {
      img.src = 'resources/logo_dark_theme.png';
    });
  }
}

/* ==========================================================================
   Mobile Navigation Menu Toggle
   ========================================================================== */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
  });

  // Close mobile menu on clicking any navigation anchor
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('active');
    });
  });

  // Close menu on clicking outside
  document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
      menuToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('remove');
      navMenu.classList.remove('active');
    }
  });
}

/* ==========================================================================
   IntersectionObserver for Elegant Scroll Reveals
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        // Unobserve after revealing to prevent repeated trigger on scrolling
        observer.unobserve(entry.target);
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null, // Viewport
    threshold: 0.15, // Trigger when 15% visible
    rootMargin: '0px 0px -50px 0px' // Slightly offset triggers for natural flow
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
}

/* ==========================================================================
   Contact Big Bang Entrance
   ========================================================================== */
function initContactBigBang() {
  const contact = document.getElementById('contact');
  const canvas = document.getElementById('contact-big-bang-canvas');
  if (!contact || !canvas) return;

  document.documentElement.classList.add('contact-bang-supported');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotionQuery.matches) {
    contact.classList.add('contact-bang-complete');
    return;
  }

  const context = canvas.getContext('2d');
  if (!context) return;

  let viewport = { width: 0, height: 0, ratio: 1 };
  let particles = [];
  let pendingTimer;
  let burstFrame;
  let hasStarted = false;
  let isVisible = false;
  let lastFrameTime = 0;

  const resizeCanvas = () => {
    const rect = contact.getBoundingClientRect();
    viewport = {
      width: rect.width,
      height: rect.height,
      ratio: Math.min(window.devicePixelRatio || 1, 1.5)
    };
    canvas.width = Math.round(viewport.width * viewport.ratio);
    canvas.height = Math.round(viewport.height * viewport.ratio);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    context.setTransform(viewport.ratio, 0, 0, viewport.ratio, 0, 0);
  };

  const createParticles = () => {
    const centerX = viewport.width / 2;
    const centerY = viewport.height * 0.52;
    const colors = ['#56e6ff', '#a17cff', '#ffffff', '#25d366', '#ff5fba'];
    particles = Array.from({ length: 132 }, (_, index) => {
      const angle = (index / 132) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const velocity = 0.35 + Math.random() * 0.9;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        angle,
        cos,
        sin,
        distance: 8 + Math.random() * 34,
        velocity,
        travel: velocity * Math.max(viewport.width, viewport.height) * 0.58,
        size: 1.5 + Math.random() * 3.2,
        trail: 24 + Math.random() * 52,
        color: colors[index % colors.length],
        centerX,
        centerY
      };
    });
  };

  const drawBurst = (startTime) => {
    const now = performance.now();
    if (lastFrameTime && now - lastFrameTime < 20) {
      burstFrame = window.requestAnimationFrame(() => drawBurst(startTime));
      return;
    }
    lastFrameTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / 2200, 1);
    const eased = 1 - ((1 - progress) ** 3);
    context.clearRect(0, 0, viewport.width, viewport.height);
    context.globalCompositeOperation = 'lighter';

    particles.forEach((particle) => {
      const distance = particle.distance + eased * particle.travel;
      const x = particle.centerX + particle.cos * distance;
      const y = particle.centerY + particle.sin * distance;
      const trailDistance = Math.max(3, distance - particle.trail * (1 - progress * 0.5));
      const trailX = particle.centerX + particle.cos * trailDistance;
      const trailY = particle.centerY + particle.sin * trailDistance;
      const alpha = Math.max(0, 1 - Math.max(0, progress - 0.6) / 0.4);

      context.beginPath();
      context.moveTo(trailX, trailY);
      context.lineTo(x, y);
      context.strokeStyle = particle.color;
      context.globalAlpha = alpha * 0.78;
      context.lineWidth = Math.max(1, particle.size);
      context.stroke();

      context.beginPath();
      context.arc(x, y, particle.size * (1 + progress * 0.4), 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.globalAlpha = alpha;
      context.fill();
    });

    context.globalAlpha = Math.max(0, 1 - progress);
    context.beginPath();
    context.arc(viewport.width / 2, viewport.height * 0.52, 28 + eased * 120, 0, Math.PI * 2);
    context.strokeStyle = '#76eaff';
    context.lineWidth = 2.5;
    context.stroke();
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-over';

    if (progress < 1) {
      burstFrame = window.requestAnimationFrame(() => drawBurst(startTime));
    } else {
      context.clearRect(0, 0, viewport.width, viewport.height);
      contact.classList.remove('contact-bang-burst');
      contact.classList.add('contact-bang-complete');
    }
  };

  const launch = () => {
    resizeCanvas();
    createParticles();
    lastFrameTime = 0;
    contact.classList.remove('contact-bang-pending');
    contact.classList.add('contact-bang-burst');
    burstFrame = window.requestAnimationFrame(() => drawBurst(performance.now()));
  };

  const schedule = () => {
    if (hasStarted || pendingTimer) return;
    contact.classList.add('contact-bang-pending');
    pendingTimer = window.setTimeout(() => {
      pendingTimer = null;
      if (!isVisible) {
        contact.classList.remove('contact-bang-pending');
        return;
      }
      hasStarted = true;
      launch();
    }, 6000);
  };

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) {
      schedule();
    } else if (pendingTimer) {
      window.clearTimeout(pendingTimer);
      pendingTimer = null;
      contact.classList.remove('contact-bang-pending');
    }
  }, { threshold: 0.2 });

  observer.observe(contact);
  if (window.location.hash === '#contact') {
    window.setTimeout(() => {
      const rect = contact.getBoundingClientRect();
      isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      if (isVisible) schedule();
    }, 180);
  }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('beforeunload', () => {
    if (pendingTimer) window.clearTimeout(pendingTimer);
    if (burstFrame) window.cancelAnimationFrame(burstFrame);
    observer.disconnect();
  }, { once: true });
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

  if (slides.length <= 1) return;

  let currentIdx = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
  let autoplayId;

  function setActiveSlide(index) {
    currentIdx = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const distance = (slideIndex - currentIdx + slides.length) % slides.length;
      const isActive = distance === 0;
      const isNext = distance === 1;
      const isPrev = distance === slides.length - 1;
      slide.classList.toggle('is-active', isActive);
      slide.classList.toggle('is-next', isNext);
      slide.classList.toggle('is-prev', isPrev);
      slide.classList.toggle('is-far', !isActive && !isNext && !isPrev);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
  }

  nextBtn.addEventListener('click', () => {
    setActiveSlide(currentIdx + 1);
    restartAutoplay();
  });

  prevBtn.addEventListener('click', () => {
    setActiveSlide(currentIdx - 1);
    restartAutoplay();
  });

  const stopAutoplay = () => window.clearInterval(autoplayId);
  const startAutoplay = () => {
    stopAutoplay();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    autoplayId = window.setInterval(() => setActiveSlide(currentIdx + 1), 7200);
  };
  const restartAutoplay = () => {
    startAutoplay();
  };

  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);
  track.addEventListener('focusin', stopAutoplay);
  track.addEventListener('focusout', (event) => {
    if (!track.contains(event.relatedTarget)) startAutoplay();
  });

  setActiveSlide(currentIdx);
  startAutoplay();
}

/* ==========================================================================
   Premium Interactive Contact Form Validation
   ========================================================================== */
function initFormValidation() {
  const form = document.getElementById('project-form');
  if (!form) return;

  const inputs = form.querySelectorAll('.form-input');

  // Input events to toggle custom states
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      // Standardize input state check
      input.checkValidity();
    });

    input.addEventListener('input', () => {
      // Remove visual error once typing resumes
      if (input.validity.valid) {
        input.style.borderColor = '';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // 1. Honeypot check for spam bots
    const honey = form.querySelector('input[name="_honey"]').value;
    if (honey) {
      console.warn("Spam detected via honeypot field.");
      // Fake success to the spam bot
      showSuccessModal();
      form.reset();
      return;
    }

    // 2. Cooldown rate-limiting (60 seconds)
    const lastSubmit = localStorage.getItem('last_submit_time');
    const cooldownPeriod = 60000;
    if (lastSubmit && (Date.now() - parseInt(lastSubmit, 10) < cooldownPeriod)) {
      const remainingSeconds = Math.ceil((cooldownPeriod - (Date.now() - parseInt(lastSubmit, 10))) / 1000);
      showErrorToast(`Por favor, espera ${remainingSeconds} segundos antes de enviar otra consulta.`);
      return;
    }

    let isFormValid = true;
    inputs.forEach(input => {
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
        'Teléfono': document.getElementById('phone').value,
        Mensaje: document.getElementById('message').value,
        _subject: "Nueva consulta desde sitio web IRIsoft"
      };

      fetch("https://formsubmit.co/ajax/97a686d2d3e558a9ea9ca6a972ba8dba", {
        method: "POST",
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(response => response.json())
      .then(data => {
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
        
        // Save submission timestamp to local storage for cooldown
        localStorage.setItem('last_submit_time', Date.now().toString());
        
        showSuccessModal();
        form.reset();
      })
      .catch(error => {
        console.error('Error submitting form:', error);
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
        // Fallback: show success modal anyway so the user experience doesn't break
        showSuccessModal();
        form.reset();
      });
    } else {
      const firstInvalid = form.querySelector('.form-input:invalid');
      if (firstInvalid) {
        firstInvalid.focus();
      }
    }
  });

  function showErrorToast(message) {
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <span>${message}</span>
    `;
    
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      background: 'rgba(255, 0, 100, 0.1)',
      border: '1px solid rgba(255, 0, 100, 0.25)',
      backdropFilter: 'blur(12px)',
      color: '#ff4d80',
      padding: '1rem 1.5rem',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '0.8rem',
      boxShadow: '0 10px 30px rgba(255, 0, 100, 0.15)',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      fontWeight: '600',
      fontSize: '0.9rem',
      zIndex: '10000',
      opacity: '0',
      transform: 'translateY(20px)',
      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    });

    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    }, 50);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 4000);
  }

  function showSuccessModal() {
    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.background = 'rgba(13, 17, 28, 0.85)';
    modal.style.backdropFilter = 'blur(16px)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '2000';
    modal.style.opacity = '0';
    modal.style.transition = 'opacity 0.4s ease';

    const card = document.createElement('div');
    card.className = 'glass-card';
    card.style.padding = '3.5rem';
    card.style.maxWidth = '500px';
    card.style.width = '90%';
    card.style.textAlign = 'center';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.alignItems = 'center';

    card.innerHTML = `
      <div style="width: 64px; height: 64px; border-radius: 50%; background: hsla(186, 100%, 46%, 0.15); border: 1px solid var(--accent-cyan); display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; color: var(--accent-cyan);">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <h3 style="font-size: 1.8rem; margin-bottom: 1rem; font-family: var(--font-heading);">¡Mensaje Recibido!</h3>
      <p style="color: var(--text-secondary); margin-bottom: 2.5rem; font-size: 0.95rem;">Gracias por ponerte en contacto con IRIsoft. Analizaremos tu idea y nos comunicaremos contigo de inmediato para agendar una llamada.</p>
      <button class="btn btn-primary" style="width: 100%;">Entendido</button>
    `;

    modal.appendChild(card);
    document.body.appendChild(modal);

    // Fade in
    setTimeout(() => {
      modal.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 50);

    const closeBtn = card.querySelector('button');
    closeBtn.addEventListener('click', () => {
      modal.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
      setTimeout(() => {
        modal.remove();
      }, 400);
    });
  }
}

/* ==========================================================================
   Section-specific pointer scenes
   ========================================================================== */
function initInteractiveScenes() {
  initTechnologyPills();
  initCollaborationGalaxy();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  initHeroMeteorField();
  initAboutSingularity();
  initCollaborationSnake();
}

function initAiTerminal() {
  const terminal = document.getElementById('ai-terminal');
  const output = document.getElementById('ai-terminal-output');
  const badges = Array.from(document.querySelectorAll('.ai-logo-badge'));
  if (!terminal || !output || !badges.length) return;

  const steps = [
    { name: 'Antigravity', effect: 'arquitectura + código: acelera la base del producto' },
    { name: 'Gemini', effect: 'razonamiento: convierte problemas complejos en decisiones claras' },
    { name: 'ChatGPT', effect: 'ideación: transforma requisitos en flujos y soluciones' },
    { name: 'Claude', effect: 'refactor: limpia, documenta y fortalece el código' },
    { name: 'Canva Pro', effect: 'composición: aterriza piezas visuales listas para comunicar' },
    { name: 'Qwen', effect: 'datos: organiza información y detecta patrones útiles' },
    { name: 'Kimi', effect: 'investigación: resume contexto y encuentra conexiones' },
    { name: 'Manus', effect: 'operación: convierte tareas repetitivas en automatización' },
    { name: 'Midjourney', effect: 'dirección visual: explora conceptos con alto impacto' }
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stepIndex = 0;
  let timerId;

  const activateBadge = () => {
    badges.forEach((badge, index) => {
      badge.classList.toggle('is-active', index === stepIndex);
    });
  };

  const writeLine = (step, animate) => {
    output.replaceChildren();
    const line = document.createElement('div');
    line.className = 'terminal-line';
    const token = document.createElement('span');
    token.className = 'terminal-token';
    token.textContent = `[${step.name}]`;
    const copy = document.createElement('span');
    copy.className = 'terminal-copy';
    line.append(token, document.createTextNode(' '), copy);
    output.appendChild(line);

    if (!animate) {
      copy.textContent = step.effect;
      return;
    }

    let characterIndex = 0;
    const type = () => {
      copy.textContent = step.effect.slice(0, characterIndex);
      characterIndex += 1;
      if (characterIndex <= step.effect.length) {
        timerId = window.setTimeout(type, 28);
      } else {
        timerId = window.setTimeout(() => {
          stepIndex = (stepIndex + 1) % steps.length;
          activateBadge();
          writeLine(steps[stepIndex], true);
        }, 1700);
      }
    };
    type();
  };

  activateBadge();
  writeLine(steps[stepIndex], !reducedMotion);
}

function initHeroMeteorField() {
  const section = document.getElementById('hero');
  const canvas = document.getElementById('hero-meteor-canvas');
  const stage = document.querySelector('.hero-orb-stage');
  if (!section || !canvas || !stage) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const pointer = { x: 0.5, y: 0.5 };
  const size = { width: 0, height: 0, ratio: 1 };
  const orb = { x: 0, y: 0 };
  const particles = [];
  let hasPointer = false;
  let sourceAngle = -0.65;
  let lastFrame = 0;

  const updateOrbPosition = () => {
    const sectionBounds = section.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    orb.x = stageBounds.left - sectionBounds.left + stageBounds.width / 2;
    orb.y = stageBounds.top - sectionBounds.top + stageBounds.height / 2;
  };

  const resize = () => {
    const bounds = section.getBoundingClientRect();
    size.width = bounds.width;
    size.height = bounds.height;
    size.ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(size.width * size.ratio));
    canvas.height = Math.max(1, Math.floor(size.height * size.ratio));
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    updateOrbPosition();

    if (!particles.length) {
      for (let index = 0; index < 28; index += 1) {
        particles.push(createMeteor(index, true));
      }
    }
  };

  const updatePointer = (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = section.getBoundingClientRect();
    pointer.x = clampValue((event.clientX - bounds.left) / bounds.width, 0, 1);
    pointer.y = clampValue((event.clientY - bounds.top) / bounds.height, 0, 1);
    hasPointer = true;

    const pointerX = pointer.x * size.width;
    const pointerY = pointer.y * size.height;
    sourceAngle = Math.atan2(pointerY - orb.y, pointerX - orb.x);
    stage.style.setProperty('--hero-shift-x', `${(pointer.x - 0.5) * 12}px`);
    stage.style.setProperty('--hero-shift-y', `${(pointer.y - 0.5) * 12}px`);
    stage.style.setProperty('--hero-tilt-x', `${(pointer.x - 0.5) * 2.5}deg`);
    stage.style.setProperty('--hero-tilt-y', `${(pointer.y - 0.5) * -2.5}deg`);
    stage.classList.add('is-attracting');
    updateOrbPosition();
  };

  const resetPointer = () => {
    hasPointer = false;
    stage.style.setProperty('--hero-shift-x', '0px');
    stage.style.setProperty('--hero-shift-y', '0px');
    stage.style.setProperty('--hero-tilt-x', '0deg');
    stage.style.setProperty('--hero-tilt-y', '0deg');
    stage.classList.remove('is-attracting');
  };

  function createMeteor(index, initial = false) {
    const angle = initial
      ? (index / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.28
      : sourceAngle + (Math.random() - 0.5) * 0.54;
    const distance = Math.max(size.width, size.height) * (0.54 + Math.random() * 0.45);
    return {
      angle,
      distance,
      progress: initial ? Math.random() * 0.78 : 0,
      speed: 0.14 + Math.random() * 0.12,
      trail: 16 + Math.random() * 30,
      curve: 4 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      size: 1.1 + Math.random() * 1.8
    };
  }

  section.addEventListener('pointermove', updatePointer);
  section.addEventListener('pointerleave', resetPointer);
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(section);
  } else {
    window.addEventListener('resize', resize);
  }

  const draw = (time) => {
    if (!size.width || !size.height) resize();
    updateOrbPosition();

    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = time;
    if (!hasPointer) {
      sourceAngle += delta * 0.11;
    }

    const { width, height, ratio } = size;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';

    const fieldPulse = 1 + Math.sin(time * 0.002) * 0.04;
    [1.3, 1.75, 2.2].forEach((scale, index) => {
      context.beginPath();
      context.strokeStyle = `rgba(104, 213, 255, ${0.045 - index * 0.01})`;
      context.lineWidth = 1;
      context.arc(orb.x, orb.y, 164 * scale * fieldPulse, 0, Math.PI * 2);
      context.stroke();
    });

    particles.forEach((meteor, index) => {
      meteor.progress += meteor.speed * delta;
      if (meteor.progress >= 1) {
        particles[index] = createMeteor(index);
        return;
      }

      const radius = meteor.distance * (1 - meteor.progress);
      const curve = Math.sin(time * 0.002 + meteor.phase + meteor.progress * 7) * meteor.curve * (1 - meteor.progress);
      const directionX = Math.cos(meteor.angle);
      const directionY = Math.sin(meteor.angle);
      const tangentX = -directionY;
      const tangentY = directionX;
      const meteorX = orb.x + directionX * radius + tangentX * curve;
      const meteorY = orb.y + directionY * radius + tangentY * curve;
      const tailRadius = radius + meteor.trail;
      const tailX = orb.x + directionX * tailRadius + tangentX * curve * 0.7;
      const tailY = orb.y + directionY * tailRadius + tangentY * curve * 0.7;

      const trailGradient = context.createLinearGradient(tailX, tailY, meteorX, meteorY);
      trailGradient.addColorStop(0, 'rgba(111, 112, 255, 0)');
      trailGradient.addColorStop(0.72, 'rgba(92, 181, 255, 0.22)');
      trailGradient.addColorStop(1, 'rgba(192, 248, 255, 0.9)');
      context.strokeStyle = trailGradient;
      context.lineWidth = meteor.size;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(meteorX, meteorY);
      context.stroke();

      context.fillStyle = 'rgba(184, 247, 255, 0.95)';
      context.beginPath();
      context.arc(meteorX, meteorY, meteor.size * 1.35, 0, Math.PI * 2);
      context.fill();
    });

    context.globalCompositeOperation = 'source-over';
    window.requestAnimationFrame(draw);
  };

  resize();
  window.requestAnimationFrame(draw);
}

function initAboutSingularity() {
  const section = document.getElementById('quienes-somos');
  const canvas = document.getElementById('about-singularity-canvas');
  if (!section || !canvas) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const size = { width: 0, height: 0, ratio: 1 };
  const particles = Array.from({ length: 54 }, (_, index) => ({
    angle: (index / 54) * Math.PI * 2 + Math.random() * 0.22,
    radius: 120 + Math.random() * 310,
    speed: 0.12 + Math.random() * 0.24,
    size: 0.7 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    stretch: 10 + Math.random() * 24
  }));
  let progress = 0;
  let state = 'hidden';
  let hasBeenVisible = false;
  let lastFrame = 0;
  let lastScrollY = window.scrollY;
  let scrollDirection = 'down';

  const resize = () => {
    const bounds = section.getBoundingClientRect();
    size.width = bounds.width;
    size.height = bounds.height;
    size.ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(size.width * size.ratio));
    canvas.height = Math.max(1, Math.floor(size.height * size.ratio));
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
  };

  const enter = () => {
    state = 'entering';
    section.classList.remove('about-dissolving');
    section.classList.add('about-assembled');
  };

  const exit = () => {
    state = 'exiting';
    section.classList.remove('about-assembled');
    section.classList.add('about-dissolving');
  };

  const updateScrollDirection = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY !== lastScrollY) {
      scrollDirection = currentScrollY > lastScrollY ? 'down' : 'up';
      lastScrollY = currentScrollY;
    }
  };

  window.addEventListener('scroll', updateScrollDirection, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          hasBeenVisible = true;
          progress = Math.min(progress, 0.2);
          enter();
        } else if (hasBeenVisible && scrollDirection === 'down') {
          progress = Math.max(progress, 0.8);
          exit();
        }
      });
    }, { threshold: 0.16 }).observe(section);
  } else {
    hasBeenVisible = true;
    enter();
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(section);
  } else {
    window.addEventListener('resize', resize);
  }

  const draw = (time) => {
    if (!size.width || !size.height) resize();

    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = time;
    if (state === 'entering') {
      progress = Math.min(1, progress + delta * 0.38);
      if (progress === 1) state = 'idle';
    } else if (state === 'exiting') {
      progress = Math.max(0, progress - delta * 1.2);
      if (progress === 0) state = 'hidden';
    } else if (state === 'idle') {
      progress = Math.min(1, progress + delta * 0.5);
    }

    const { width, height, ratio } = size;
    const centerX = width * 0.74;
    const centerY = Math.min(height * 0.34, 360);
    const ease = progress * progress * (3 - 2 * progress);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';

    const halo = context.createRadialGradient(centerX, centerY, 8, centerX, centerY, 390);
    halo.addColorStop(0, `rgba(4, 5, 14, ${0.94 * (0.3 + ease * 0.7)})`);
    halo.addColorStop(0.18, `rgba(66, 33, 123, ${0.22 * (0.3 + ease * 0.7)})`);
    halo.addColorStop(0.55, `rgba(37, 178, 232, ${0.06 * (0.3 + ease * 0.7)})`);
    halo.addColorStop(1, 'rgba(37, 178, 232, 0)');
    context.fillStyle = halo;
    context.beginPath();
    context.arc(centerX, centerY, 390, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(centerX, centerY);
    context.rotate(-0.18);
    context.scale(1, 0.28);
    [84, 104, 128, 154].forEach((radius, index) => {
      context.beginPath();
      context.strokeStyle = `rgba(${94 + index * 20}, ${130 + index * 22}, 255, ${0.08 + ease * 0.12 - index * 0.015})`;
      context.lineWidth = 2.5 - index * 0.35;
      context.arc(0, 0, radius + Math.sin(time * 0.0015 + index) * 3, 0, Math.PI * 2);
      context.stroke();
    });
    context.restore();

    particles.forEach((particle) => {
      particle.angle += particle.speed * delta * (0.55 + ease * 0.9);
      const orbitRadius = particle.radius + Math.sin(time * 0.001 + particle.phase) * 9;
      const radius = state === 'exiting'
        ? orbitRadius * (0.08 + progress * 0.92)
        : orbitRadius * (state === 'entering' ? 1.65 - ease * 0.65 : 1);
      const wave = Math.sin(time * 0.002 + particle.phase) * 6 * (1 - ease * 0.5);
      const x = centerX + Math.cos(particle.angle) * radius;
      const y = centerY + Math.sin(particle.angle) * radius * 0.56 + wave;
      const tailX = centerX + Math.cos(particle.angle) * (radius + particle.stretch);
      const tailY = centerY + Math.sin(particle.angle) * (radius + particle.stretch) * 0.56 + wave;
      const alpha = state === 'hidden' ? 0 : (0.1 + ease * 0.72) * Math.min(1, radius / 70);

      const particleTrail = context.createLinearGradient(tailX, tailY, x, y);
      particleTrail.addColorStop(0, 'rgba(87, 105, 255, 0)');
      particleTrail.addColorStop(0.72, `rgba(105, 163, 255, ${alpha * 0.4})`);
      particleTrail.addColorStop(1, `rgba(190, 245, 255, ${alpha})`);
      context.strokeStyle = particleTrail;
      context.lineWidth = particle.size;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(x, y);
      context.stroke();
    });

    context.globalCompositeOperation = 'source-over';
    context.fillStyle = 'rgba(0, 0, 5, 0.96)';
    context.beginPath();
    context.arc(centerX, centerY, 48 + Math.sin(time * 0.002) * 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = `rgba(135, 224, 255, ${0.32 + ease * 0.3})`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centerX, centerY, 51 + Math.sin(time * 0.002) * 2, 0, Math.PI * 2);
    context.stroke();

    window.requestAnimationFrame(draw);
  };

  resize();
  window.requestAnimationFrame(draw);
}

function initCollaborationGalaxy() {
  const galaxy = document.getElementById('colab-galaxy');
  const detailPanel = document.getElementById('colab-detail-panel');
  const cards = galaxy ? Array.from(galaxy.querySelectorAll('.colab-card')) : [];
  if (!galaxy || !detailPanel || !cards.length) return;

  let selectedIndex = -1;
  let animationFrameId;
  let lastTime = performance.now();
  let bounds = { width: 0, height: 0 };
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia('(max-width: 768px)');
  const nodes = cards.map((card, index) => ({
    card,
    index,
    angle: -Math.PI / 2 + (index / cards.length) * Math.PI * 2,
    speed: (index % 2 === 0 ? 1 : -1) * (0.000045 + (index % 4) * 0.000012),
    radiusX: 0,
    radiusY: 0,
    x: null,
    y: null
  }));

  const updateGeometry = () => {
    const rect = galaxy.getBoundingClientRect();
    if (!rect.width || mobileQuery.matches) return;
    const width = rect.width;
    const height = rect.height;
    const rings = [
      { start: 0, end: 0, radiusX: Math.min(width * 0.06, 72), radiusY: Math.min(height * 0.055, 48) },
      { start: 1, end: 6, radiusX: Math.min(width * 0.2, 270), radiusY: Math.min(height * 0.22, 170) },
      { start: 7, end: cards.length - 1, radiusX: Math.min(width * 0.39, 540), radiusY: Math.min(height * 0.36, 300) }
    ];

    bounds = { width, height };
    nodes.forEach((node) => {
      const ring = rings.find((candidate) => node.index >= candidate.start && node.index <= candidate.end) || rings[2];
      node.radiusX = ring.radiusX;
      node.radiusY = ring.radiusY;
      node.card.style.setProperty('--float-delay', `${(node.index % 7) * -0.55}s`);
    });
  };

  const render = (time) => {
    const delta = Math.min(time - lastTime, 42);
    lastTime = time;

    if (mobileQuery.matches) {
      cards.forEach((card) => {
        card.style.removeProperty('left');
        card.style.removeProperty('top');
      });
      animationFrameId = window.requestAnimationFrame(render);
      return;
    }

    if (!bounds.width) updateGeometry();
    const centerX = bounds.width / 2;
    const centerY = bounds.height / 2;
    const selectedY = Math.max(centerY + bounds.height * 0.22, bounds.height - 58);

    nodes.forEach((node) => {
      node.angle += node.speed * delta;
      const orbitX = centerX + Math.cos(node.angle) * node.radiusX;
      const orbitY = centerY + Math.sin(node.angle) * node.radiusY;
      const targetX = selectedIndex === node.index ? centerX : orbitX;
      const targetY = selectedIndex === node.index ? selectedY : orbitY;
      const easing = reducedMotionQuery.matches ? 1 : Math.min(1, delta * 0.012);

      if (node.x === null || reducedMotionQuery.matches) {
        node.x = targetX;
        node.y = targetY;
      } else {
        node.x += (targetX - node.x) * easing;
        node.y += (targetY - node.y) * easing;
      }

      node.card.style.left = `${node.x}px`;
      node.card.style.top = `${node.y}px`;
    });

    animationFrameId = window.requestAnimationFrame(render);
  };

  const clearDetail = () => {
    selectedIndex = -1;
    detailPanel.classList.remove('has-detail');
    cards.forEach((card) => {
      card.classList.remove('is-selected');
      card.setAttribute('aria-pressed', 'false');
    });
    detailPanel.replaceChildren();
    const placeholder = document.createElement('div');
    placeholder.className = 'colab-detail-placeholder';
    placeholder.innerHTML = '<span class="colab-detail-placeholder-icon" aria-hidden="true">✦</span><p>Selecciona una colaboración de la galaxia para conocer el proyecto.</p>';
    detailPanel.appendChild(placeholder);
  };

  const showDetail = (index) => {
    if (selectedIndex === index) {
      clearDetail();
      return;
    }

    selectedIndex = index;
    detailPanel.classList.add('has-detail');
    cards.forEach((card, cardIndex) => {
      const isSelected = cardIndex === selectedIndex;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', String(isSelected));
    });

    const source = cards[index].querySelector('.colab-card-back');
    if (!source) return;

    const surface = document.createElement('div');
    surface.className = 'colab-detail-surface';
    const content = source.cloneNode(true);
    content.className = 'colab-card-back colab-detail-content';

    const brandRail = document.createElement('aside');
    brandRail.className = 'colab-detail-brand-rail';
    brandRail.innerHTML = '<span class="colab-detail-brand-label">COLABORACIÓN</span>';

    const brandVisual = cards[index].querySelector('.colab-card-front')?.cloneNode(true);
    if (brandVisual) {
      brandVisual.className = 'colab-detail-brand-visual';
      brandVisual.removeAttribute('style');
      brandVisual.querySelector('.company-name')?.removeAttribute('style');
      brandRail.appendChild(brandVisual);
    }

    const brandSources = brandVisual
      ? Array.from(brandVisual.querySelectorAll('.company-logo')).map((logo) => ({
        src: logo.getAttribute('src'),
        alt: logo.getAttribute('alt') || 'Logo de la colaboración'
      }))
      : [];
    const siteLinks = document.createElement('div');
    siteLinks.className = 'colab-site-links';
    Array.from(content.querySelectorAll('.verified-link')).forEach((link, linkIndex) => {
      const logoData = brandSources[linkIndex] || brandSources[0];
      if (logoData?.src) {
        const logo = document.createElement('img');
        logo.className = 'detail-link-logo';
        logo.src = logoData.src;
        logo.alt = '';
        link.prepend(logo);
      }
      link.classList.add('detail-site-button');
      siteLinks.appendChild(link);
    });
    brandRail.appendChild(siteLinks);

    content.querySelector('.colab-links-container')?.remove();
    content.querySelectorAll(':scope > .verified-link').forEach((link) => link.remove());
    surface.appendChild(content);
    surface.appendChild(brandRail);
    detailPanel.replaceChildren(surface);
  };

  cards.forEach((card, index) => {
    const name = card.querySelector('.company-name')?.textContent.trim() || `Colaboración ${index + 1}`;
    card.dataset.name = name;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Ver detalles de ${name}`);
    card.setAttribute('aria-pressed', 'false');
    card.setAttribute('aria-controls', 'colab-detail-panel');
    card.addEventListener('click', () => showDetail(index));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showDetail(index);
      }
    });
  });

  updateGeometry();
  animationFrameId = window.requestAnimationFrame(render);
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateGeometry).observe(galaxy);
  } else {
    window.addEventListener('resize', updateGeometry);
  }

  window.addEventListener('beforeunload', () => window.cancelAnimationFrame(animationFrameId), { once: true });
}

function initTechnologyPills() {
  const pills = document.querySelectorAll('#quienes-somos .pill');
  if (!pills.length) return;

  const iconPaths = {
    mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2"></rect><line x1="10" y1="5.5" x2="14" y2="5.5"></line><circle cx="12" cy="18.5" r="1"></circle>',
    layers: '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z"></path><path d="m4 12 8 4.5 8-4.5"></path><path d="m4 16.5 8 4.5 8-4.5"></path>',
    code: '<path d="m8 8-4 4 4 4"></path><path d="m16 8 4 4-4 4"></path><path d="m14 5-4 14"></path>',
    database: '<ellipse cx="12" cy="5" rx="7" ry="3"></ellipse><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5"></path><path d="M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7"></path>',
    cloud: '<path d="M7.5 18h9.2a4.3 4.3 0 0 0 .7-8.5A5.8 5.8 0 0 0 6.3 8.2 4.1 4.1 0 0 0 7.5 18Z"></path><path d="M12 11v6"></path><path d="m9.5 13.5 2.5-2.5 2.5 2.5"></path>',
    design: '<path d="m15.5 4.5 4 4L9 19H5v-4L15.5 4.5Z"></path><path d="m13 7 4 4"></path><path d="M5 21h14"></path>'
  };

  pills.forEach((pill) => {
    if (pill.querySelector('.pill-icon')) return;
    const label = pill.textContent.trim().toLowerCase();
    let icon = 'code';
    if (/android|ios|flutter|swift|kotlin|dart/.test(label)) icon = 'mobile';
    if (/compose|swiftui|figma/.test(label)) icon = 'design';
    if (/python|docker|jenkins|github|firebase|app check/.test(label)) icon = 'cloud';
    if (/sqlite|room|postgresql|redis/.test(label)) icon = 'database';
    if (/html|css|javascript|typescript|react|next|node|spring|java|api|graphql|llm/.test(label)) icon = 'code';
    if (/firebase/.test(label)) icon = 'cloud';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pill-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = iconPaths[icon];
    pill.style.setProperty('--pill-index', Array.from(pills).indexOf(pill));
    pill.prepend(svg);
  });
}

function initAboutMatrix() {
  const scene = document.getElementById('about-matrix');
  const canvas = document.getElementById('about-matrix-canvas');
  if (!scene || !canvas) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const pointer = { x: 0.5, y: 0.5 };
  const easedPointer = { x: 0.5, y: 0.5 };
  const size = { width: 0, height: 0, ratio: 1 };

  const resize = () => {
    const bounds = scene.getBoundingClientRect();
    size.width = bounds.width;
    size.height = bounds.height;
    size.ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(size.width * size.ratio));
    canvas.height = Math.max(1, Math.floor(size.height * size.ratio));
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
  };

  const updatePointer = (event) => {
    const bounds = scene.getBoundingClientRect();
    pointer.x = clampValue((event.clientX - bounds.left) / bounds.width, 0, 1);
    pointer.y = clampValue((event.clientY - bounds.top) / bounds.height, 0, 1);
  };

  const resetPointer = () => {
    pointer.x = 0.5;
    pointer.y = 0.5;
  };

  scene.addEventListener('pointermove', updatePointer);
  scene.addEventListener('pointerleave', resetPointer);
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(scene);
  } else {
    window.addEventListener('resize', resize);
  }

  const draw = (time) => {
    if (!size.width || !size.height) {
      resize();
    }

    easedPointer.x += (pointer.x - easedPointer.x) * 0.08;
    easedPointer.y += (pointer.y - easedPointer.y) * 0.08;

    const { width, height, ratio } = size;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const columns = Math.max(7, Math.floor(width / 44));
    const rows = 4;
    const paddingX = 24;
    const paddingY = 30;
    const gapX = (width - paddingX * 2) / (columns - 1);
    const gapY = (height - paddingY * 2) / (rows - 1);
    const focusX = easedPointer.x * width;
    const focusY = easedPointer.y * height;
    const points = [];

    for (let row = 0; row < rows; row += 1) {
      points[row] = [];
      for (let column = 0; column < columns; column += 1) {
        const baseX = paddingX + column * gapX;
        const baseY = paddingY + row * gapY;
        const distance = Math.hypot(baseX - focusX, baseY - focusY);
        const influence = Math.max(0, 1 - distance / 170);
        const drift = Math.sin(time * 0.0012 + column * 0.8 + row) * 0.7;
        points[row][column] = {
          x: baseX + (focusX - baseX) * influence * 0.12 + drift,
          y: baseY + (focusY - baseY) * influence * 0.12,
          influence
        };
      }
    }

    context.lineWidth = 1;
    context.lineCap = 'round';
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const point = points[row][column];
        const neighbors = [points[row][column + 1], points[row + 1]?.[column]];
        neighbors.forEach((neighbor) => {
          if (!neighbor) return;
          const glow = Math.max(point.influence, neighbor.influence);
          context.strokeStyle = `rgba(84, 220, 255, ${0.08 + glow * 0.32})`;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(neighbor.x, neighbor.y);
          context.stroke();
        });
      }
    }

    points.flat().forEach((point) => {
      const radius = 1.4 + point.influence * 2.8;
      if (point.influence > 0.05) {
        context.beginPath();
        context.fillStyle = `rgba(75, 221, 255, ${0.06 + point.influence * 0.16})`;
        context.arc(point.x, point.y, radius * 4.2, 0, Math.PI * 2);
        context.fill();
      }
      context.beginPath();
      context.fillStyle = point.influence > 0.16 ? '#65e5ff' : 'rgba(170, 218, 255, 0.62)';
      context.arc(point.x, point.y, radius, 0, Math.PI * 2);
      context.fill();
    });

    context.beginPath();
    context.strokeStyle = 'rgba(110, 231, 255, 0.62)';
    context.lineWidth = 1;
    context.arc(focusX, focusY, 12 + Math.sin(time * 0.004) * 2, 0, Math.PI * 2);
    context.stroke();

    window.requestAnimationFrame(draw);
  };

  resize();
  window.requestAnimationFrame(draw);
}

function initCollaborationSnake() {
  const scene = document.getElementById('colab-snake');
  const canvas = document.getElementById('colab-snake-canvas');
  if (!scene || !canvas) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const pointer = { x: 0.5, y: 0.42 };
  const size = { width: 0, height: 0, ratio: 1 };
  let head = { x: 0, y: 0 };
  let trail = [];
  let hasPointer = false;

  const resize = () => {
    const bounds = scene.getBoundingClientRect();
    size.width = bounds.width;
    size.height = bounds.height;
    size.ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(size.width * size.ratio));
    canvas.height = Math.max(1, Math.floor(size.height * size.ratio));
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    if (!head.x && !head.y) {
      head = { x: size.width * 0.62, y: Math.min(110, size.height * 0.1) };
      trail = Array.from({ length: 72 }, (_, index) => ({
        x: head.x - index * 4.5,
        y: head.y + Math.sin(index * 0.35) * (2 + index * 0.04)
      }));
    }
  };

  scene.parentElement.addEventListener('pointermove', (event) => {
    const bounds = scene.parentElement.getBoundingClientRect();
    pointer.x = clampValue((event.clientX - bounds.left) / bounds.width, 0, 1);
    pointer.y = clampValue((event.clientY - bounds.top) / bounds.height, 0, 1);
    hasPointer = true;
  });

  scene.parentElement.addEventListener('pointerleave', () => {
    hasPointer = false;
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(scene);
  } else {
    window.addEventListener('resize', resize);
  }

  const draw = (time) => {
    if (!size.width || !size.height) resize();

    const idleX = size.width * (0.62 + Math.sin(time * 0.0007) * 0.16);
    const idleY = Math.min(110, size.height * 0.1) + Math.cos(time * 0.001) * 24;
    const targetX = hasPointer ? pointer.x * size.width : idleX;
    const targetY = hasPointer ? pointer.y * size.height : idleY;
    head.x += (targetX - head.x) * 0.13;
    head.y += (targetY - head.y) * 0.13;
    trail.unshift({ x: head.x, y: head.y });
    trail = trail.slice(0, 72);

    const { width, height, ratio } = size;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';
    context.lineCap = 'round';

    for (let index = trail.length - 1; index > 0; index -= 1) {
      const tail = trail[index];
      const next = trail[index - 1];
      const strength = 1 - index / trail.length;
      const wave = Math.sin(time * 0.0026 + index * 0.34) * (1 + strength * 3);
      const nextWave = Math.sin(time * 0.0026 + (index - 1) * 0.34) * (1 + strength * 3);
      const alpha = 0.08 + strength * 0.82;
      context.strokeStyle = `rgba(${68 + strength * 80}, ${132 + strength * 90}, 255, ${alpha})`;
      context.lineWidth = 1.25 + strength * 9;
      context.beginPath();
      context.moveTo(tail.x, tail.y + wave);
      context.lineTo(next.x, next.y + nextWave);
      context.stroke();
    }

    const trailGradient = context.createLinearGradient(
      trail[trail.length - 1].x,
      trail[trail.length - 1].y,
      head.x,
      head.y
    );
    trailGradient.addColorStop(0, 'rgba(83, 127, 255, 0.18)');
    trailGradient.addColorStop(0.72, 'rgba(76, 204, 255, 0.56)');
    trailGradient.addColorStop(1, 'rgba(193, 247, 255, 0.92)');
    context.strokeStyle = trailGradient;
    context.lineWidth = 2.4;
    context.beginPath();
    context.moveTo(trail[trail.length - 1].x, trail[trail.length - 1].y);
    trail.slice().reverse().forEach((point) => context.lineTo(point.x, point.y));
    context.stroke();

    const headGlow = context.createRadialGradient(head.x, head.y, 0, head.x, head.y, 38);
    headGlow.addColorStop(0, 'rgba(111, 239, 255, 0.95)');
    headGlow.addColorStop(0.22, 'rgba(111, 239, 255, 0.3)');
    headGlow.addColorStop(1, 'rgba(111, 239, 255, 0)');
    context.fillStyle = headGlow;
    context.beginPath();
    context.arc(head.x, head.y, 38, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#b9f7ff';
    context.beginPath();
    context.arc(head.x, head.y, 4.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(108, 231, 255, 0.7)';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(head.x, head.y, 13 + Math.sin(time * 0.005) * 2, 0, Math.PI * 2);
    context.stroke();
    context.globalCompositeOperation = 'source-over';

    window.requestAnimationFrame(draw);
  };

  resize();
  window.requestAnimationFrame(draw);
}

function clampValue(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}
