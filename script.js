/* ============================================================
   ZOVA — script.js
   Premium Skincare & Self-care Website
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. LOADING SCREEN
  // ============================================================
  const loadingScreen = document.getElementById('loadingScreen');
  if (loadingScreen) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        loadingScreen.classList.add('hide');
      }, 2000);
    });
    // Fallback — hide after 4s even if images haven't loaded
    setTimeout(() => loadingScreen.classList.add('hide'), 4000);
  }

  // ============================================================
  // 2. FLOATING PARTICLES
  // ============================================================
  const particlesContainer = document.getElementById('particles');
  if (particlesContainer) {
    const PARTICLE_COUNT = 35;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');
      particle.style.left = Math.random() * 100 + '%';
      particle.style.width = Math.random() * 4 + 2 + 'px';
      particle.style.height = particle.style.width;
      particle.style.animationDuration = Math.random() * 15 + 10 + 's';
      particle.style.animationDelay = Math.random() * 10 + 's';
      particle.style.opacity = Math.random() * 0.4 + 0.1;
      particlesContainer.appendChild(particle);
    }
  }

  // ============================================================
  // 3. NAVBAR — scroll effect + mobile toggle
  // ============================================================
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Sticky blur on scroll
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
  });

  // Mobile hamburger
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // ============================================================
  // 4. SCROLL ANIMATIONS — IntersectionObserver
  // ============================================================
  const animatedElements = document.querySelectorAll('.fade-in, .slide-left, .slide-right');
  if (animatedElements.length) {
    const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    animatedElements.forEach(el => observer.observe(el));
  }

  // ============================================================
  // 5. CART SYSTEM — localStorage
  // ============================================================
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('zovaCart')) || [];
    } catch { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem('zovaCart', JSON.stringify(cart));
  }
  function updateCartBadge() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      // Bump animation
      el.classList.remove('bump');
      void el.offsetWidth; // trigger reflow
      el.classList.add('bump');
    });
  }
  function addToCart(name, price) {
    const cart = getCart();
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name, price: parseFloat(price), qty: 1 });
    }
    saveCart(cart);
    updateCartBadge();
  }

  // Initialize badge on load
  updateCartBadge();

  // Attach click handlers to all Add to Cart buttons
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productName = btn.dataset.product;
      const productPrice = btn.dataset.price;
      addToCart(productName, productPrice);

      // Visual feedback
      const originalText = btn.textContent;
      btn.textContent = '✓ Added';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('added');
      }, 1500);
    });
  });

  // ============================================================
  // 6. PRODUCT FILTERING — Shop page (multi-grid)
  // ============================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  // Select ALL product cards across all three grids
  const allProductCards = document.querySelectorAll('.products-grid .product-card');
  const categoryHeadings = document.querySelectorAll('.category-section-heading');

  if (filterBtns.length && allProductCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        allProductCards.forEach(card => {
          const categories = card.dataset.category || '';
          if (filter === 'all' || categories.includes(filter)) {
            card.classList.remove('hide');
            // Re-trigger animation
            card.classList.remove('visible');
            void card.offsetWidth;
            card.classList.add('visible');
          } else {
            card.classList.add('hide');
          }
        });

        // Show/hide category section headings based on filter
        if (categoryHeadings.length) {
          const sections = [
            { heading: categoryHeadings[0], gridId: 'shopGrid', keywords: ['skincare'] },
            { heading: categoryHeadings[1], gridId: 'shopGridHair', keywords: ['haircare'] },
            { heading: categoryHeadings[2], gridId: 'shopGridSelfcare', keywords: ['selfcare'] },
          ];
          sections.forEach(sec => {
            if (!sec.heading) return;
            const grid = document.getElementById(sec.gridId);
            if (!grid) return;
            if (filter === 'all' || sec.keywords.some(k => filter.includes(k)) || filter === 'bestseller') {
              // Check if any cards in this grid are visible
              const visibleCards = grid.querySelectorAll('.product-card:not(.hide)');
              sec.heading.style.display = visibleCards.length ? '' : 'none';
              if (grid) grid.style.display = visibleCards.length ? '' : 'none';
            } else {
              sec.heading.style.display = 'none';
              if (grid) grid.style.display = 'none';
            }
          });
        }
      });
    });
  }

  // ============================================================
  // 7. TESTIMONIAL SLIDER
  // ============================================================
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');

  if (track && prevBtn && nextBtn) {
    let currentSlide = 0;
    const cards = track.querySelectorAll('.testimonial-card');
    const totalSlides = cards.length;

    function goToSlide(index) {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      currentSlide = index;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    // Auto-advance every 5s
    let autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);
    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoSlide));
    track.addEventListener('mouseleave', () => {
      autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);
    });
  }

  // ============================================================
  // 8. CONTACT FORM — smooth submission
  // ============================================================
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Hide form, show success
      contactForm.style.display = 'none';
      formSuccess.classList.add('show');

      // Reset after 4s
      setTimeout(() => {
        formSuccess.classList.remove('show');
        contactForm.style.display = 'block';
        contactForm.reset();
      }, 4000);
    });
  }

  // ============================================================
  // 9. NEWSLETTER FORM
  // ============================================================
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn = newsletterForm.querySelector('button');
      const origText = btn.textContent;
      btn.textContent = '✓ Subscribed!';
      input.value = '';
      setTimeout(() => { btn.textContent = origText; }, 2500);
    });
  }

  // ============================================================
  // 10. SMOOTH SCROLL — for anchor links
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      e.preventDefault();
      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
