// One-off patch script: adds lang switcher, Cairo font, localized app.js wiring,
// extra translation keys, and RTL CSS. Asserts every anchor exists.
const fs = require('fs');

function read(p) { return fs.readFileSync(p, 'utf8'); }
function write(p, s) { fs.writeFileSync(p, s, 'utf8'); }
function mustReplace(content, from, to, label) {
  if (!content.includes(from)) throw new Error('Anchor not found: ' + label);
  return content.split(from).join(to);
}
function mustReplaceOnce(content, from, to, label) {
  const i = content.indexOf(from);
  if (i === -1) throw new Error('Anchor not found: ' + label);
  return content.slice(0, i) + to + content.slice(i + from.length);
}

// ---------- 1. Extra translation keys ----------
const extraKeys = {
  'js/translations/en.json': {
    currency: 'MAD', featured_badge: 'Featured',
    category_watch: 'Watch', category_accessory: 'Accessory',
    trust_cod: 'Cash on delivery anywhere in Morocco',
    trust_fast: 'Fast 24–48h shipping to your door',
    trust_original: 'Original quality checked before packing'
  },
  'js/translations/fr.json': {
    currency: 'MAD', featured_badge: 'En vedette',
    category_watch: 'Montre', category_accessory: 'Accessoire',
    trust_cod: 'Paiement à la livraison partout au Maroc',
    trust_fast: 'Livraison rapide en 24 à 48 h jusqu’à votre porte',
    trust_original: 'Qualité originale vérifiée avant l’emballage'
  },
  'js/translations/ar.json': {
    currency: 'درهم', featured_badge: 'مميز',
    category_watch: 'ساعة', category_accessory: 'إكسسوار',
    trust_cod: 'الدفع عند الاستلام في جميع أنحاء المغرب',
    trust_fast: 'شحن سريع 24-48 ساعة حتى باب دارك',
    trust_original: 'جودة أصلية مفحوصة قبل التغليف'
  }
};
for (const [file, keys] of Object.entries(extraKeys)) {
  const data = JSON.parse(read(file));
  Object.assign(data, keys);
  write(file, JSON.stringify(data, null, 2) + '\n');
  console.log('keys added:', file);
}

// ---------- 2. HTML: Cairo font + language switcher ----------
const switcher = `
        <!-- Language switcher -->
        <div class="lang-switcher" role="group" aria-label="Language">
          <a href="#" class="lang-switcher-link" data-lang="en">EN</a>
          <a href="#" class="lang-switcher-link" data-lang="fr">FR</a>
          <a href="#" class="lang-switcher-link" data-lang="ar">AR</a>
        </div>`;
for (const file of ['index.html', 'shop.html', 'product.html']) {
  let html = read(file);
  html = mustReplace(html,
    'family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap',
    'family=Cairo:wght@400;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap',
    file + ' font');
  // Insert switcher right after the header WhatsApp icon link (first js-whatsapp-link)
  const marker = 'js-whatsapp-link';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('No whatsapp link in ' + file);
  const closeIdx = html.indexOf('</a>', start);
  if (closeIdx === -1) throw new Error('No closing </a> in ' + file);
  const insertAt = closeIdx + '</a>'.length;
  html = html.slice(0, insertAt) + '\n' + switcher + html.slice(insertAt);
  write(file, html);
  console.log('switcher + font:', file);
}

// ---------- 3. app.js wiring ----------
let app = read('js/app.js');

// 3a. Lang-aware init (localStorage / browser default handled in i18n.js)
app = mustReplace(app,
  "await window.MHR_I18N.init('en');",
  'await window.MHR_I18N.init();',
  'i18n init');

// 3b. After rendering, re-apply i18n (dynamic badges/buttons) + set up switcher
app = mustReplace(app,
  `    // Global floating WhatsApp button setup
    this.setupFloatingWhatsApp();`,
  `    // Re-apply translations to dynamically rendered content (badges, buttons)
    if (window.MHR_I18N) window.MHR_I18N.apply();

    // Global floating WhatsApp button setup
    this.setupFloatingWhatsApp();

    // Language switcher (header, all pages)
    this.setupLangSwitcher();`,
  'init tail');

// 3c. Localization helpers after formatPrice
app = mustReplace(app,
  `  formatPrice(price) {
    // Format 1499 to "1 499"
    return String(price).replace(/\\B(?=(\\d{3})+(?!\\d))/g, " ");
  },`,
  `  formatPrice(price) {
    // Format 1499 to "1 499"
    return String(price).replace(/\\B(?=(\\d{3})+(?!\\d))/g, " ");
  },

  // Localized field lookup: localized[lang][field] -> base field -> ''
  loc(p, field) {
    const lang = window.MHR_I18N ? window.MHR_I18N.getLang() : 'en';
    const l = p.localized && p.localized[lang];
    return (l && l[field]) || p[field] || '';
  },
  locName(p) { return this.loc(p, 'name'); },

  locCategory(p) {
    const key = p.category === 'watch' ? 'category_watch' : 'category_accessory';
    return window.MHR_I18N ? window.MHR_I18N.t(key) : p.category;
  },

  currency() {
    return window.MHR_I18N ? window.MHR_I18N.t('currency') : 'MAD';
  },

  // Header AR | FR | EN switcher: highlight current language, click to switch
  setupLangSwitcher() {
    const current = window.MHR_I18N ? window.MHR_I18N.getLang() : 'en';
    document.querySelectorAll('.lang-switcher-link').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('data-lang') === current);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const lang = a.getAttribute('data-lang');
        if (window.MHR_I18N && lang !== current) window.MHR_I18N.setLang(lang);
      });
    });
  },`,
  'loc helpers');

