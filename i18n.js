// i18n.js - Internationalization Engine

class I18n {
  constructor() {
    this.currentLang = localStorage.getItem('ifa_lang') || 'en';
    this.translations = translations;
  }

  // Get translation for a key
  t(key) {
    return this.translations[this.currentLang]?.[key] || this.translations['en'][key] || key;
  }

  // Change language
  setLanguage(lang) {
    if (this.translations[lang]) {
      this.currentLang = lang;
      localStorage.setItem('ifa_lang', lang);
      this.updatePageTranslations();
    }
  }

  // Update all elements with data-i18n attribute
  updatePageTranslations() {
    // Text content
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      element.textContent = this.t(key);
    });

    // Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.t(key);
    });

    // Set HTML lang attribute
    document.documentElement.lang = this.currentLang;
  }

  // Initialize i18n on page load
  init() {
    this.updatePageTranslations();
    
    // Language selector
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');
    
    if (langBtn && langDropdown) {
      langBtn.addEventListener('click', () => {
        langDropdown.classList.toggle('hidden');
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!langBtn.contains(e.target) && !langDropdown.contains(e.target)) {
          langDropdown.classList.add('hidden');
        }
      });

      // Language options
      document.querySelectorAll('.lang-option').forEach(btn => {
        btn.addEventListener('click', () => {
          const lang = btn.getAttribute('data-lang');
          this.setLanguage(lang);
          langDropdown.classList.add('hidden');
        });
      });
    }
  }
}

// Global i18n instance
const i18n = new I18n();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => i18n.init());
} else {
  i18n.init();
}
