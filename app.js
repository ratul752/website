/* ========================================
   CURIO CART - Main Application Controller
   ======================================== */

class App {
  constructor() {
    this.currentCategory = 'all';
    this.currentSearch = '';
    this.currentSort = 'newest';
    this.threeScene = null;
  }

  init() {
    // Render visible shop content first. Heavy 3D work is delayed so product cards are not blocked.
    this.renderFeaturedProducts();
    this.renderAllProducts();

    // Setup interaction after the product DOM is ready.
    this.setupNavigation();
    this.setupFilters();
    this.setupScrollAnimations();
    this.setupCategoryCards();
    this.setup3DCardTilt();

    // Warm the browser cache for small optimized product images and start 3D only when idle.
    this.preloadProductImages();
    this.deferThreeScene();

    console.log('%c✦ Curio Cart loaded successfully', 'color: #d4a574; font-size: 14px; font-weight: bold;');
  }

  // --- Product Rendering ---

  createProductCard(product, options = {}) {
    const escape = window.escapeHTML || ((value) => String(value ?? ''));
    const productName = escape(product.name);
    const productCategory = escape(product.category);
    const productId = Number(product.id);
    const badgeClass = product.badge ? {
      'New': 'badge-new',
      'Sale': 'badge-sale',
      'Hot': 'badge-hot',
      'Limited': 'badge-limited',
      'Coming Soon': 'badge-coming-soon'
    }[product.badge] || '' : '';

    const starsHtml = this.renderStars(product.rating);
    const priceHtml = product.originalPrice
      ? `<span class="product-price">${formatPrice(product.price)}</span><span class="original-price">${formatPrice(product.originalPrice)}</span>`
      : `<span class="product-price">${formatPrice(product.price)}</span>`;

    const imageLoading = options.eager ? 'eager' : 'lazy';
    const imagePriority = options.eager ? 'high' : 'auto';
    const imageHtml = product.image
      ? `<img src="${escape(product.image)}" alt="${productName}" loading="${imageLoading}" fetchpriority="${imagePriority}" decoding="async" width="560" height="560" onerror="this.closest('.product-image').innerHTML='<div class=&quot;coming-soon-placeholder&quot;><span class=&quot;icon&quot;>🖼️</span><span>Image unavailable</span></div>'">`
      : `<div class="coming-soon-placeholder"><span class="icon">👗</span><span>Coming Soon</span></div>`;

    return `
      <div class="product-card animate-on-scroll" data-product-id="${productId}">
        <div class="product-image">
          ${imageHtml}
          ${product.badge ? `<span class="product-badge ${badgeClass}">${escape(product.badge)}</span>` : ''}
          <button type="button" class="product-wishlist" aria-label="Add ${productName} to wishlist" onclick="event.stopPropagation(); window.cart && window.cart.showToast('Wishlist feature coming soon', 'info');">♡</button>
        </div>
        <div class="product-info">
          <div class="product-category">${productCategory}</div>
          <div class="product-name">${productName}</div>
          <div class="product-rating">
            <div class="stars">${starsHtml}</div>
            <span class="rating-count">(${product.reviews})</span>
          </div>
          <div class="product-price-row">
            <div>${priceHtml}</div>
          </div>
          <div class="product-actions">
            <button class="add-to-cart-btn" 
                    type="button"
                    onclick="event.stopPropagation(); window.cart && window.cart.addItem(${productId});"
                    ${!product.inStock ? 'disabled' : ''}>
              ${product.inStock ? '🛒 Add to Cart' : '🔒 Coming Soon'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderStars(rating) {
    rating = Math.max(0, Math.min(5, Number(rating) || 0));
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        html += '★';
      } else if (i - 0.5 <= rating) {
        html += '★';
      } else {
        html += '☆';
      }
    }
    return html;
  }

  renderFeaturedProducts() {
    const grid = document.querySelector('.featured-grid');
    if (!grid) return;

    const featured = getFeaturedProducts();
    grid.innerHTML = featured.map((p, index) => this.createProductCard(p, { eager: index < 4 })).join('');
  }

  renderAllProducts(category, searchQuery, sortBy) {
    category = category || this.currentCategory;
    searchQuery = searchQuery !== undefined ? searchQuery : this.currentSearch;
    sortBy = sortBy || this.currentSort;

    this.currentCategory = category;
    this.currentSearch = searchQuery;
    this.currentSort = sortBy;

    const grid = document.querySelector('.products-grid');
    if (!grid) return;

    let filtered = category === 'all'
      ? products.filter(p => p.category !== 'clothes')
      : getProductsByCategory(category);

    // Apply search
    if (searchQuery) {
      const q = String(searchQuery).toLowerCase().trim();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Apply sort
    filtered = sortProducts(filtered, sortBy);

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
          <div style="font-size: 3rem; margin-bottom: 16px; opacity: 0.4;">🔍</div>
          <h3 style="margin-bottom: 8px; color: var(--text-secondary);">No products found</h3>
          <p style="color: var(--text-muted);">Try adjusting your search or filter</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(p => this.createProductCard(p)).join('');

    // Re-observe new elements
    this.observeNewElements();
    this.setup3DCardTilt();
  }

  // --- Filters ---

  setupFilters() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderAllProducts(btn.dataset.category);
      });
    });

    // Search input with debounce
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          this.renderAllProducts(this.currentCategory, e.target.value);
        }, 120);
      });
    }

    // Sort dropdown
    const sortSelect = document.querySelector('.sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.renderAllProducts(this.currentCategory, this.currentSearch, e.target.value);
      });
    }
  }

  setupCategoryCards() {
    document.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', () => {
        const category = card.dataset.category;
        if (!category || card.classList.contains('coming-soon')) return;

        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        const matchBtn = document.querySelector(`.filter-btn[data-category="${category}"]`);
        if (matchBtn) matchBtn.classList.add('active');

        // Render first, then scroll. This removes the old 500ms delay before products appeared.
        this.renderAllProducts(category);

        const productsSection = document.getElementById('products');
        if (productsSection) {
          productsSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // --- Navigation ---

  setupNavigation() {
    // Scrolled navbar
    window.addEventListener('scroll', () => {
      const navbar = document.querySelector('.navbar');
      if (!navbar) return;
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });

    // Mobile hamburger
    const hamburger = document.querySelector('.nav-hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', hamburger.classList.contains('active') ? 'true' : 'false');
      });

      // Close on link click
      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('active');
          navLinks.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') {
          e.preventDefault();
          if (window.cart) window.cart.showToast('This page is coming soon', 'info');
          return;
        }
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // --- Scroll Animations ---

  setupScrollAnimations() {
    this.scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay) || 0;
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);
          this.scrollObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '120px 0px 80px 0px' });

    this.observeNewElements();
  }

  observeNewElements() {
    if (!this.scrollObserver) return;
    document.querySelectorAll('.animate-on-scroll:not(.visible)').forEach((el, i) => {
      const productDelay = Math.min((i % 8) * 25, 175);
      const sectionDelay = Math.min(i * 40, 240);
      el.dataset.delay = el.classList.contains('product-card') ? productDelay : sectionDelay;
      this.scrollObserver.observe(el);
    });
  }

  // --- Performance Helpers ---

  preloadProductImages() {
    const imageUrls = Array.from(new Set((window.products || [])
      .filter(product => product && product.inStock && product.image)
      .map(product => product.image)));

    const preload = () => {
      imageUrls.forEach((src, index) => {
        setTimeout(() => {
          const img = new Image();
          img.decoding = 'async';
          img.src = src;
        }, index * 15);
      });
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(preload, { timeout: 1200 });
    } else {
      window.setTimeout(preload, 600);
    }
  }

  deferThreeScene() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const startScene = () => {
      if (this.threeScene || typeof window.ThreeScene !== 'function' || typeof window.THREE === 'undefined') return;

      try {
        this.threeScene = new window.ThreeScene('.hero-canvas');
        this.threeScene.init();
      } catch (e) {
        console.warn('3D scene initialization failed:', e);
      }
    };

    const scheduleScene = () => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(startScene, { timeout: 2000 });
      } else {
        window.setTimeout(startScene, 800);
      }
    };

    if (typeof window.THREE === 'undefined') {
      const threeScript = document.querySelector('script[data-threejs]');
      if (threeScript) {
        threeScript.addEventListener('load', scheduleScene, { once: true });
      }
      window.addEventListener('load', () => window.setTimeout(startScene, 1500), { once: true });
    } else {
      scheduleScene();
    }
  }

  // --- 3D Card Tilt ---

  setup3DCardTilt() {
    if (window.matchMedia && (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )) {
      return;
    }

    document.querySelectorAll('.product-card').forEach(card => {
      if (card.dataset.tiltBound === 'true') return;
      card.dataset.tiltBound = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
}

// --- Initialize on DOM Ready ---
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
  window.app = app;
});
