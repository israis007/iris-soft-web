/* ==========================================================================
   IRIsoft Creative Studio - Lazy Viewport Video Controller
   Eliminates eager 16MB+ video download on page load & respects reduced motion
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // 1. Hero background video with accessible pause/play control (WCAG 2.2.2)
  const heroVideo = document.querySelector('.hero-video-bg video');
  const heroToggle = document.getElementById('hero-video-toggle');
  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      if (heroToggle) heroToggle.textContent = 'Reproducir fondo';
    } else {
      const startHero = () => {
        heroVideo.play().catch(() => {});
      };
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(startHero, { timeout: 800 });
      } else {
        setTimeout(startHero, 150);
      }
    }

    heroToggle?.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        heroToggle.textContent = 'Pausar fondo';
        heroToggle.setAttribute('aria-label', 'Pausar video decorativo de fondo');
      } else {
        heroVideo.pause();
        heroToggle.textContent = 'Reproducir fondo';
        heroToggle.setAttribute('aria-label', 'Reproducir video decorativo de fondo');
      }
    });
  }

  // 2. Showcase device mockup videos: load & play lazily when intersecting viewport
  const mockups = document.querySelectorAll('.device-mockup');
  if (!mockups.length) return;

  const userPaused = new WeakSet();

  function syncPlayIcons(playIcon, pauseIcon, isPlaying) {
    if (playIcon) playIcon.style.display = isPlaying ? 'none' : 'block';
    if (pauseIcon) pauseIcon.style.display = isPlaying ? 'block' : 'none';
  }

  function ensureSource(video) {
    if (video.dataset.src && !video.getAttribute('src')) {
      video.setAttribute('src', video.dataset.src);
      video.load();
    }
  }

  const videoObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const video = entry.target;
              const mockup = video.closest('.device-mockup');
              const playIcon = mockup?.querySelector('.play-svg');
              const pauseIcon = mockup?.querySelector('.pause-svg');

              if (entry.isIntersecting) {
                ensureSource(video);
                if (!prefersReducedMotion && !userPaused.has(video)) {
                  video
                    .play()
                    .then(() => syncPlayIcons(playIcon, pauseIcon, true))
                    .catch(() => syncPlayIcons(playIcon, pauseIcon, false));
                }
              } else if (!video.paused) {
                video.pause();
                syncPlayIcons(playIcon, pauseIcon, false);
              }
            });
          },
          { rootMargin: '120px 0px', threshold: 0.15 }
        )
      : null;

  mockups.forEach((mockup) => {
    const video = mockup.querySelector('video');
    const playPauseBtn = mockup.querySelector('.video-play-pause-btn');
    const muteBtn = mockup.querySelector('.video-mute-btn');
    if (!video || !playPauseBtn || !muteBtn) return;

    const playIcon = playPauseBtn.querySelector('.play-svg');
    const pauseIcon = playPauseBtn.querySelector('.pause-svg');
    const muteIcon = muteBtn.querySelector('.mute-svg');
    const unmuteIcon = muteBtn.querySelector('.unmute-svg');

    syncPlayIcons(playIcon, pauseIcon, false);

    if (videoObserver) {
      videoObserver.observe(video);
    }

    const togglePlayback = () => {
      ensureSource(video);
      if (video.paused) {
        userPaused.delete(video);
        video
          .play()
          .then(() => syncPlayIcons(playIcon, pauseIcon, true))
          .catch(() => {});
      } else {
        userPaused.add(video);
        video.pause();
        syncPlayIcons(playIcon, pauseIcon, false);
      }
    };

    playPauseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayback();
    });

    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      if (muteIcon && unmuteIcon) {
        muteIcon.style.display = video.muted ? 'block' : 'none';
        unmuteIcon.style.display = video.muted ? 'none' : 'block';
      }
    });

    mockup.querySelector('.screen-content')?.addEventListener('click', (e) => {
      if (e.target.closest('.video-overlay-controls')) return;
      togglePlayback();
    });
  });
});
