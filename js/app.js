// ============================================================
//  MHR STORE — MAIN APP SCRIPT
//  Loads products, renders grids, handles WhatsApp links,
//  filters, search, sort, and single product page gallery.
// ============================================================
window.MHR_APP = {
  products: [],
  config: null,

  async init() {
    this.config = window.MHR_CONFIG || {};

    // Initialize translation loader (skip hardcoded 'en' to respect localStorage / browser)
    if (window.MHR_I18N) {
      await window.MHR_I18N.init();
    }

    // Load product dataset (supports { products: [...] } wrapper or a bare array)
    try {
      const res = await fetch('js/products.json');
      if (res.ok) {
        const data = await res.json();
        this.products = Array.isArray(data) ? data : data.products || [];
      }
    } catch (e) {
      console.error('Failed to load products.json:', e);
    }

    // Apply config values to DOM placeholders (WhatsApp, phone, etc)
    this.applyConfig();

    // Route-specific renderers
    const page = document.body.getAttribute('data-page');
    if (page === 'home') {
      this.renderHome();
    } else if (page === 'shop') {
      this.renderShop();
    } else if (page === 'product') {
      this.renderProductDetail();
    }

    // Global floating WhatsApp button setup
    this.setupFloatingWhatsApp();

    // Apply localization to the DOM (needed for dynamic content)
    this.setupLangSwitcher();
    if (window.MHR_I18N) window.MHR_I18N.apply();
  },

  // Fill store phone, WhatsApp, Instagram, and city everywhere in footer & contact blocks
  applyConfig() {
    const cfg = this.config;
    if (!cfg) return;

    // Contact WhatsApp links
    document.querySelectorAll('.js-whatsapp-link').forEach(a => {
      a.href = this.getGenericWhatsAppUrl();
    });

    // Phone display + tel links
    document.querySelectorAll('.js-phone-display').forEach(el => {
      el.textContent = cfg.phoneDisplay || '';
    });
    document.querySelectorAll('.js-phone-link').forEach(a => {
      a.href = `tel:${cfg.phoneTel || ''}`;
    });

    // Instagram links
    document.querySelectorAll('.js-instagram-link').forEach(a => {
      a.href = cfg.instagramUrl || '#';
    });

    // City text
    document.querySelectorAll('.js-city').forEach(el => {
      el.textContent = cfg.city || 'Morocco';
    });
  },

  // Generates generic wa.me link
  getGenericWhatsAppUrl() {
    const num = this.config.whatsappIntl || '212722054367';
    const msg = window.MHR_I18N ? window.MHR_I18N.t('hello_message') : 'Hello MHR Store, I have a question.';
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  },

  // Generates wa.me product order link
  getProductWhatsAppUrl(product) {
    const num = this.config.whatsappIntl || '212722054367';
    const prodUrl = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}product.html?id=${product.id}`;

    if (product.inStock === false) {
      const msg = window.MHR_I18N
        ? window.MHR_I18N.t('notify_message', { name: product.name, url: prodUrl })
        : `Hello MHR Store, is the ${product.name} available again? Link: ${prodUrl}`;
      return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    }

    const msg = window.MHR_I18N
      ? window.MHR_I18N.t('order_message', { name: product.name, price: this.formatPrice(product.price), url: prodUrl })
      : `Hello MHR Store, I would like to order: ${product.name} - ${this.formatPrice(product.price)} MAD. Link: ${prodUrl}`;
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  },

  formatPrice(price) {
    // Format 1499 to "1 499"
    return String(price).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  },

  // Build HTML for a single product card
  createProductCardHTML(p) {
    const mainImg = (p.images && p.images[0]) || 'images/products/placeholder.svg';
    const isOut = p.inStock === false;
    const orderUrl = this.getProductWhatsAppUrl(p);

    const outBadge = isOut
      ? `<span class="badge-out-of-stock" data-i18n="out_of_stock">Out of stock</span>`
      : (p.featured ? `<span class="badge-featured">Featured</span>` : '');

    const btnClass = isOut ? 'btn-outline' : 'btn-gold';
    const btnText = isOut
      ? (window.MHR_I18N ? window.MHR_I18N.t('notify_whatsapp') : 'Ask on WhatsApp')
      : (window.MHR_I18N ? window.MHR_I18N.t('order_whatsapp') : 'Order on WhatsApp');

    return `
      <article class="product-card reveal ${isOut ? 'out-of-stock' : ''}">
        <a href="product.html?id=${encodeURIComponent(p.id)}" class="product-card-link">
          <div class="product-thumb-wrap">
            ${outBadge}
            <img src="${mainImg}" alt="${p.name}" class="product-thumb" loading="lazy" decoding="async" width="400" height="500">
          </div>
          <div class="product-info">
            <span class="product-category">${p.category}</span>
            <h3 class="product-name">${p.name}</h3>
            <p class="product-desc">${p.shortDescription || ''}</p>
            <div class="product-footer">
              <div class="product-price">${this.formatPrice(p.price)} <span>MAD</span></div>
              <span class="btn btn-sm ${btnClass}">${btnText}</span>
            </div>
          </div>
        </a>
      </article>
    `;
  },

  // ------------------------------------------------------------
  //  HOME PAGE RENDERER
  // ------------------------------------------------------------
  renderHome() {
    const watchesGrid = document.getElementById('featured-watches-grid');
    const accGrid = document.getElementById('featured-accessories-grid');

    if (watchesGrid) {
      const watches = this.products.filter(p => p.category === 'watch' && p.featured).slice(0, 4);
      watchesGrid.innerHTML = watches.map(p => this.createProductCardHTML(p)).join('');
      if (window.MHR_REVEAL) window.MHR_REVEAL(watchesGrid);
    }

    if (accGrid) {
      const acc = this.products.filter(p => p.category === 'accessory' && p.featured).slice(0, 4);
      accGrid.innerHTML = acc.map(p => this.createProductCardHTML(p)).join('');
      if (window.MHR_REVEAL) window.MHR_REVEAL(accGrid);
    }
  },

  // ------------------------------------------------------------
  //  SHOP PAGE RENDERER (Filters, Search, Sort, Query Params)
  // ------------------------------------------------------------
  renderShop() {
    const grid = document.getElementById('shop-grid');
    const searchInput = document.getElementById('shop-search');
    const sortSelect = document.getElementById('shop-sort');
    const tabsContainer = document.getElementById('filter-tabs');
    if (!grid) return;

    // Read initial URL params
    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get('cat') || 'all';
    let searchQuery = params.get('q') || '';
    let sortMode = params.get('sort') || 'newest';

    if (searchInput) searchInput.value = searchQuery;
    if (sortSelect) sortSelect.value = sortMode;

    const updateFilterUI = () => {
      if (tabsContainer) {
        tabsContainer.querySelectorAll('.filter-btn').forEach(btn => {
          if (btn.getAttribute('data-cat') === activeCat) {
            btn.classList.add('active');
          } else {
            btn.classList.remove('active');
          }
        });
      }
    };

    const apply = () => {
      let filtered = [...this.products];

      // 1. Category filter
      if (activeCat !== 'all') {
        filtered = filtered.filter(p => p.category === activeCat);
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(q) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
        );
      }

      // 3. Sort
      if (sortMode === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortMode === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else {
        // newest default
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      }

      // Update URL query string silently
      const newParams = new URLSearchParams();
      if (activeCat !== 'all') newParams.set('cat', activeCat);
      if (searchQuery.trim()) newParams.set('q', searchQuery.trim());
      if (sortMode !== 'newest') newParams.set('sort', sortMode);
      const str = newParams.toString();
      const newUrl = window.location.pathname + (str ? '?' + str : '');
      window.history.replaceState({}, '', newUrl);

      // Render
      if (filtered.length === 0) {
        const noResText = window.MHR_I18N ? window.MHR_I18N.t('no_results') : 'No products found.';
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <p>${noResText}</p>
          </div>
        `;
      } else {
        grid.innerHTML = filtered.map(p => this.createProductCardHTML(p)).join('');
        if (window.MHR_REVEAL) window.MHR_REVEAL(grid);
      }
    };

    // Tab clicks
    if (tabsContainer) {
      tabsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        activeCat = btn.getAttribute('data-cat') || 'all';
        updateFilterUI();
        apply();
      });
    }

    // Search input (debounced)
    if (searchInput) {
      let timeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          searchQuery = e.target.value;
          apply();
        }, 250);
      });
    }

    // Sort select
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        sortMode = e.target.value;
        apply();
      });
    }

    updateFilterUI();
    apply();
  },

  // ------------------------------------------------------------
  //  PRODUCT DETAIL PAGE RENDERER
  // ------------------------------------------------------------
  renderProductDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const container = document.getElementById('product-detail-container');
    if (!container) return;

    const product = this.products.find(p => p.id === id);

    if (!product) {
      container.innerHTML = `
        <div class="empty-state" style="max-width: 600px; margin: 60px auto;">
          <h2>Product Not Found</h2>
          <p class="section-lead" style="margin-bottom: 24px;">The product you are looking for may have been removed or renamed.</p>
          <a href="shop.html" class="btn btn-gold">Back to Shop</a>
        </div>
      `;
      return;
    }

    // Dynamic document title & OpenGraph tags for browser/sharing
    document.title = `${product.name} — ${this.config.storeName || 'MHR Store'}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', product.shortDescription || product.name);

    const images = product.images && product.images.length > 0
      ? product.images
      : ['images/products/placeholder.svg'];

    const mainImg = images[0];
    const isOut = product.inStock === false;
    const whatsappUrl = this.getProductWhatsAppUrl(product);

    const thumbsHTML = images.length > 1
      ? images.map((img, idx) => `
          <button class="thumb-btn ${idx === 0 ? 'active' : ''}" data-img="${img}">
            <img src="${img}" alt="${product.name} thumbnail ${idx + 1}" loading="lazy">
          </button>
        `).join('')
      : '';

    const orderBtnHTML = isOut
      ? `
        <div class="out-of-stock-box">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span data-i18n="out_of_stock">Currently Out of Stock</span>
        </div>
        <a href="${whatsappUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-lg btn-full btn-whatsapp">
          <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793 0-.853.448-1.273.607-1.446.159-.173.346-.217.462-.217.116 0 .231.002.332.006.107.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.101-.18.211-.077.387.103.176.458.756.983 1.224.674.602 1.243.788 1.417.874.174.087.275.072.376-.043.101-.116.433-.506.549-.679.116-.173.231-.144.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.073.043.42-.101.825z"/></svg>
          <span data-i18n="notify_whatsapp">Ask on WhatsApp</span>
        </a>
      `
      : `
        <a href="${whatsappUrl}" target="_blank" rel="noopener" class="btn btn-gold btn-lg btn-full btn-whatsapp" style="margin-bottom: 24px;">
          <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793 0-.853.448-1.273.607-1.446.159-.173.346-.217.462-.217.116 0 .231.002.332.006.107.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.101-.18.211-.077.387.103.176.458.756.983 1.224.674.602 1.243.788 1.417.874.174.087.275.072.376-.043.101-.116.433-.506.549-.679.116-.173.231-.144.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.073.043.42-.101.825z"/></svg>
          <span data-i18n="order_whatsapp">Order on WhatsApp</span>
        </a>
      `;

    container.innerHTML = `
      <div class="breadcrumb reveal">
        <a href="index.html" data-i18n="nav_home">Home</a>
        <span class="breadcrumb-sep">/</span>
        <a href="shop.html" data-i18n="nav_shop">Shop</a>
        <span class="breadcrumb-sep">/</span>
        <span>${product.name}</span>
      </div>

      <div class="product-detail-layout">
        <div class="gallery-container reveal">
          <div class="gallery-main-wrap">
            <img src="${mainImg}" alt="${product.name}" class="gallery-main" id="gallery-main-img" width="600" height="750">
          </div>
          ${thumbsHTML ? `<div class="gallery-thumbs">${thumbsHTML}</div>` : ''}
        </div>

        <div class="product-detail-info reveal">
          <span class="product-detail-cat">${product.category}</span>
          <h1 class="product-detail-title">${product.name}</h1>
          <div class="product-detail-price">${this.formatPrice(product.price)} <span>MAD</span></div>
          <p class="product-detail-desc">${product.description || product.shortDescription || ''}</p>

          ${orderBtnHTML}

          <div class="trust-bullets">
            <div class="trust-bullet-item">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>Cash on delivery anywhere in Morocco</span>
            </div>
            <div class="trust-bullet-item">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              <span>Fast 24–48h shipping to your door</span>
            </div>
            <div class="trust-bullet-item">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Original quality checked before packing</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Thumbnail click interactions
    const mainImgEl = document.getElementById('gallery-main-img');
    const thumbBtns = container.querySelectorAll('.thumb-btn');

    thumbBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetSrc = btn.getAttribute('data-img');
        if (!targetSrc || !mainImgEl) return;

        thumbBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        mainImgEl.style.opacity = '0';
        setTimeout(() => {
          mainImgEl.src = targetSrc;
          mainImgEl.style.opacity = '1';
        }, 150);
      });
    });

    if (window.MHR_REVEAL) window.MHR_REVEAL(container);
  },

  // ------------------------------------------------------------
  //  FLOATING WHATSAPP BUTTON (all pages)
  // ------------------------------------------------------------
  setupFloatingWhatsApp() {
    let btn = document.querySelector('.whatsapp-float');
    if (!btn) {
      btn = document.createElement('a');
      btn.className = 'whatsapp-float';
      btn.target = '_blank';
      btn.rel = 'noopener';
      btn.setAttribute('aria-label', 'Chat on WhatsApp');
      btn.innerHTML = `
        <svg width="28" height="28" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793 0-.853.448-1.273.607-1.446.159-.173.346-.217.462-.217.116 0 .231.002.332.006.107.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.101-.18.211-.077.387.103.176.458.756.983 1.224.674.602 1.243.788 1.417.874.174.087.275.072.376-.043.101-.116.433-.506.549-.679.116-.173.231-.144.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.073.043.42-.101.825z"/></svg>
        <span class="whatsapp-float-text">WhatsApp</span>
      `;
      document.body.appendChild(btn);
    }
    btn.href = this.getGenericWhatsAppUrl();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  window.MHR_APP.init();
});
