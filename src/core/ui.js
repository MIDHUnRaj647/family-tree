import { esc, icon } from './icons.js';
import { t } from './i18n.js';
import {
  dialog,
  isNativeApp,
  reducedMotion,
  runtime,
  state,
  voiceBlobCache
} from './state.js';
import { clearLoaderTimer, getNativeSessionToken, mediaUrl, showToastTopLayer } from './api.js';
import { syncAds } from './ads.js';
import { formatDate, inferAudioMime, initials } from './format.js';

let uiDateSeq = 0;

export function avatar(member, size = '') {
  const photo = member.photos?.[0];
  return '<span class="avatar ' + size + '"><span>' + esc(initials(member.name)) + '</span>' +
    (photo ? photoImage(photo, '') : '') + '</span>';
}

export function photoImage(photo, alt, classes = '') {
  const src = mediaUrl(photo.url);
  if (photo.tile === undefined) {
    return '<img class="' + classes + '" src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">';
  }
  const left = -(photo.tile % 3) * 100;
  const top = -Math.floor(photo.tile / 3) * 100;
  return '<span class="sprite ' + classes + '"><img class="sheet" src="' + esc(src) + '" alt="' + esc(alt) +
    '" style="left:' + left + '%;top:' + top + '%" loading="lazy"></span>';
}

export function act(action, label, symbol, classes = '', id = '') {
  return '<button type="button" class="button ' + classes + '" data-action="' + action + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' +
    (symbol ? icon(symbol, 18) : '') + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>';
}

export function tool(action, label, symbol, id = '', aria = '') {
  return '<button type="button" class="icon-button" data-action="' + action + '" aria-label="' + label + '" title="' + label + '"' +
    (id ? ' data-id="' + esc(id) + '"' : '') + aria + '>' + icon(symbol, 18) + '</button>';
}

export function nav(view, label, symbol) {
  return '<button class="nav-item ' + (state.view === view ? 'active' : '') + '" data-action="view" data-id="' + view +
    '"' + (state.view === view ? ' aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + label + '</span></button>';
}

export function langToggleMarkup(code) {
  return '<div class="lang-toggle" role="group" aria-label="' + t('chooseLang') + '">' +
    [['en', 'EN'], ['ml', 'മലയാളം'], ['hi', 'हिन्दी']].map(([id, label]) =>
      '<button type="button" class="lang-option' + (code === id ? ' active' : '') + '" data-action="set-lang" data-id="' + id + '" aria-pressed="' + (code === id) + '">' + label + '</button>'
    ).join('') + '</div>';
}

export function themeToggleMarkup() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  return '<div class="lang-toggle" role="group" aria-label="Theme">' +
    '<button type="button" class="lang-option' + (!isDark ? ' active' : '') + '" data-action="set-theme" data-id="light" aria-pressed="' + (!isDark) + '">' + icon('sun', 14) + '<span>Light</span></button>' +
    '<button type="button" class="lang-option' + (isDark ? ' active' : '') + '" data-action="set-theme" data-id="dark" aria-pressed="' + isDark + '">' + icon('moon', 14) + '<span>Dark</span></button>' +
    '</div>';
}

export function googleButton() {
  if (!state.googleEnabled || isNativeApp()) return '';
  const gIcon = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.5 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12Z"/><path fill="#34A853" d="M3.6 7.3l3.2 2.4C7.7 7.7 9.7 6.3 12 6.3c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.5 14.7 2.5 12 2.5 8.2 2.5 5 4.6 3.6 7.3Z"/><path fill="#FBBC05" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.1 4.8 5.4 8.8 5.4Z"/><path fill="#4285F4" d="M21.1 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.3-1 2.3-2.1 3l3 2.4c1.8-1.6 2.7-4 2.7-7.7Z"/></svg>';
  return '<button type="button" class="button google-btn" data-action="google-login">' + gIcon + '<span>' + t('continueGoogle') + '</span></button>';
}

export function empty(symbol, title, description, actions = '') {
  return '<section class="empty"><span class="empty-icon">' + icon(symbol, 30) + '</span><h2>' + title + '</h2><p>' + description + '</p>' + actions + '</section>';
}

