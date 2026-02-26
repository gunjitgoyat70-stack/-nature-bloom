/* ============================================
   NatureBloom — Main JavaScript
   Cart · Filters · Form · Animations · Theme
   ============================================ */

// ── Utility ──
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

// ============================================
// CART SYSTEM
// ============================================
const Cart = (() => {
  let items = JSON.parse(localStorage.getItem('nb_cart') || '[]');

  const save = () => localStorage.setItem('nb_cart', JSON.stringify(items));

  const updateUI = () => {
    const counts = $$('.cart-count');
    const total = items.reduce((s, i) => s + i.qty, 0);
    counts.forEach(el => {
      el.textContent = total;
      el.classList.remove('bump');
      void el.offsetWidth; // reflow
      el.classList.add('bump');
    });
  };

  const add = (product) => {
    const existing = items.find(i => i.id === product.id);
    if (existing) existing.qty++;
    else items.push({ ...product, qty: 1 });
    save();
    updateUI();
    Toast.show(`${product.name} added to cart 🌿`);
  };

  const getCount = () => items.reduce((s, i) => s + i.qty, 0);

  // Initialise count on page load
  const init = () => {
    const counts = $$('.cart-count');
    const total = getCount();
    counts.forEach(el => (el.textContent = total));
  };

  return { add, getCount, init };
})();

// ============================================
// TOAST NOTIFICATIONS
// ============================================
const Toast = (() => {
  let timeout;
  const show = (msg) => {
    let el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    clearTimeout(timeout);
    el.classList.add('show');
    timeout = setTimeout(() => el.classList.remove('show'), 2600);
  };
  return { show };
})();

// ============================================
// THEME TOGGLE (Dark / Light)
// ============================================
const Theme = (() => {
  const KEY = 'nb_theme';

  const apply = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(KEY, theme);
    // Update icon
    const btn = $('.theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  };

  const toggle = () => {
    const current = localStorage.getItem(KEY) || 'light';
    apply(current === 'dark' ? 'light' : 'dark');
  };

  const init = () => {
    const saved = localStorage.getItem(KEY) || 'light';
    apply(saved);
    const btn = $('.theme-toggle');
    if (btn) btn.addEventListener('click', toggle);
  };

  return { init };
})();

// ============================================
// NAVBAR
// ============================================
const Navbar = (() => {
  const init = () => {
    const nav = $('.navbar');
    const hamburger = $('.hamburger');
    const links = $('.nav-links');

    // Scroll effect
    if (nav) {
      window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 30);
      }, { passive: true });
    }

    // Hamburger
    if (hamburger && links) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        links.classList.toggle('open');
      });
      // Close on link click
      $$('a', links).forEach(a =>
        a.addEventListener('click', () => {
          hamburger.classList.remove('active');
          links.classList.remove('open');
        })
      );
    }
  };
  return { init };
})();

// ============================================
// SCROLL REVEAL
// ============================================
const ScrollReveal = (() => {
  const init = () => {
    const els = $$('.reveal, .reveal-left, .reveal-right');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach(el => observer.observe(el));
  };
  return { init };
})();

// ============================================
// FLOATING LEAVES (Hero background)
// ============================================
const FloatingLeaves = (() => {
  const LEAF_EMOJIS = ['🍃', '🌿', '☘️', '🍀', '🌱'];
  const init = () => {
    const container = $('.floating-leaves');
    if (!container) return;

    for (let i = 0; i < 12; i++) {
      const leaf = document.createElement('span');
      leaf.className = 'leaf';
      leaf.textContent = LEAF_EMOJIS[Math.floor(Math.random() * LEAF_EMOJIS.length)];
      leaf.style.left = `${Math.random() * 100}%`;
      leaf.style.fontSize = `${1 + Math.random() * 1.2}rem`;
      leaf.style.animationDuration = `${12 + Math.random() * 18}s`;
      leaf.style.animationDelay = `${Math.random() * 15}s`;
      container.appendChild(leaf);
    }
  };
  return { init };
})();

