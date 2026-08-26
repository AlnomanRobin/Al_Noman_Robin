'use strict';

/* ═══════════════════════════════════════
   THEME TOGGLE (Day / Night Mode)
═══════════════════════════════════════ */
(function initTheme() {
  const btn  = document.getElementById('theme-toggle');
  const html = document.documentElement;

  // Check persisted theme or default to dark
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    html.classList.add('light-mode');
  } else {
    html.classList.remove('light-mode');
  }

  if (btn) {
    btn.addEventListener('click', () => {
      html.classList.toggle('light-mode');
      const isLight = html.classList.contains('light-mode');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
  }
})();

/* ═══════════════════════════════════════
   LOADER – NEURAL CANVAS
═══════════════════════════════════════ */
(function initLoader() {
  const canvas = document.getElementById('neural-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let nodes = [], animId;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  });

  function makeNode() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r: Math.random() * 2 + 1
    };
  }

  const nodeCount = window.innerWidth < 768 ? 35 : 60;
  for (let i = 0; i < nodeCount; i++) nodes.push(makeNode());

  function drawNeural() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,209,240,0.9)';
      ctx.fill();
    });

    const maxDist = window.innerWidth < 768 ? 120 : 160;
    nodes.forEach((a, i) => {
      nodes.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,209,240,${(1 - d / maxDist) * 0.4})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    });
    animId = requestAnimationFrame(drawNeural);
  }
  drawNeural();

  /* Progress bar */
  const bar     = document.getElementById('loader-bar');
  const percent = document.getElementById('loader-percent');
  const label   = document.getElementById('loader-label');
  const code    = document.getElementById('loader-code');
  const loader  = document.getElementById('loader');

  const phases = [
    { pct: 20, label: 'LOADING MODULES', code: 'import neural_core...' },
    { pct: 45, label: 'CALIBRATING SENSORS', code: 'calibrate(sensors=True)' },
    { pct: 70, label: 'CONNECTING NODES', code: 'build_graph(nodes=64)' },
    { pct: 90, label: 'BOOTING INTERFACE', code: 'render.start()' },
    { pct: 100, label: 'SYSTEM READY', code: '> WELCOME, ROBIN' }
  ];

  let current = 0, p = 0;
  document.body.classList.add('loader-active');

  function tick() {
    if (current >= phases.length) {
      setTimeout(hideLoader, 350);
      return;
    }
    const target = phases[current].pct;
    if (p < target) {
      p = Math.min(p + 1.4, target);
      if (bar) bar.style.width = p + '%';
      if (percent) percent.textContent = Math.round(p) + '%';
      if (p >= target) {
        if (label) label.textContent = phases[current].label;
        if (code) code.textContent  = phases[current].code;
        current++;
        setTimeout(tick, 220);
      } else {
        setTimeout(tick, 16);
      }
    }
  }
  setTimeout(tick, 300);

  function hideLoader() {
    cancelAnimationFrame(animId);
    if (loader) loader.classList.add('hidden');
    document.body.classList.remove('loader-active');
    initParticles();
    initReveal();
    initCounters();
    initTyped();
  }
})();

/* ═══════════════════════════════════════
   PARTICLE BACKGROUND
═══════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();

  function createParticles() {
    const isMobile = window.innerWidth < 768;
    const densityDivisor = isMobile ? 22000 : 14000;
    const count = Math.min(Math.floor((canvas.width * canvas.height) / densityDivisor), isMobile ? 45 : 100);

    return Array.from({ length: Math.max(count, 20) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      color: Math.random() > 0.6 ? 'rgba(0,209,240,' : (Math.random() > 0.5 ? 'rgba(139,92,246,' : 'rgba(34,197,94,')
    }));
  }

  particles = createParticles();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      particles = createParticles();
    }, 150);
  });

  let mouse = { x: -9999, y: -9999 };
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const maxLinkDist = window.innerWidth < 768 ? 70 : 100;
    const isTouch = !window.matchMedia('(hover: hover)').matches;

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      if (!isTouch) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const md = Math.hypot(dx, dy);
        if (md < 100) {
          p.x += dx / md * 0.8;
          p.y += dy / md * 0.8;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + '0.7)';
      ctx.fill();
    });

    particles.forEach((a, i) => {
      particles.slice(i + 1, i + 5).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxLinkDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,209,240,${(1 - d / maxLinkDist) * 0.12})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });
    requestAnimationFrame(draw);
  }
  draw();
}

/* ═══════════════════════════════════════
   TYPED TEXT
═══════════════════════════════════════ */
function initTyped() {
  const el = document.getElementById('typed-text');
  if (!el) return;
  const roles = [
    'CS Engineer',
    '1st President, DIU Robotics Club',
    'ML Researcher',
    'Web Developer',
    'Problem Solver'
  ];
  let ri = 0, ci = 0, deleting = false;

  function type() {
    const current = roles[ri];
    if (!deleting) {
      el.textContent = current.slice(0, ++ci);
      if (ci === current.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      el.textContent = current.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
      }
    }
    setTimeout(type, deleting ? 55 : 80);
  }
  type();
}