// 3d. WhatsApp messages use localized product name
app = mustReplace(app,
  "{ name: product.name, url: prodUrl }",
  '{ name: this.locName(product), url: prodUrl }',
  'notify msg');
app = mustReplace(app,
  "{ name: product.name, price: this.formatPrice(product.price), url: prodUrl }",
  "{ name: this.locName(product), price: this.formatPrice(product.price), url: prodUrl }",
  'order msg');

// 3e. Product card localization
app = mustReplace(app,
  '<span class="badge-featured">Featured</span>',
  `<span class="badge-featured">${window.MHR_I18N ? window.MHR_I18N.t('featured_badge') : 'Featured'}</span>`,
  'featured badge');
app = mustReplace(app, 'alt="${p.name}"', 'alt="${this.locName(p)}"', 'card alt');
app = mustReplace(app,
  '<span class="product-category">${p.category}</span>',
  '<span class="product-category">${this.locCategory(p)}</span>',
  'card category');
app = mustReplace(app,
  '<h3 class="product-name">${p.name}</h3>',
  '<h3 class="product-name">${this.locName(p)}</h3>',
  'card name');
app = mustReplace(app,
  "<p class=\"product-desc\">${p.shortDescription || ''}</p>",
  "<p class=\"product-desc\">${this.loc(p, 'shortDescription')}</p>",
  'card desc');
app = mustReplace(app,
  '<div class="product-price">${this.formatPrice(p.price)} <span>MAD</span></div>',
  '<div class="product-price">${this.formatPrice(p.price)} <span>${this.currency()}</span></div>',
  'card price');

// 3f. Shop search matches every language version of the product
app = mustReplace(app,
  `        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(q) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
        );`,
  `        filtered = filtered.filter(p => {
          const haystacks = [
            p.name, p.shortDescription, p.description,
            ...Object.values(p.localized || {}).flatMap(l => [l.name, l.shortDescription, l.description])
          ].filter(Boolean).join(' ').toLowerCase();
          return haystacks.includes(q);
        });`,
  'search haystack');

// 3g. Product detail localization
app = mustReplace(app,
  `<h2>Product Not Found</h2>
          <p class="section-lead" style="margin-bottom: 24px;">The product you are looking for may have been removed or renamed.</p>
          <a href="shop.html" class="btn btn-gold">Back to Shop</a>`,
  `<h2>${window.MHR_I18N ? window.MHR_I18N.t('product_not_found_title') : 'Product Not Found'}</h2>
          <p class="section-lead" style="margin-bottom: 24px;">${window.MHR_I18N ? window.MHR_I18N.t('product_not_found_text') : ''}</p>
          <a href="shop.html" class="btn btn-gold">${window.MHR_I18N ? window.MHR_I18N.t('back_to_shop') : 'Back to Shop'}</a>`,
  'not found');
app = mustReplace(app,
  "document.title = `${product.name} — ${this.config.storeName || 'MHR Store'}`;",
  "document.title = `${this.locName(product)} — ${this.config.storeName || 'MHR Store'}`;",
  'doc title');
app = mustReplace(app,
  "metaDesc.setAttribute('content', product.shortDescription || product.name);",
  "metaDesc.setAttribute('content', this.loc(product, 'shortDescription') || this.locName(product));",
  'meta desc');
app = mustReplace(app,
  'alt="${product.name} thumbnail ${idx + 1}"',
  'alt="${this.locName(product)} thumbnail ${idx + 1}"',
  'thumb alt');
app = mustReplace(app,
  '<span>${product.name}</span>',
  '<span>${this.locName(product)}</span>',
  'breadcrumb name');
app = mustReplace(app,
  'alt="${product.name}" class="gallery-main"',
  'alt="${this.locName(product)}" class="gallery-main"',
  'gallery alt');
app = mustReplace(app,
  '<span class="product-detail-cat">${product.category}</span>',
  '<span class="product-detail-cat">${this.locCategory(product)}</span>',
  'detail category');
app = mustReplace(app,
  '<h1 class="product-detail-title">${product.name}</h1>',
  '<h1 class="product-detail-title">${this.locName(product)}</h1>',
  'detail title');
app = mustReplace(app,
  '<div class="product-detail-price">${this.formatPrice(product.price)} <span>MAD</span></div>',
  '<div class="product-detail-price">${this.formatPrice(product.price)} <span>${this.currency()}</span></div>',
  'detail price');
