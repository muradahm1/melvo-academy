import { APP_CONFIG } from '../config/app-config.js';
import { UI_TRANSLATIONS } from '../data/i18n-data.js';
import { readJson, writeJson } from './storage.js';

const listeners = new Set();

export function getLanguage() {
  const saved = readJson(APP_CONFIG.storageKeys.uiLanguage, null);
  if (saved && APP_CONFIG.supportedUiLanguages.includes(saved)) {
    return saved;
  }
  return APP_CONFIG.defaultLanguage;
}

export function setLanguage(lang) {
  const next = APP_CONFIG.supportedUiLanguages.includes(lang) ? lang : APP_CONFIG.defaultLanguage;
  writeJson(APP_CONFIG.storageKeys.uiLanguage, next);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    applyTranslations();
  }
  for (const cb of listeners) {
    cb(next);
  }
  return next;
}

export function onLanguageChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/**
 * Translate a UI key using the active language (or explicit override).
 */
export function t(key, langOverride = null) {
  const lang = langOverride || getLanguage();
  const dict = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.om;
  return dict[key] ?? UI_TRANSLATIONS.en[key] ?? key;
}

/**
 * Pick bilingual field from an object { om: '...', en: '...' }.
 */
export function pickLang(bilingualObj, langOverride = null) {
  if (!bilingualObj) return '';
  if (typeof bilingualObj === 'string') return bilingualObj;
  const lang = langOverride || getLanguage();
  return bilingualObj[lang] || bilingualObj.om || bilingualObj.en || '';
}

/**
 * Applies translations to any element with [data-i18n] or [data-i18n-placeholder].
 */
export function applyTranslations(root = document) {
  if (!root) return;
  const lang = getLanguage();
  root.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key, lang);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (key) node.setAttribute('placeholder', t(key, lang));
  });
}