/* ═══════════════════════════════════════
   NAVBAR & RESPONSIVE MOBILE MENU
═══════════════════════════════════════ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const scrollTopBtn = document.getElementById('scroll-top');
  let lastScrollY = window.scrollY;

  function closeMenu() {
    if (!hamburger || !mobileMenu) return;
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  function toggleMenu() {
    if (!hamburger || !mobileMenu) return;
    const willOpen = !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', willOpen);
    mobileMenu.classList.toggle('open', willOpen);
    hamburger.setAttribute('aria-expanded', String(willOpen));
    document.body.classList.toggle('menu-open', willOpen);
  }

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    if (navbar) {
      navbar.classList.toggle('scrolled', currentScrollY > 20);
      // Only hide navbar when scrolling down and mobile menu is not active
      if (!hamburger.classList.contains('open')) {
        navbar.classList.toggle('nav-hidden', currentScrollY > lastScrollY && currentScrollY > 80);
      }
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', currentScrollY > 350);
    }
    lastScrollY = currentScrollY;
  }, { passive: true });

  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });
  }

  // Close mobile menu on clicking any navigation link
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close mobile menu on clicking outside
  document.addEventListener('click', (e) => {
    if (mobileMenu && mobileMenu.classList.contains('open')) {
      if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
        closeMenu();
      }
    }
  });

  // Close mobile menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  // Auto-close menu when resizing to desktop viewport
  window.addEventListener('resize', () => {
    if (window.innerWidth > 992 && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();

/* ═══════════════════════════════════════
   ACTIVE NAV LINK SYNCHRONIZATION
═══════════════════════════════════════ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('.nav-link[data-section]');
  const mobileLinks  = document.querySelectorAll('.mobile-nav-link[data-section]');

  function onScroll() {
    let current = '';
    const scrollPos = window.scrollY;
    const navOffset = 140;

    sections.forEach(sec => {
      const top = sec.offsetTop - navOffset;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = sec.id;
      }
    });

    if (!current && sections.length > 0) {
      current = sections[0].id;
    }

    desktopLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });

    mobileLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ═══════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════ */
function initReveal() {
  const opts = { threshold: 0.08, rootMargin: '0px 0px -40px 0px' };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.classList.contains('reveal-item')
          ? (Array.from(entry.target.parentElement.children).indexOf(entry.target)) * 60
          : 0;
        setTimeout(() => entry.target.classList.add('visible'), Math.min(delay, 300));
        io.unobserve(entry.target);
      }
    });
  }, opts);

  document.querySelectorAll('.reveal, .reveal-item').forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════ */
function initCounters() {
  const opts = { threshold: 0.3 };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10) || 0;
        let current = 0;
        const step = Math.max(Math.ceil(target / 30), 1);
        const interval = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current;
          if (current >= target) clearInterval(interval);
        }, 35);
        io.unobserve(el);
      }
    });
  }, opts);

  document.querySelectorAll('.stat-num[data-target]').forEach(el => io.observe(el));
}

/* ═══════════════════════════════════════
   PROJECT FILTER
═══════════════════════════════════════ */
(function initFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? '' : 'none';
      });
    });
  });
})();

/* ═══════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════ */
(function initForm() {
  const form   = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = document.getElementById('form-name').value.trim();
    const email   = document.getElementById('form-email').value.trim();
    const subject = document.getElementById('form-subject').value.trim();
    const message = document.getElementById('form-message').value.trim();

    if (!name || !email || !subject || !message) {
      status.textContent = 'Please fill in all fields.';
      status.className = 'form-note error';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = 'Please enter a valid email address.';
      status.className = 'form-note error';
      return;
    }

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    const btnSpan = btn.querySelector('span');
    if (btnSpan) btnSpan.textContent = 'Sending...';

    /* Mailto fallback */
    const mailto = `mailto:robinalnoman@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} <${email}>\n\n${message}`)}`;
    window.location.href = mailto;

    setTimeout(() => {
      status.textContent = 'Message ready! Your email client should open shortly.';
      status.className = 'form-note success';
      btn.disabled = false;
      if (btnSpan) btnSpan.textContent = 'Send Message';
      form.reset();
    }, 1200);
  });
})();

/* ═══════════════════════════════════════
   SMOOTH SCROLL FOR ANCHOR LINKS
═══════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#' || !href) return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - (navH - 2);
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    }
  });
});
