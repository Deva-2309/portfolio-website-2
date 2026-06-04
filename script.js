/*
  script.js — Alex Morgan Portfolio
  Handles: navbar scroll state, mobile menu, theme toggle,
  scroll reveal, skill bar animation, typed text effect,
  category filter, form validation, counters, back-to-top

  Nothing fancy — just stuff the site actually needs.
*/

// ─── Theme Toggle ───────────────────────────────────────────────────────────

(function initTheme() {
  // Run immediately to avoid flash of wrong theme
  const saved = localStorage.getItem('portfolio-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
})();

document.addEventListener('DOMContentLoaded', () => {

  // Set up theme toggle icon
  const themeBtns = document.querySelectorAll('.theme-btn');
  function updateThemeIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeBtns.forEach(btn => {
      btn.innerHTML = isDark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  updateThemeIcon();

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      updateThemeIcon();
    });
  });


  // ─── Navbar: sticky + active link tracking ──────────────────────────────

  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 400);
    updateActiveLink();
  }, { passive: true });

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
    let current = '';

    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      // Handle both same-page (#section) and cross-page (about.html) links
      const isActive = href === `#${current}` ||
        (href && href.replace('.html', '') === current);
      link.classList.toggle('active', isActive);
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  // ─── Mobile menu ────────────────────────────────────────────────────────

  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      }
    });
  }


  // ─── Scroll reveal (IntersectionObserver) ───────────────────────────────

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => {
    revealObserver.observe(el);
  });


  // ─── Skill bar animation ─────────────────────────────────────────────────

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.width;
        });
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skills-grid').forEach(grid => barObserver.observe(grid));


  // ─── Typed text effect ───────────────────────────────────────────────────

  function initTyped(el) {
    if (!el) return;
    const words = JSON.parse(el.dataset.words || '[]');
    if (!words.length) return;

    let wordIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const word = words[wordIdx];
      el.textContent = deleting ? word.slice(0, charIdx--) : word.slice(0, charIdx++);

      let delay = deleting ? 55 : 100;
      if (!deleting && charIdx > word.length) {
        delay = 2200;
        deleting = true;
      } else if (deleting && charIdx < 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        delay = 400;
      }
      setTimeout(tick, delay);
    }
    tick();
  }

  document.querySelectorAll('[data-typed]').forEach(initTyped);


  // ─── Skills category filter ──────────────────────────────────────────────

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;

      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('[data-category]').forEach(card => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.style.opacity = show ? '1' : '0.15';
        card.style.transform = show ? '' : 'scale(0.96)';
        card.style.pointerEvents = show ? '' : 'none';
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      });
    });
  });


  // ─── Animated stat counters ──────────────────────────────────────────────

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));


  // ─── Contact form validation ─────────────────────────────────────────────

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      let valid = true;
      const required = contactForm.querySelectorAll('[required]');

      required.forEach(field => {
        const errEl = document.getElementById(field.id + '-err');
        if (!field.value.trim()) {
          valid = false;
          field.classList.add('error');
          if (errEl) errEl.style.display = 'block';
        } else {
          field.classList.remove('error');
          if (errEl) errEl.style.display = 'none';
        }
      });

      // Basic email format
      const emailField = contactForm.querySelector('[type="email"]');
      if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
        valid = false;
        emailField.classList.add('error');
        const errEl = document.getElementById('email-err');
        if (errEl) { errEl.textContent = 'Please enter a valid email.'; errEl.style.display = 'block'; }
      }

      if (!valid) return;

      const submitBtn = contactForm.querySelector('[type="submit"]');
      const original  = submitBtn.innerHTML;
      submitBtn.innerHTML = 'Sending…';
      submitBtn.disabled  = true;

      // Simulate async send — replace with real fetch() when backend is ready
      await new Promise(r => setTimeout(r, 1500));

      submitBtn.innerHTML = '✓ Sent!';
      showToast('Message sent! I\'ll reply within 24 hours.', 'success');
      contactForm.reset();

      setTimeout(() => {
        submitBtn.innerHTML = original;
        submitBtn.disabled  = false;
      }, 3000);
    });

    // Clear errors on input
    contactForm.querySelectorAll('.form-control').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const errEl = document.getElementById(field.id + '-err');
        if (errEl) errEl.style.display = 'none';
      });
    });
  }


  // ─── Toast notification ──────────────────────────────────────────────────

  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className   = `toast show ${type}`;
    setTimeout(() => toast.classList.remove('show'), 4000);
  }
  window.showToast = showToast;


  // ─── Smooth anchor scrolling ─────────────────────────────────────────────

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

}); // end DOMContentLoaded
