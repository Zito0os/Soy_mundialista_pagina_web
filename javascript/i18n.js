'use strict';
(function(){
  const DEFAULT_LANG = 'es';
  const STORAGE_KEY = 'app.lang';
  const I18N_DIR = 'i18n/';

  function getSavedLang(){
    try { return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG; } catch { return DEFAULT_LANG; }
  }
  function saveLang(lang){
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
  }

  async function loadLang(lang){
    const url = `${I18N_DIR}${lang}.json?v=20251116`;
    const res = await fetch(url);
    if(!res.ok){ throw new Error(`i18n load failed: ${url}`); }
    return res.json();
  }

  function translateStaticText(dict){
    const map = dict._textMap || {};
    // data-i18n keys take priority
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const t = map[key];
      if(typeof t === 'string') el.textContent = t;
    });
    // Attributes: placeholder, title, alt, aria-label
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const t = map[key];
      if(typeof t === 'string') el.setAttribute('placeholder', t);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const t = map[key];
      if(typeof t === 'string') el.setAttribute('title', t);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      const t = map[key];
      if(typeof t === 'string') el.setAttribute('alt', t);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria-label');
      const t = map[key];
      if(typeof t === 'string') el.setAttribute('aria-label', t);
    });
    // Opportunistic: translate exact text matches if element has data-i18n-original
    document.querySelectorAll('[data-i18n-original]').forEach(el => {
      const orig = el.getAttribute('data-i18n-original');
      const t = map[orig];
      if(typeof t === 'string') el.textContent = t;
    });
  }

  function translateStatsTabs(dict){
    if(!dict.statsPage) return;
    const s = dict.statsPage;
    const set = (sel, key) => {
      const el = document.querySelector(sel);
      if(el && s[key]) el.textContent = s[key];
    };
    set('[data-i18n-stats-back]', 'back');
    set('[data-i18n-stats-tab]', 'tabStats');
    set('[data-i18n-stats-team]', 'teamStats');
    // Optional metric labels
    const map = {
      shots: '[data-i18n-shots]', shotsOnTarget: '[data-i18n-shots-on]', possession: '[data-i18n-possession]',
      passes: '[data-i18n-passes]', passAccuracy: '[data-i18n-pass-accuracy]', fouls: '[data-i18n-fouls]',
      yellowCards: '[data-i18n-yellow]', redCards: '[data-i18n-red]', offsides: '[data-i18n-offsides]', corners: '[data-i18n-corners]'
    };
    Object.entries(map).forEach(([k, sel]) => {
      const el = document.querySelector(sel);
      if(el && s[k]) el.textContent = s[k];
    });

    // aria-label bindings like data-i18n-aria-label="statsPage.back"
    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria-label');
      const parts = key ? key.split('.') : [];
      if(parts.length === 2 && parts[0] === 'statsPage'){
        const k = parts[1];
        if(s[k]) el.setAttribute('aria-label', s[k]);
      }
    });
  }

  function applyI18n(dict){
    translateStaticText(dict);
    translateStatsTabs(dict);
    document.documentElement.setAttribute('lang', dict.lang || 'es');
  }

  function updateLanguageIndicator(lang){
    // Actualizar indicador visual del idioma actual
    document.querySelectorAll('[data-lang]').forEach(el => {
      const elLang = el.getAttribute('data-lang');
      if(elLang === lang){
        el.style.fontWeight = 'bold';
        el.style.textDecoration = 'underline';
      } else {
        el.style.fontWeight = 'normal';
        el.style.textDecoration = 'none';
      }
    });
  }
  //cambia el idioma de las cosas
  async function changeLanguage(lang){
    if(!lang) return;
    saveLang(lang);
    try {
      const dict = await loadLang(lang);
      applyI18n(dict);
      updateLanguageIndicator(lang);
      // Close the language menu if it's open
      const idiomaBtn = document.getElementById('idioma-btn');
      if(idiomaBtn) {
        const idiomaContainer = idiomaBtn.parentElement;
        if(idiomaContainer) {
          idiomaContainer.classList.remove('active');
        }
      }
    } catch(err){ 
      console.warn('Error changing language:', err);
      // Robust fallback to default (Spanish) to always allow returning to ES
      try {
        const fallback = DEFAULT_LANG;
        if(lang !== fallback){
          saveLang(fallback);
          const dict = await loadLang(fallback);
          applyI18n(dict);
          updateLanguageIndicator(fallback);
        }
      } catch(e2){
        console.warn('Error applying fallback language:', e2);
      }
    }
  }

  async function init(){
    const select = document.querySelector('[data-lang-select]');
    const current = getSavedLang();
    
    // Cargar idioma actual
    try {
      const dict = await loadLang(current);
      applyI18n(dict);
      updateLanguageIndicator(current);
    } catch(e){
      console.warn(e);
      if(current !== DEFAULT_LANG){
        const dict = await loadLang(DEFAULT_LANG);
        applyI18n(dict);
        updateLanguageIndicator(DEFAULT_LANG);
      }
    }

    // Soporte para select tradicional
    if(select){
      select.value = current;
      select.addEventListener('change', async (e) => {
        await changeLanguage(e.target.value);
      });
    }

    // Soporte para items clickeables: [data-lang]
    document.querySelectorAll('[data-lang]').forEach(el => {
      el.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const lang = el.getAttribute('data-lang');
        await changeLanguage(lang);
      });
    });

    // Sincronización entre pestañas/ventanas
    window.addEventListener('storage', async (e) => {
      if(e.key === STORAGE_KEY && e.newValue){
        const newLang = e.newValue;
        try {
          const dict = await loadLang(newLang);
          applyI18n(dict);
          updateLanguageIndicator(newLang);
          if(select) select.value = newLang;
        } catch(err){
          console.warn('Error syncing language across tabs:', err);
        }
      }
    });
  }

  // Exponer función global para re-aplicar traducciones después de cargar contenido dinámico
  window.i18nReapply = async function(){
    const lang = getSavedLang();
    try {
      const dict = await loadLang(lang);
      applyI18n(dict);
    } catch(e){
      console.warn('Error re-applying i18n:', e);
    }
  };

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