// ============================================
// PAGE TRANSITIONS
// ============================================
const PageTransition = (() => {
  const init = () => {
    const overlay = $('.page-transition');
    if (!overlay) return;

    // Remove transition overlay when page loads
    overlay.classList.remove('active');

    // Add transition on internal link clicks
    $$('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (
        href &&
        !href.startsWith('#') &&
        !href.startsWith('http') &&
        !href.startsWith('mailto') &&
        (href.endsWith('.html') || href === '/')
      ) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          overlay.classList.add('active');
          setTimeout(() => (window.location.href = href), 500);
        });
      }
    });
  };
  return { init };
})();

// ============================================
// PRODUCT FILTERS (Shop page)
// ============================================
const Filters = (() => {
  const init = () => {
    const buttons = $$('.filter-btn');
    const cards = $$('.product-card[data-category]');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const cat = btn.dataset.filter;

        cards.forEach(card => {
          const match = cat === 'all' || card.dataset.category === cat;
          card.style.transition = 'opacity .35s ease, transform .35s ease';
          if (match) {
            card.style.opacity = '0';
            card.style.transform = 'scale(.92)';
            setTimeout(() => {
              card.style.display = '';
              requestAnimationFrame(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
              });
            }, 50);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(.92)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 350);
          }
        });
      });
    });
  };
  return { init };
})();

// ============================================
// ADD-TO-CART BUTTONS
// ============================================
const CartButtons = (() => {
  const init = () => {
    $$('.btn-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        if (!card) return;
        const product = {
          id: card.dataset.id || card.querySelector('h3')?.textContent,
          name: card.querySelector('h3')?.textContent || 'Product',
          price: card.querySelector('.price')?.textContent || '',
        };
        Cart.add(product);
        btn.classList.add('added');
        setTimeout(() => btn.classList.remove('added'), 500);
      });
    });
  };
  return { init };
})();

// ============================================
// CONTACT FORM VALIDATION
// ============================================
const ContactForm = (() => {
  const validate = (field) => {
    const val = field.value.trim();
    const group = field.closest('.form-group');
    let ok = true;

    if (!val) {
      ok = false;
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      ok = false;
    }

    group.classList.toggle('error', !ok);
    return ok;
  };

  const init = () => {
    const form = $('#contactForm');
    if (!form) return;

    const fields = $$('input, textarea', form);

    // Real-time validation on blur
    fields.forEach(f => {
      f.addEventListener('blur', () => validate(f));
      f.addEventListener('input', () => {
        if (f.closest('.form-group').classList.contains('error')) validate(f);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let allValid = true;
      fields.forEach(f => {
        if (!validate(f)) allValid = false;
      });

      if (allValid) {
        // Show success
        form.style.display = 'none';
        const success = $('.form-success');
        if (success) success.classList.add('show');
        Toast.show('Message sent successfully! 🌿');
      }
    });
  };
  return { init };
})();

// ============================================
// TESTIMONIAL AUTO-SCROLL
// ============================================
const TestimonialSlider = (() => {
  const init = () => {
    const track = $('.testimonials-track');
    if (!track) return;

    let scrollAmount = 0;
    const speed = 1;
    let paused = false;

    track.addEventListener('mouseenter', () => (paused = true));
    track.addEventListener('mouseleave', () => (paused = false));
    track.addEventListener('touchstart', () => (paused = true), { passive: true });
    track.addEventListener('touchend', () => (paused = false));

    const autoScroll = () => {
      if (!paused) {
        scrollAmount += speed;
        if (scrollAmount >= track.scrollWidth - track.clientWidth) scrollAmount = 0;
        track.scrollLeft = scrollAmount;
      }
      requestAnimationFrame(autoScroll);
    };
    requestAnimationFrame(autoScroll);
  };
  return { init };
})();

// ============================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================
const SmoothScroll = (() => {
  const init = () => {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id === '#') return;
        const target = $(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  };
  return { init };
})();

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Navbar.init();
  Cart.init();
  CartButtons.init();
  Filters.init();
  ScrollReveal.init();
  FloatingLeaves.init();
  PageTransition.init();
  TestimonialSlider.init();
  SmoothScroll.init();
  ContactForm.init();
});
