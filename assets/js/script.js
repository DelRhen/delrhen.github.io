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
  const savedShape = localStorage.getItem('navbar-shape');
  if (savedShape) {
    const idx = shapes.findIndex(s => s.id === savedShape);
    if (idx !== -1) currentShapeIndex = idx;
  }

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
  if (hero && isFinePointer && !prefersReducedMotion) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      hero.classList.add('is-parallax-active');
      hero.style.setProperty('--mouse-x', `${xPct}%`);
      hero.style.setProperty('--mouse-y', `${yPct}%`);
      hero.style.setProperty('--parallax-x', nx.toFixed(3));
      hero.style.setProperty('--parallax-y', ny.toFixed(3));
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      hero.classList.remove('is-parallax-active');
      hero.style.setProperty('--parallax-x', '0');
      hero.style.setProperty('--parallax-y', '0');
    });
  }

  function attach3DTilt(el, { maxTilt = 8, lift = -4, scale = 1.015 } = {}) {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 2 * maxTilt;
      const rotateX = (0.5 - y) * 2 * maxTilt;

      el.classList.add('is-tilting');
      el.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(${lift}px) scale3d(${scale}, ${scale}, ${scale})`;
      el.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-opacity', '1');
    }, { passive: true });

    el.addEventListener('mouseleave', () => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
      el.style.setProperty('--glare-opacity', '0');
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    const profileWrapper = document.querySelector('.profile-wrapper');
    if (profileWrapper) {
      attach3DTilt(profileWrapper, { maxTilt: 10, lift: -4, scale: 1.02 });
    }
    document.querySelectorAll('.project-card').forEach(card => {
      attach3DTilt(card, { maxTilt: 7, lift: -5, scale: 1.015 });
    });
  }

  const customCursor = document.getElementById('customCursor');

  if (customCursor && isFinePointer) {
    document.body.classList.add('has-custom-cursor');

    const interactiveSelector = 'a, button, .btn, [role="button"], input, textarea, select, .project-card, .skill-card';

    document.addEventListener('mousemove', (e) => {
      customCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      if (!customCursor.classList.contains('is-visible')) {
        customCursor.classList.add('is-visible');
      }
      const isInteractive = e.target instanceof Element && e.target.closest(interactiveSelector) !== null;
      customCursor.classList.toggle('is-hovering', isInteractive);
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

  if (floatingCvBtn) {
    floatingCvBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('CV download coming soon!', 2000);
    });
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
