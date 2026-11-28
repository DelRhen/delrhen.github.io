document.addEventListener('DOMContentLoaded', function () {

  // FLOATING CENTER ISLAND SCROLL STATE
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

  // NAVBAR SHAPES CONTROLLER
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

  // MOBILE MENU COLLAPSE STATE & AUTO-CLOSE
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

  // ACTIVE LINK ON SCROLL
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

  // DARK / LIGHT THEME TOGGLE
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
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
  }, { threshold: 0.15 });

  fadeEls.forEach(el => observer.observe(el));

  // HERO PARALLAX
  const hero = document.getElementById('hero');
  if (hero) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mouse-x', `${x}%`);
      hero.style.setProperty('--mouse-y', `${y}%`);
    });
  }

});