export function statCard(symbol, number, label, color) {
  return '<div class="stat"><span class="stat-icon ' + color + '">' + icon(symbol, 22) + '</span><div><strong>' + number + '</strong><span>' + label + '</span></div></div>';
}

export function personRow(member, role = '') {
  const subtitle = member.birth ? t('born') + ' ' + member.birth.slice(0, 4) : t('familyMember');
  const voiceTag = member.voices?.length ? ' · 🎙 ' + member.voices.length : '';
  return '<button type="button" class="person-row" data-action="member" data-id="' + esc(member.id) + '">' + avatar(member, 'small') +
    '<span><strong>' + esc(member.name) + '</strong><small>' + esc((role ? role + ' · ' + subtitle : subtitle) + voiceTag) +
    '</small></span>' + icon('chevron', 17) + '</button>';
}

export function photoTile(member, photo) {
  return '<button type="button" class="photo-tile" data-action="photo" data-id="' + esc(member.id + ':' + photo.id) + '">' +
    photoImage(photo, '') + '<span>' + esc(member.name) + '</span></button>';
}

export function uiSelect(name, items, selected = '', options = {}) {
  const current = items.find(item => item.value === selected && !item.disabled) || items.find(item => !item.disabled) || items[0] || { value: '', label: '' };
  const searchable = options.searchable ?? items.length > 6;
  return '<div class="ui-select">' +
    '<input type="hidden"' + (name ? ' name="' + esc(name) + '"' : '') + (options.id ? ' id="' + esc(options.id) + '"' : '') + ' value="' + esc(current.value) + '">' +
    '<button type="button" class="ui-select-trigger" aria-expanded="false"' + (options.ariaLabel ? ' aria-label="' + esc(options.ariaLabel) + '"' : '') + '>' +
    '<span>' + esc(current.label) + '</span>' + icon('down', 15) + '</button>' +
    '<div class="ui-select-menu" role="listbox" hidden>' +
    (searchable ? '<input type="search" class="ui-select-search" placeholder="Search…" autocomplete="off">' : '') +
    items.map(item => '<button type="button" class="ui-select-option' + (item.value === current.value ? ' selected' : '') + (item.disabled ? ' is-locked' : '') +
      '" role="option" data-value="' + esc(item.value) + '"' +
      (item.disabled ? ' aria-disabled="true" data-locked-msg="' + esc(item.lockMsg || ('Available in ' + (item.badge || 'Heritage Pack & Premium') + '.')) + '"' : '') +
      ' aria-selected="' + (item.value === current.value) + '">' +
      '<span>' + esc(item.label) + '</span>' +
      (item.disabled
        ? '<small class="ui-opt-lock">' + icon('lock', 12) + '<span>' + esc(item.badge || 'Heritage & Premium') + '</span></small>'
        : (item.value === current.value ? icon('check', 15) : '')) +
      '</button>').join('') +
    '</div></div>';
}

export function genderPills(selected = '') {
  const opts = [
    { value: 'male', label: t('male') },
    { value: 'female', label: t('female') },
    { value: 'other', label: t('other') }
  ];
  return '<fieldset class="gender-pills"><legend>' + t('gender') + '</legend><div class="gender-pill-row">' +
    opts.map(opt => '<label class="gender-pill"><input type="radio" name="gender" value="' + opt.value + '"' +
      (selected === opt.value ? ' checked' : '') + '><span>' + esc(opt.label) + '</span></label>').join('') +
    '</div></fieldset>';
}

export function uiDate(label, name, value = '') {
  const display = value ? formatDate(value) : t('selectDate');
  const lblId = 'ui-date-lbl-' + (++uiDateSeq);
  return '<div class="ui-field"><span class="ui-field-label" id="' + lblId + '">' + label + '</span><div class="ui-date">' +
    '<input type="hidden" name="' + esc(name) + '" value="' + esc(value) + '">' +
    '<button type="button" class="ui-date-trigger' + (value ? '' : ' empty-val') + '" aria-expanded="false" aria-labelledby="' + lblId + '">' +
    '<span>' + esc(display) + '</span>' + icon('calendar', 16) + '</button>' +
    '<div class="ui-date-menu" role="dialog" aria-labelledby="' + lblId + '" hidden></div></div></div>';
}

