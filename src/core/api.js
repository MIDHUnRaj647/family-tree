import {
  DEFAULT_NATIVE_API_BASE,
  NATIVE_SESSION_KEY,
  dialog,
  isNativeApp,
  state
} from './state.js';
import { syncAds } from './ads.js';

let pendingLoads = 0;
let loaderTimer = null;
let toastTimer;
let toastHideTimer;

export const getNativeSessionToken = () => (isNativeApp() ? (localStorage.getItem(NATIVE_SESSION_KEY) || '') : '');

export const setNativeSessionToken = token => {
  if (!isNativeApp()) return;
  if (token) localStorage.setItem(NATIVE_SESSION_KEY, token);
  else localStorage.removeItem(NATIVE_SESSION_KEY);
};

export function apiBase() {
  const configured = localStorage.getItem('kinfolk_api_base') || window.KINFOLK_API_BASE || '';
  if (configured) return configured.replace(/\/+$/, '');
  return isNativeApp() ? DEFAULT_NATIVE_API_BASE : '';
}

export const mediaUrl = url => (typeof url === 'string' && url.startsWith('/api/') ? apiBase() + url : url || '');

export function showLoader() {
  if (document.querySelector('#aalayam-splash')) return;
  pendingLoads++;
  if (pendingLoads !== 1) return;
  clearTimeout(loaderTimer);
  loaderTimer = setTimeout(() => {
    const el = document.querySelector('#aalayam-loader');
    if (!el || pendingLoads <= 0 || document.querySelector('#aalayam-splash')) return;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('active'));
  }, 110);
}

export function hideLoader() {
  pendingLoads = Math.max(0, pendingLoads - 1);
  if (pendingLoads > 0) return;
  clearTimeout(loaderTimer);
  const el = document.querySelector('#aalayam-loader');
  if (!el) return;
  el.classList.remove('active');
  setTimeout(() => { if (pendingLoads === 0) el.hidden = true; }, 200);
}

export function clearLoaderTimer() {
  clearTimeout(loaderTimer);
}

export async function api(url, method = 'GET', data, opts = {}) {
  const skipLoader = Boolean(opts.silent) || url.startsWith('/api/auth/');
  if (!skipLoader) showLoader();
  try {
    const headers = {};
    if (isNativeApp()) {
      headers['X-Session-Mode'] = 'bearer';
      const sessionToken = getNativeSessionToken();
      if (sessionToken) headers.Authorization = 'Bearer ' + sessionToken;
    }
    const options = { method, credentials: 'include', headers };
    if (data !== undefined) {
      headers['Content-Type'] = data instanceof Blob ? data.type : 'application/json';
      options.body = data instanceof Blob ? data : JSON.stringify(data);
    }
    const target = url.startsWith('/') ? apiBase() + url : url;
    const response = await fetch(target, options);
    const rawText = await response.text();
    let value = {};
    if (rawText) {
      try { value = JSON.parse(rawText); }
      catch { if (!response.ok) throw new Error('Server returned an unexpected response.'); }
    }
    if (!response.ok) throw new Error(value.error || 'Something went wrong.');
    return value;
  } finally {
    if (!skipLoader) hideLoader();
  }
}

export function showToastTopLayer(box) {
  if (!box) return;
  if (typeof box.showPopover === 'function') {
    if (!box.hasAttribute('popover')) box.setAttribute('popover', 'manual');
    try {
      if (box.matches(':popover-open')) box.hidePopover();
      box.showPopover();
      return;
    } catch {}
  }
  const host = dialog?.open ? dialog : document.body;
  if (host && box.parentElement !== host) host.appendChild(box);
}

export function toast(message) {
  const box = document.querySelector('#toast');
  if (!box) return;
  box.textContent = message;
  clearTimeout(toastTimer);
  clearTimeout(toastHideTimer);
  showToastTopLayer(box);
  box.classList.remove('visible');
  void box.offsetWidth;
  box.classList.add('visible');
  toastTimer = setTimeout(() => {
    box.classList.remove('visible');
    if (typeof box.hidePopover === 'function') {
      toastHideTimer = setTimeout(() => {
        if (!box.classList.contains('visible')) {
          try { if (box.matches(':popover-open')) box.hidePopover(); } catch {}
        }
      }, 220);
    }
  }, 4200);
}

export function applyTheme(next, persist = true) {
  const theme = next === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  if (persist) localStorage.setItem('kinfolk_theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070b09' : '#f7f8f3');
  window.Capacitor?.Plugins?.SystemBars?.setStyle?.({ style: theme === 'dark' ? 'DARK' : 'LIGHT' }).catch(() => {});
}

export function syncViewport() {
  const vv = window.visualViewport;
  const height = vv ? vv.height : window.innerHeight;
  document.documentElement.style.setProperty('--vvh', Math.round(height) + 'px');
  const active = document.activeElement;
  const isField = Boolean(active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active.type !== 'file' && active.type !== 'hidden');
  const keyboardOpen = window.innerWidth <= 900 && (window.innerHeight - height > 120 || (isField && vv && vv.height < window.innerHeight * 0.85));
  const wasKeyboardOpen = document.body.classList.contains('keyboard-open');
  const nextKeyboardOpen = Boolean(keyboardOpen);
  document.body.classList.toggle('keyboard-open', nextKeyboardOpen);
  if (wasKeyboardOpen !== nextKeyboardOpen) syncAds();
}

export function initTheme() {
  const saved = localStorage.getItem('kinfolk_theme');
  const initial = saved === 'dark' || saved === 'light'
    ? saved
    : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial, false);
}
