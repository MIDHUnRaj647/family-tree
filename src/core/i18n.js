import { en } from '../i18n/en.js';
import { isNativeApp } from './state.js';

export const i18n = { en };
const SUPPORTED_LANGS = new Set(['en', 'ml', 'hi']);
const langLoaders = {
  ml: () => import('../i18n/ml.js').then(m => m.default),
  hi: () => import('../i18n/hi.js').then(m => m.default)
};
const loadingLangs = new Map();

export function isSupportedLang(code) {
  return SUPPORTED_LANGS.has(code);
}

export function urlLang() {
  const pathCode = location.pathname.replace(/^\/+|\/+$/g, '');
  if (isSupportedLang(pathCode)) return pathCode;
  const paramCode = new URLSearchParams(location.search).get('lang');
  return isSupportedLang(paramCode) ? paramCode : null;
}

export const getLang = () => {
  const fromUrl = urlLang();
  if (fromUrl) return fromUrl;
  const saved = localStorage.getItem('kinfolk_lang');
  return isSupportedLang(saved) ? saved : 'en';
};

export const t = key => (i18n[getLang()] || i18n.en)[key] || i18n.en[key] || key;

export async function ensureLang(code) {
  if (!isSupportedLang(code) || i18n[code]) return;
  if (!loadingLangs.has(code)) {
    loadingLangs.set(code, langLoaders[code]().then(dict => {
      i18n[code] = dict;
    }).finally(() => {
      loadingLangs.delete(code);
    }));
  }
  await loadingLangs.get(code);
}

export async function applyLangSetting(code) {
  if (!isSupportedLang(code)) return false;
  await ensureLang(code);
  localStorage.setItem('kinfolk_lang', code);
  document.documentElement.lang = code;
  if (!isNativeApp() && /^\/(?:ml|hi)?\/?$/.test(location.pathname)) {
    const nextPath = code === 'en' ? '/' : '/' + code;
    if (location.pathname !== nextPath || location.search) history.replaceState(null, '', nextPath);
  }
  return true;
}