export function input(label, name, value = '', options = {}) {
  if (options.type === 'date') return uiDate(label, name, value);
  const fieldHtml = '<input name="' + name + '" type="' + (options.type || 'text') + '" value="' + esc(value) + '"' +
    (options.className ? ' class="' + esc(options.className) + '"' : '') +
    (options.max ? ' maxlength="' + options.max + '"' : '') + (options.min ? ' minlength="' + options.min + '"' : '') +
    (options.inputMode ? ' inputmode="' + options.inputMode + '"' : '') +
    (options.pattern ? ' pattern="' + options.pattern + '"' : '') +
    (options.placeholder ? ' placeholder="' + esc(options.placeholder) + '"' : '') +
    (options.auto ? ' autocomplete="' + options.auto + '"' : '') + (options.required ? ' required' : '') + '>';
  if (options.type === 'password') {
    return '<label>' + label + '<div class="pw-wrap">' + fieldHtml +
      '<button type="button" class="pw-toggle" data-action="toggle-pw">Show</button></div></label>';
  }
  return '<label>' + label + fieldHtml + '</label>';
}

export function form(action, id, fields, label, extras = '', options = {}) {
  const footerClass = options.stickyFooter ? 'form-footer sticky-form-footer' : 'form-footer';
  return '<form data-form="' + action + '" data-id="' + esc(id) + '">' + fields +
    '<div class="' + footerClass + '"><p class="form-message" role="status"></p><div class="form-actions"><button class="button primary" type="submit">' + label + '</button>' + extras + '</div></div></form>';
}

export function closeSelects(except = null) {
  document.querySelectorAll('.ui-select.open, .ui-date.open').forEach(el => {
    if (el === except) return;
    el.classList.remove('open');
    el.querySelector('.ui-select-trigger, .ui-date-trigger')?.setAttribute('aria-expanded', 'false');
    const menu = el.querySelector('.ui-select-menu, .ui-date-menu');
    if (menu) {
      menu.hidden = true;
      menu.style.position = '';
      menu.style.left = '';
      menu.style.top = '';
      menu.style.right = '';
      menu.style.bottom = '';
      menu.style.width = '';
    }
  });
}