app = mustReplace(app,
  "<p class=\"product-detail-desc\">${product.description || product.shortDescription || ''}</p>",
  "<p class=\"product-detail-desc\">${this.loc(product, 'description') || this.loc(product, 'shortDescription')}</p>",
  'detail desc');
app = mustReplace(app, '<span>Cash on delivery anywhere in Morocco</span>',
  "<span>${window.MHR_I18N ? window.MHR_I18N.t('trust_cod') : 'Cash on delivery anywhere in Morocco'}</span>", 'trust cod');
app = mustReplace(app, '<span>Fast 24–48h shipping to your door</span>',
  "<span>${window.MHR_I18N ? window.MHR_I18N.t('trust_fast') : 'Fast 24–48h shipping to your door'}</span>", 'trust fast');
app = mustReplace(app, '<span>Original quality checked before packing</span>',
  "<span>${window.MHR_I18N ? window.MHR_I18N.t('trust_original') : 'Original quality checked before packing'}</span>", 'trust orig');

write('js/app.js', app);
console.log('app.js patched');

// ---------- 4. RTL + switcher CSS (append) ----------
const rtlCss = `
/* ------------------------------------------------------------
   Language Switcher (EN | FR | AR) — shown in header on all sizes
   ------------------------------------------------------------ */
.lang-switcher {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--border-gold);
  border-radius: 999px;
  background: rgba(11, 27, 58, 0.6);
}
.lang-switcher-link {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--cream-muted);
  line-height: 1;
  transition: background-color var(--duration-fast) ease, color var(--duration-fast) ease;
}
.lang-switcher-link:hover { color: var(--cream); }
.lang-switcher-link.active {
  background: var(--gold);
  color: var(--black);
}

/* ------------------------------------------------------------
   RTL (Arabic) — logical-property mirrors so grids, flex rows,
   animations and buttons flip correctly under dir="rtl"
   ------------------------------------------------------------ */
html[dir="rtl"] body,
html[dir="rtl"] {
  font-family: 'Cairo', 'Inter', -apple-system, system-ui, sans-serif;
}
html[dir="rtl"] h1,
html[dir="rtl"] h2,
html[dir="rtl"] h3,
html[dir="rtl"] h4,
html[dir="rtl"] .logo,
html[dir="rtl"] .product-price,
html[dir="rtl"] .product-detail-price {
  font-family: 'Cairo', 'Inter', sans-serif;
  letter-spacing: 0;
}
html[dir="rtl"] .kicker,
html[dir="rtl"] .product-category,
html[dir="rtl"] .product-detail-cat,
html[dir="rtl"] .btn {
  letter-spacing: 0;
  text-transform: none;
}
html[dir="rtl"] .kicker { flex-direction: row-reverse; }

/* Mirrored hero glow: watch art sits on the left in LTR, flip the light to the right */
html[dir="rtl"] .hero-overlay {
  background: radial-gradient(circle at 30% 40%, rgba(11, 27, 58, 0.3), var(--navy-dark) 85%),
              linear-gradient(to bottom, transparent 60%, var(--black));
}

/* Nav underline grows from inline-start */
html[dir="rtl"] .nav-link::after {
  left: auto;
  inset-inline-start: 0;
}

/* Product badges swap sides */
html[dir="rtl"] .badge-out-of-stock { left: auto; inset-inline-start: 14px; }
html[dir="rtl"] .badge-featured { right: auto; inset-inline-end: 14px; }

/* Price currency sits on the correct side of the number */
html[dir="rtl"] .product-price span,
html[dir="rtl"] .product-detail-price span {
  margin-left: 0;
  margin-inline-start: 6px;
}

/* Search input: icon on inline-start, text padded accordingly */
html[dir="rtl"] .search-input {
  padding: 11px 42px 11px 16px;
}
html[dir="rtl"] .search-icon {
  left: auto;
  inset-inline-start: 14px;
}

/* Sort select: chevron on inline-end */
html[dir="rtl"] .sort-select {
  padding: 11px 16px 11px 38px;
}
html[dir="rtl"] .sort-select-wrap::after {
  right: auto;
  inset-inline-end: 14px;
}

/* Floating WhatsApp button moves to the inline-end corner */
html[dir="rtl"] .whatsapp-float {
  right: auto;
  inset-inline-end: 24px;
  padding: 14px 16px 14px 20px;
}

/* Scroll progress bar grows from inline-start */
html[dir="rtl"] .scroll-progress {
  left: auto;
  inset-inline-start: 0;
}

/* Skip link appears from inline-start */
html[dir="rtl"] .skip-link { left: auto; inset-inline-start: 16px; }
html[dir="rtl"] .skip-link:focus { inset-inline-start: 16px; }
`;
let css = read('css/style.css');
if (!css.includes('.lang-switcher')) {
  write('css/style.css', css.trimEnd() + '\n' + rtlCss);
  console.log('RTL CSS appended');
} else {
  console.log('RTL CSS already present, skipped');
}

// ---------- 5. Validate ----------
for (const f of ['js/products.json', 'js/translations/en.json', 'js/translations/fr.json', 'js/translations/ar.json']) {
  JSON.parse(read(f));
  console.log('valid JSON:', f);
}
console.log('PATCH OK');
