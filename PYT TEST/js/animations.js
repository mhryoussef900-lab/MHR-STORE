// ============================================================
//  MHR STORE — SCROLL ANIMATIONS & TRANSITIONS
//  - Intersection Observer reveal + stagger
//  - Hero parallax (rAF)
//  - Top gold scroll progress bar
//  - Header scroll state
//  - Smooth page transition fades
// ============================================================
(function() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Page fade-in on load
  window.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('page-loaded');
    initScrollProgress();
    initHeaderScroll();
    if (!prefersReduced) {
      initReveals();
      initHeroParallax();
    } else {
      // Reveal everything immediately if reduced motion is set
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }
    initPageTransitions();
  });

  // 1. Scroll Progress Bar
  function initScrollProgress() {
    let bar = document.querySelector('.scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
          const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
          const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
          bar.style.width = scrolled + '%';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // 2. Header scrolled background
  function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    function check() {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    check();
    window.addEventListener('scroll', check, { passive: true });
  }

  // 3. IntersectionObserver Reveals
  function initReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal').forEach((el) => {
      observer.observe(el);
    });

    // Auto-assign stagger indexes if parent has .stagger-parent
    document.querySelectorAll('.stagger-parent').forEach(parent => {
      const children = parent.querySelectorAll('.reveal');
      children.forEach((child, idx) => {
        child.style.setProperty('--i', idx);
      });
    });
  }

  // Exposed helper so dynamically loaded products get revealed
  window.MHR_REVEAL = function(container) {
    if (prefersReduced) {
      container.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    container.querySelectorAll('.reveal').forEach((el, idx) => {
      el.style.setProperty('--i', idx);
      observer.observe(el);
    });
  };

  // 4. Hero Parallax
  function initHeroParallax() {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          if (scrollY < window.innerHeight * 1.2) {
            heroBg.style.transform = `translate3d(0, ${scrollY * 0.28}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // 5. Page transitions between internal links
  function initPageTransitions() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.includes('wa.me')) return;
      if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;

      // Same origin internal link
      const targetUrl = new URL(link.href, window.location.href);
      if (targetUrl.origin === window.location.origin) {
        e.preventDefault();
        document.body.classList.add('page-fading-out');
        setTimeout(() => {
          window.location.href = link.href;
        }, 220);
      }
    });
  }
})();