export function modal(title, content, options = {}) {
  if (runtime.activeOriginCard && !options.keepOrigin) {
    runtime.activeOriginCard.style.opacity = '';
    runtime.activeOriginCard = null;
  }
  if (!dialog.open) runtime.dialogReturn = document.activeElement;
  const activeToast = document.querySelector('#toast');
  const hadVisibleToast = Boolean(activeToast?.classList.contains('visible'));
  if (activeToast && activeToast.parentElement === dialog) document.body.appendChild(activeToast);
  if (options.className === 'profile-modal') {
    runtime.profileReturn = null;
  } else if (dialog.open && dialog.classList.contains('profile-modal') && runtime.profileMemberId) {
    runtime.profileReturn = { id: runtime.profileMemberId, tab: runtime.profileTab || 'overview' };
  }
  const backBtn = runtime.profileReturn && options.className !== 'profile-modal'
    ? tool('modal-back', 'Back to profile', 'back')
    : '';
  const titleHtml = options.compactHead
    ? '<span class="modal-eyebrow">' + esc(options.eyebrow || '') + '</span>'
    : '<h2 id="dialog-title">' + esc(title) + '</h2>';
  const headHtml = options.hideHead
    ? ''
    : '<header class="modal-head">' +
        '<div class="modal-head-main">' + backBtn + titleHtml + '</div>' +
        tool('dismiss-dialog', 'Close dialog', 'close') +
      '</header>';
  dialog.className = options.className || '';
  dialog.innerHTML = headHtml + '<div class="modal-body">' + content + '</div>';
  if (!dialog.open) {
    dialog.showModal();
    syncAds();
    if (!options.skipAnim && window.gsap && !reducedMotion()) {
      window.gsap.fromTo(dialog,
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }
  if (hadVisibleToast) showToastTopLayer(activeToast);
  dialog.querySelector(options.focus || '.modal-head [data-action="dismiss-dialog"], .modal-head button, [data-action="dismiss-dialog"]')?.focus({ preventScroll: true });
}

export function closeDialog() {
  if (!dialog.open) return;
  const origin = runtime.activeOriginCard;
  if (origin?.isConnected && dialog.classList.contains('feature-modal') && window.gsap && !reducedMotion()) {
    runtime.activeOriginCard = null;
    const fromRect = dialog.getBoundingClientRect();
    const toRect = origin.getBoundingClientRect();
    const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
    const sx = Math.max(0.2, toRect.width / Math.max(1, fromRect.width));
    const sy = Math.max(0.15, toRect.height / Math.max(1, fromRect.height));
    window.gsap.to(dialog.querySelectorAll('.modal-head, .modal-body'), { opacity: 0, duration: 0.14, ease: 'power1.in' });
    window.gsap.to(dialog, {
      x: dx, y: dy, scaleX: sx, scaleY: sy, borderRadius: 16, opacity: 0.15,
      duration: 0.32, ease: 'power3.inOut',
      onComplete: () => {
        origin.style.opacity = '';
        window.gsap.set(dialog, { clearProps: 'all' });
        dialog.close();
      }
    });
    return;
  }
  if (origin) { origin.style.opacity = ''; runtime.activeOriginCard = null; }
  dialog.close();
}

export function showSplash(name = '', isNew = false) {
  if (reducedMotion()) return;
  clearLoaderTimer();
  const loader = document.querySelector('#aalayam-loader');
  if (loader) { loader.classList.remove('active'); loader.hidden = true; }
  document.querySelector('#aalayam-splash')?.remove();
  const splash = document.createElement('div');
  splash.id = 'aalayam-splash';
  splash.className = 'aalayam-splash';
  splash.setAttribute('aria-hidden', 'true');
  const greeting = isNew ? t('welcomeNew') : t('welcomeBack');
  splash.innerHTML = '<div class="aalayam-splash-inner">' +
    '<div class="aalayam-splash-logo">' + icon('brand', 46) + '</div>' +
    '<h2>Aalayam<span>.</span></h2>' +
    '<p>' + esc(name ? greeting + ', ' + name : 'The family tree') + '</p></div>';
  document.body.appendChild(splash);
  requestAnimationFrame(() => splash.classList.add('visible'));
  if (window.gsap) {
    window.gsap.fromTo(splash.querySelector('.aalayam-splash-inner'),
      { opacity: 0, y: 16, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    window.gsap.fromTo(splash.querySelector('.aalayam-splash-logo'),
      { scale: 0.72, rotate: -6 },
      { scale: 1, rotate: 0, duration: 0.55, ease: 'back.out(1.7)' });
    splash.querySelectorAll('.aalayam-splash-logo svg path, .aalayam-splash-logo svg circle').forEach((shape, idx) => {
      const len = shape.getTotalLength?.() || 0;
      if (len) {
        window.gsap.fromTo(shape,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.6, delay: 0.1 + idx * 0.08, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' });
      }
    });
  }
  setTimeout(() => {
    splash.classList.remove('visible');
    setTimeout(() => { splash.remove(); syncAds(); }, 360);
  }, 1350);
}

export async function fetchVoiceBlobUrl(url) {
  if (!url) return '';
  if (voiceBlobCache.has(url)) return voiceBlobCache.get(url);
  const headers = {};
  if (isNativeApp()) {
    const token = getNativeSessionToken();
    if (token) headers.Authorization = 'Bearer ' + token;
  }
  const resp = await fetch(url, { credentials: 'include', headers });
  if (!resp.ok) throw new Error('Audio unavailable');
  const buf = await resp.arrayBuffer();
  const mime = inferAudioMime({ type: resp.headers.get('content-type') });
  const blobUrl = URL.createObjectURL(new Blob([buf], { type: mime }));
  voiceBlobCache.set(url, blobUrl);
  return blobUrl;
}

export function hydrateVoicePlayers(root = dialog) {
  root?.querySelectorAll('audio[data-voice-src]').forEach(el => {
    const rawUrl = el.dataset.voiceSrc;
    if (!rawUrl || el.dataset.hydrated) return;
    el.dataset.hydrated = '1';
    fetchVoiceBlobUrl(rawUrl)
      .then(blobUrl => {
        if (!blobUrl || !el.isConnected) return;
        el.src = blobUrl;
        el.load?.();
      })
      .catch(() => {
        if (el.isConnected && !el.src) el.src = rawUrl;
      });
  });
}
