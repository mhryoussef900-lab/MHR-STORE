// ============================================================
//  MHR STORE — TRANSLATION & STRING UTILITY
//  Loads js/translations/<lang>.json, fills data-i18n elements,
//  persists the chosen language, and sets dir/lang on <html>.
// ============================================================

window.MHR_I18N = {
  currentLang: 'en',
  strings: {},

  async init(lang = null) {
    // 1. Resolve language: param -> localStorage -> browser default -> en
    lang = lang || localStorage.getItem('mhr-store-lang') || this.detectBrowserLang() || 'en';
    this.currentLang = lang;

    try {
      const res = await fetch(`js/translations/${lang}.json`);
      if (res.ok) {
        this.strings = await res.json();
      } else {
        this.strings = {};
      }
    } catch (e) {
      console.warn('Could not load translations:', e);
      this.strings = {};
    }

    // 2. Apply RTL/LTR direction + lang attribute
    this.applyDirection();

    // 3. Fill translated DOM elements
    this.apply();
  },

  // Detect user's browser language (en/fr/ar supported, anything else -> en)
  detectBrowserLang() {
    const navLang = (navigator.language || navigator.userLanguage || '').slice(0, 2).toLowerCase();
    return ['en', 'fr', 'ar'].includes(navLang) ? navLang : 'en';
  },

  // Switch language, persist it, reload so all pages pick it up
  setLang(lang) {
    this.currentLang = lang;
    localStorage.setItem('mhr-store-lang', lang);
    document.location.reload();
  },

  getLang() {
    return this.currentLang;
  },

  // Apply RTL direction for Arabic, LTR otherwise; set <html> lang/dir
  applyDirection() {
    const html = document.documentElement;
    const isRtl = this.currentLang === 'ar';
    html.setAttribute('lang', this.currentLang);
    html.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    document.body.classList.toggle('rtl', isRtl);
  },

  t(key, replacements = {}) {
    let str = this.strings[key] || key;
    Object.keys(replacements).forEach((k) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), replacements[k]);
    });
    return str;
  },

  apply() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && this.strings[key]) {
        el.textContent = this.strings[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key && this.strings[key]) {
        el.setAttribute('placeholder', this.strings[key]);
      }
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const key = el.getAttribute('data-i18n-alt');
      if (key && this.strings[key]) {
        el.setAttribute('alt', this.strings[key]);
      }
    });

    // Re-render select options (shop sort & filters already have data-i18n on text nodes)
    document.querySelectorAll('option[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && this.strings[key]) {
        el.textContent = this.strings[key];
      }
    });
  }
};
