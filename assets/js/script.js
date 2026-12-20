document.addEventListener('DOMContentLoaded', function () {

  const nav = document.getElementById('mainNav');
  if (nav) {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  const shapes = [
    { id: 'capsule', name: 'Pill' },
    { id: 'chamfer', name: 'Cyber' },
    { id: 'asymmetric', name: 'Asym' },
    { id: 'squircle', name: 'Squircle' }
  ];

  let currentShapeIndex = 0;
  try {
    const savedShape = localStorage.getItem('navbar-shape');
    if (savedShape) {
      const idx = shapes.findIndex(s => s.id === savedShape);
      if (idx !== -1) currentShapeIndex = idx;
    }
  } catch (e) {}

  function applyShape(index) {
    if (!nav) return;
    const shape = shapes[index];
    shapes.forEach(s => nav.classList.remove(`shape-${s.id}`));
    nav.classList.add(`shape-${shape.id}`);
    nav.setAttribute('data-shape', shape.id);

    document.querySelectorAll('.shape-name').forEach(el => {
      el.textContent = shape.name;
    });

    try {
      localStorage.setItem('navbar-shape', shape.id);
    } catch (e) {}
  }

  applyShape(currentShapeIndex);

  function cycleShape() {
    currentShapeIndex = (currentShapeIndex + 1) % shapes.length;
    applyShape(currentShapeIndex);
  }

  const shapeToggleDesktop = document.getElementById('shapeToggle');
  const shapeToggleMobile = document.getElementById('shapeToggleMobile');
  if (shapeToggleDesktop) shapeToggleDesktop.addEventListener('click', cycleShape);
  if (shapeToggleMobile) shapeToggleMobile.addEventListener('click', cycleShape);

  const collapseEl = document.getElementById('navMenu');
  if (collapseEl && nav) {
    collapseEl.addEventListener('show.bs.collapse', () => {
      nav.classList.add('menu-open');
    });
    collapseEl.addEventListener('hidden.bs.collapse', () => {
      nav.classList.remove('menu-open');
    });
  }

  document.querySelectorAll('#navMenu .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (collapseEl && window.bootstrap) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl);
        bsCollapse.hide();
      }
    });
  });

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#navMenu .nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 140) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }, { passive: true });

  const darkToggles = document.querySelectorAll('#darkToggle, #darkToggleMobile');

  function applyTheme(dark) {
    if (dark) {
      document.body.classList.add('dark');
      darkToggles.forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) icon.className = 'bi bi-sun-fill';
      });
    } else {
      document.body.classList.remove('dark');
      darkToggles.forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) icon.className = 'bi bi-moon-fill';
      });
    }
  }

  let isDark = true;
  try {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme !== null) {
      isDark = savedTheme === 'dark';
    }
  } catch (e) {}
  applyTheme(isDark);

  darkToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      isDark = !isDark;
      applyTheme(isDark);
      try {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      } catch (e) {}
    });
  });

  const fadeEls = document.querySelectorAll('.fade-in-up');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  fadeEls.forEach(el => observer.observe(el));

  const skillsSection = document.getElementById('skills');
  const skillCarousels = document.querySelectorAll('.skills-carousel');
  const prefersReducedMotionEarly = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (skillsSection && skillCarousels.length && !prefersReducedMotionEarly) {
    const carouselStates = [];
    let skillsVisible = true;
    let skillsRafId = null;

    const buildTrack = (state) => {
      const { carousel, track, originals } = state;
      track.innerHTML = '';
      originals.forEach(node => track.appendChild(node.cloneNode(true)));

      const firstOriginal = track.children[0];
      const probeClone = originals[0].cloneNode(true);
      probeClone.setAttribute('aria-hidden', 'true');
      track.appendChild(probeClone);

      const setWidth = probeClone.offsetLeft - firstOriginal.offsetLeft;
      track.removeChild(probeClone);

      if (!setWidth || setWidth <= 0) return;
      state.setWidth = setWidth;

      const minTotalWidth = Math.max(carousel.clientWidth, window.innerWidth) + setWidth * 2;
      const copiesNeeded = Math.max(3, Math.ceil(minTotalWidth / setWidth));

      for (let i = 1; i < copiesNeeded; i++) {
        originals.forEach(node => {
          const clone = node.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          track.appendChild(clone);
        });
      }
    };

    skillCarousels.forEach(carousel => {
      const track = carousel.querySelector('.skills-track');
      if (!track) return;
      const originals = Array.from(track.children).map(node => node.cloneNode(true));
      if (!originals.length) return;

      const state = {
        carousel,
        track,
        originals,
        direction: parseFloat(carousel.dataset.direction) || -1,
        speed: parseFloat(carousel.dataset.speed) || 0.4,
        drift: parseFloat(carousel.dataset.drift) || 0.3,
        setWidth: 0,
        driftOffset: 0,
        currentOffset: 0,
        paused: false
      };

      buildTrack(state);

      carousel.addEventListener('mouseenter', () => { state.paused = true; });
      carousel.addEventListener('mouseleave', () => { state.paused = false; });

      carouselStates.push(state);
    });

    const renderSkillsCarousel = () => {
      if (!skillsVisible || document.hidden) {
        skillsRafId = null;
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;

      for (let i = 0; i < carouselStates.length; i++) {
        const s = carouselStates[i];
        if (!s.setWidth) continue;

        if (!s.paused) {
          s.driftOffset += s.drift * s.direction;
        }

        const targetOffset = s.driftOffset + scrollY * s.speed * s.direction;
        s.currentOffset += (targetOffset - s.currentOffset) * 0.12;

        const wrapped = (((s.currentOffset % s.setWidth) + s.setWidth) % s.setWidth) - s.setWidth;
        s.track.style.transform = `translate3d(${wrapped.toFixed(2)}px, 0, 0)`;
      }

      skillsRafId = requestAnimationFrame(renderSkillsCarousel);
    };

    const startSkillsLoop = () => {
      if (skillsVisible && !document.hidden && !skillsRafId) {
        skillsRafId = requestAnimationFrame(renderSkillsCarousel);
      }
    };

    const skillsObserver = new IntersectionObserver((entries) => {
      skillsVisible = entries[0].isIntersecting;
      startSkillsLoop();
    }, { rootMargin: '200px 0px' });

    skillsObserver.observe(skillsSection);
    document.addEventListener('visibilitychange', startSkillsLoop);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        carouselStates.forEach(buildTrack);
      }, 150);
    }, { passive: true });

    startSkillsLoop();
  }

  document.querySelectorAll('.project-img-wrapper[role="button"]').forEach(wrapper => {
    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        wrapper.click();
      }
    });
  });

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hero = document.getElementById('hero');
  const heroSpotlight = document.getElementById('heroSpotlight');
  const heroPointer = { targetNx: 0, targetNy: 0 };

  if (hero && isFinePointer && !prefersReducedMotion) {
    let clientX = 0;
    let clientY = 0;
    let currentNx = 0;
    let currentNy = 0;
    let currentSpotX = 0;
    let currentSpotY = 0;
    let isHoveringHero = false;
    let heroRafId = null;

    const updateHeroParallax = () => {
      heroRafId = null;
      if (!isHoveringHero) return;

      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const targetNx = (localX / rect.width - 0.5) * 2;
      const targetNy = (localY / rect.height - 0.5) * 2;

      heroPointer.targetNx = targetNx;
      heroPointer.targetNy = targetNy;

      currentNx += (targetNx - currentNx) * 0.18;
      currentNy += (targetNy - currentNy) * 0.18;
      currentSpotX += (localX - currentSpotX) * 0.25;
      currentSpotY += (localY - currentSpotY) * 0.25;

      if (heroSpotlight) {
        heroSpotlight.style.transform = `translate3d(${currentSpotX.toFixed(1)}px, ${currentSpotY.toFixed(1)}px, 0)`;
      }
      hero.style.setProperty('--parallax-x', currentNx.toFixed(3));
      hero.style.setProperty('--parallax-y', currentNy.toFixed(3));

      const settled =
        Math.abs(targetNx - currentNx) < 0.002 &&
        Math.abs(targetNy - currentNy) < 0.002 &&
        Math.abs(localX - currentSpotX) < 0.5 &&
        Math.abs(localY - currentSpotY) < 0.5;

      if (!settled) {
        heroRafId = requestAnimationFrame(updateHeroParallax);
      }
    };

    hero.addEventListener('mouseenter', (e) => {
      const rect = hero.getBoundingClientRect();
      clientX = e.clientX;
      clientY = e.clientY;
      currentSpotX = clientX - rect.left;
      currentSpotY = clientY - rect.top;
      isHoveringHero = true;
      hero.classList.add('is-parallax-active');
      if (!heroRafId) {
        heroRafId = requestAnimationFrame(updateHeroParallax);
      }
    }, { passive: true });

    hero.addEventListener('mousemove', (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (!isHoveringHero) {
        isHoveringHero = true;
        hero.classList.add('is-parallax-active');
      }
      if (!heroRafId) {
        heroRafId = requestAnimationFrame(updateHeroParallax);
      }
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      isHoveringHero = false;
      heroPointer.targetNx = 0;
      heroPointer.targetNy = 0;
      currentNx = 0;
      currentNy = 0;
      if (heroRafId) {
        cancelAnimationFrame(heroRafId);
        heroRafId = null;
      }
      hero.classList.remove('is-parallax-active');
      hero.style.setProperty('--parallax-x', '0');
      hero.style.setProperty('--parallax-y', '0');
    });
  }

  function attach3DTilt(el, { maxTilt = 8, lift = -4, scale = 1.015, innerParallax = 0 } = {}) {
    let clientX = 0;
    let clientY = 0;
    let tiltRafId = null;
    let isTilting = false;

    const applyTilt = () => {
      tiltRafId = null;
      if (!isTilting) return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 2 * maxTilt;
      const rotateX = (0.5 - y) * 2 * maxTilt;

      el.classList.add('is-tilting');
      el.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(${lift}px) scale3d(${scale}, ${scale}, ${scale})`;
      el.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-opacity', '1');
      if (innerParallax) {
        const ix = (0.5 - x) * 2 * innerParallax;
        const iy = (0.5 - y) * 2 * innerParallax;
        el.style.setProperty('--img-x', `${ix.toFixed(1)}px`);
        el.style.setProperty('--img-y', `${iy.toFixed(1)}px`);
      }
    };

    el.addEventListener('mousemove', (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      isTilting = true;
      if (!tiltRafId) {
        tiltRafId = requestAnimationFrame(applyTilt);
      }
    }, { passive: true });

    el.addEventListener('mouseleave', () => {
      isTilting = false;
      if (tiltRafId) {
        cancelAnimationFrame(tiltRafId);
        tiltRafId = null;
      }
      el.classList.remove('is-tilting');
      el.style.transform = '';
      el.style.setProperty('--glare-opacity', '0');
      if (innerParallax) {
        el.style.setProperty('--img-x', '0px');
        el.style.setProperty('--img-y', '0px');
      }
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    const profileWrapper = document.querySelector('.profile-wrapper');
    if (profileWrapper) {
      attach3DTilt(profileWrapper, { maxTilt: 10, lift: -4, scale: 1.02, innerParallax: 10 });
    }
    document.querySelectorAll('.project-card').forEach(card => {
      attach3DTilt(card, { maxTilt: 7, lift: -5, scale: 1.015 });
    });
  }

  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && hero && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    if (ctx) {
      const particles = [];
      const particleCount = 46;
      let width = 0;
      let height = 0;
      let mouseNx = 0;
      let mouseNy = 0;
      let rafId = null;
      let isHeroVisible = true;

      const resizeCanvas = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = hero.clientWidth;
        height = hero.clientHeight;
        heroCanvas.width = Math.floor(width * dpr);
        heroCanvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const initParticles = () => {
        particles.length = 0;
        for (let i = 0; i < particleCount; i++) {
          const depth = 0.25 + Math.random() * 0.75;
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28 * depth,
            vy: (Math.random() - 0.5) * 0.28 * depth,
            radius: 1.1 + depth * 1.8,
            depth
          });
        }
      };

      resizeCanvas();
      initParticles();
      window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
      }, { passive: true });

      const draw = () => {
        if (!isHeroVisible || document.hidden) {
          rafId = null;
          return;
        }
        mouseNx += (heroPointer.targetNx - mouseNx) * 0.06;
        mouseNy += (heroPointer.targetNy - mouseNy) * 0.06;

        ctx.clearRect(0, 0, width, height);
        const darkMode = document.body.classList.contains('dark');
        const dotColor = darkMode ? '240, 240, 255' : '17, 17, 25';
        const lineColor = darkMode ? '165, 180, 252' : '79, 70, 229';
        const maxAlpha = darkMode ? 0.16 : 0.12;
        ctx.lineWidth = 1;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;

          p.px = p.x + mouseNx * p.depth * 26;
          p.py = p.y + mouseNy * p.depth * 26;
        }

        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              const alpha = (1 - distSq / 15000) * maxAlpha;
              ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.stroke();
            }
          }

          ctx.fillStyle = `rgba(${dotColor}, ${(0.25 + a.depth * 0.45).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(a.px, a.py, a.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(draw);
      };

      const startCanvasIfActive = () => {
        if (isHeroVisible && !document.hidden && !rafId) {
          rafId = requestAnimationFrame(draw);
        }
      };

      const heroObserver = new IntersectionObserver((entries) => {
        isHeroVisible = entries[0].isIntersecting;
        startCanvasIfActive();
      }, { threshold: 0.05 });

      document.addEventListener('visibilitychange', startCanvasIfActive);
      heroObserver.observe(hero);
      startCanvasIfActive();
    }
  }

  const customCursor = document.getElementById('customCursor');

  if (customCursor && isFinePointer) {
    document.body.classList.add('has-custom-cursor');

    const interactiveSelector = 'a, button, .btn, [role="button"], input, textarea, select, .project-card, .skill-card';
    let cursorX = -100;
    let cursorY = -100;
    let lastTarget = null;
    let isHoveringInteractive = false;
    let cursorRafId = null;

    const renderCursor = () => {
      cursorRafId = null;
      customCursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
      if (!customCursor.classList.contains('is-visible')) {
        customCursor.classList.add('is-visible');
      }
      customCursor.classList.toggle('is-hovering', isHoveringInteractive);
    };

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      if (e.target !== lastTarget) {
        lastTarget = e.target;
        isHoveringInteractive = e.target instanceof Element && e.target.closest(interactiveSelector) !== null;
      }
      if (!cursorRafId) {
        cursorRafId = requestAnimationFrame(renderCursor);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      customCursor.classList.remove('is-visible');
    });

    document.addEventListener('mouseenter', () => {
      customCursor.classList.add('is-visible');
    });

    document.addEventListener('mousedown', () => {
      customCursor.classList.add('is-clicking');
    });

    document.addEventListener('mouseup', () => {
      customCursor.classList.remove('is-clicking');
    });
  }

  const scrollProgress = document.getElementById('scrollProgress');
  if (scrollProgress) {
    const updateScrollProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyToast = document.getElementById('copyToast');
  const floatingCvBtn = document.getElementById('floatingCvBtn');
  let toastTimer = null;

  const showToast = (message, duration = 1800) => {
    if (!copyToast) return;
    copyToast.textContent = message;
    copyToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      copyToast.classList.remove('show');
    }, duration);
  };

  const cvQrImg = document.getElementById('cvQrImg');
  if (cvQrImg) {
    const cvUrl = new URL('assets/cv.pdf', window.location.href).href;
    const qrParams = new URLSearchParams({
      size: '260x260',
      format: 'svg',
      qzone: '2',
      ecc: 'M',
      color: '000000',
      bgcolor: 'ffffff',
      data: cvUrl,
    });
    cvQrImg.src = `https://api.qrserver.com/v1/create-qr-code/?${qrParams.toString()}`;
  }

  if (copyEmailBtn) {
    let copyBtnTimer = null;

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    };

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'rhendelancheta10@gmail.com';
      try {
        await copyText(email);
        const icon = copyEmailBtn.querySelector('i');
        if (icon) icon.className = 'bi bi-check-lg';
        copyEmailBtn.classList.add('copied');
        showToast('Copied!');

        clearTimeout(copyBtnTimer);
        copyBtnTimer = setTimeout(() => {
          if (icon) icon.className = 'bi bi-copy';
          copyEmailBtn.classList.remove('copied');
        }, 1800);
      } catch (e) {}
    });
  }

});
