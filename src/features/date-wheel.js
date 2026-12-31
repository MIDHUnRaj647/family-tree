import { esc } from '../core/icons.js';
import { t } from '../core/i18n.js';
import { reducedMotion } from '../core/state.js';
import { toast } from '../core/api.js';
import { formatDate } from '../core/format.js';
import { closeSelects } from '../core/ui.js';

export const DATE_WHEEL_MIN_YEAR = 1800;
export const DATE_WHEEL_MAX_YEAR = 2100;
const DATE_WHEEL_ITEM_H = 38;
const shortMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
let dateWheelUid = 0;

function daysInUtcMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function buildIsoDate(year, month, day) {
  return String(year).padStart(4, '0') + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

export function setUiDateInput(wrap, iso) {
  const hidden = wrap.querySelector('input[type="hidden"]');
  const trig = wrap.querySelector('.ui-date-trigger');
  if (hidden) hidden.value = iso;
  if (trig) {
    trig.classList.toggle('empty-val', !iso);
    const span = trig.querySelector('span');
    if (span) span.textContent = iso ? formatDate(iso) : t('selectDate');
  }
}

function getWheelItemHeight(col) {
  return col?.querySelector('.ui-date-opt')?.offsetHeight || DATE_WHEEL_ITEM_H;
}

function scrollWheelTo(col, idx, smooth = true) {
  if (!col) return;
  const top = Math.max(0, idx) * getWheelItemHeight(col);
  if (typeof col.scrollTo === 'function') {
    col.scrollTo({ top, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
  } else {
    col.scrollTop = top;
  }
}

function buildDayOptionsMarkup(maxDays, activeDay, uid) {
  let html = '';
  for (let d = 1; d <= maxDays; d++) {
    const sel = d === activeDay;
    html += '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-d-' + d +
      '" role="option" tabindex="-1" data-val="' + d + '" aria-selected="' + sel + '">' + String(d).padStart(2, '0') + '</button>';
  }
  return html;
}

function updateWheelColumnActive(col, activeVal) {
  if (!col) return;
  let activeId = '';
  col.querySelectorAll('.ui-date-opt').forEach(opt => {
    const isSel = Number(opt.dataset.val) === activeVal;
    opt.classList.toggle('active', isSel);
    opt.setAttribute('aria-selected', String(isSel));
    if (isSel) activeId = opt.id;
  });
  if (activeId) col.setAttribute('aria-activedescendant', activeId);
}

function syncDateWheelState(wrap, commit = true) {
  const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(wrap.dataset.year) || DATE_WHEEL_MIN_YEAR));
  const m = Math.min(11, Math.max(0, Number(wrap.dataset.month) || 0));
  const maxD = daysInUtcMonth(y, m);
  const prefDay = Math.min(31, Math.max(1, Number(wrap.dataset.prefDay || wrap.dataset.day) || 1));
  const d = Math.min(prefDay, maxD);
  wrap.dataset.year = String(y);
  wrap.dataset.month = String(m);
  wrap.dataset.day = String(d);
  const menu = wrap.querySelector('.ui-date-menu');
  const yearCol = menu?.querySelector('[data-wheel="year"]');
  const monthCol = menu?.querySelector('[data-wheel="month"]');
  const dayCol = menu?.querySelector('[data-wheel="day"]');
  if (dayCol) {
    const currentDayOpts = dayCol.querySelectorAll('.ui-date-opt').length;
    if (currentDayOpts !== maxD) {
      const uid = wrap.dataset.uid || 'dw';
      wrap._dayLock = true;
      dayCol.innerHTML = buildDayOptionsMarkup(maxD, d, uid);
      dayCol.scrollTop = (d - 1) * getWheelItemHeight(dayCol);
      requestAnimationFrame(() => { wrap._dayLock = false; });
    }
  }
  updateWheelColumnActive(yearCol, y);
  updateWheelColumnActive(monthCol, m);
  updateWheelColumnActive(dayCol, d);
  const iso = buildIsoDate(y, m, d);
  const preview = menu?.querySelector('.ui-date-preview');
  if (preview) preview.textContent = formatDate(iso);
  const yearJump = menu?.querySelector('.ui-date-year-jump');
  if (yearJump && document.activeElement !== yearJump) yearJump.value = String(y);
  const typedInput = menu?.querySelector('.ui-date-typed');
  if (typedInput && document.activeElement !== typedInput) typedInput.value = toDmyDisplay(iso);
  if (commit) {
    wrap.dataset.dirty = '1';
    setUiDateInput(wrap, iso);
  }
}

function attachWheelScroll(wrap, col) {
  if (!col) return;
  col.addEventListener('scroll', () => {
    if (wrap._wheelInit) return;
    const wheel = col.dataset.wheel;
    if (wheel === 'day' && wrap._dayLock) return;
    const opts = col.querySelectorAll('.ui-date-opt');
    if (!opts.length) return;
    const itemH = getWheelItemHeight(col);
    const idx = Math.min(opts.length - 1, Math.max(0, Math.round(col.scrollTop / itemH)));
    const val = Number(opts[idx].dataset.val);
    if (wheel === 'year') {
      if (Number(wrap.dataset.year) === val) return;
      wrap.dataset.year = String(val);
    } else if (wheel === 'month') {
      if (Number(wrap.dataset.month) === val) return;
      wrap.dataset.month = String(val);
    } else if (wheel === 'day') {
      if (Number(wrap.dataset.day) === val && Number(wrap.dataset.prefDay) === val) return;
      wrap.dataset.prefDay = String(val);
      wrap.dataset.day = String(val);
    }
    syncDateWheelState(wrap, true);
  }, { passive: true });
}

function parseTypedDate(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^\d{4}$/.test(s)) {
    const y = Number(s);
    if (y >= DATE_WHEEL_MIN_YEAR && y <= DATE_WHEEL_MAX_YEAR) return { iso: s, year: y, yearOnly: true };
    return null;
  }
  let y, mo, d;
  let m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
  if (m) {
    d = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
  } else {
    m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/);
    if (m) { y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]); }
  }
  if (!y || y < DATE_WHEEL_MIN_YEAR || y > DATE_WHEEL_MAX_YEAR || mo < 1 || mo > 12) return null;
  const maxD = daysInUtcMonth(y, mo - 1);
  if (d < 1 || d > maxD) return null;
  return { iso: buildIsoDate(y, mo - 1, d), year: y, month: mo - 1, day: d, yearOnly: false };
}

function toDmyDisplay(iso) {
  if (!iso) return '';
  if (/^\d{4}$/.test(iso)) return iso;
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? (m[3] + '/' + m[2] + '/' + m[1]) : iso;
}

export function renderCalendar(wrap, year, month, day = 1, hasValue = false, yearOnly = false) {
  const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(year) || new Date().getUTCFullYear()));
  const m = Math.min(11, Math.max(0, Number(month) || 0));
  const maxD = daysInUtcMonth(y, m);
  const d = Math.min(maxD, Math.max(1, Number(day) || 1));
  const uid = wrap.dataset.uid || ('dw' + (++dateWheelUid));
  wrap.dataset.uid = uid;
  wrap.dataset.year = String(y);
  wrap.dataset.month = String(m);
  wrap.dataset.day = String(d);
  wrap.dataset.prefDay = String(d);
  wrap.dataset.dirty = hasValue ? '1' : '';
  const menu = wrap.querySelector('.ui-date-menu');
  let yearOpts = '';
  for (let yr = DATE_WHEEL_MIN_YEAR; yr <= DATE_WHEEL_MAX_YEAR; yr++) {
    const sel = yr === y;
    yearOpts += '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-y-' + yr +
      '" role="option" tabindex="-1" data-val="' + yr + '" aria-selected="' + sel + '">' + yr + '</button>';
  }
  const monthOpts = shortMonthNames.map((label, idx) => {
    const sel = idx === m;
    return '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-m-' + idx +
      '" role="option" tabindex="-1" data-val="' + idx + '" aria-selected="' + sel + '">' + label + '</button>';
  }).join('');
  const dayOpts = buildDayOptionsMarkup(maxD, d, uid);
  const iso = yearOnly ? String(y) : buildIsoDate(y, m, d);
  menu.innerHTML =
    '<div class="ui-date-head">' +
      '<span class="ui-date-preview">' + esc(formatDate(iso)) + '</span>' +
      '<label class="ui-date-jump-wrap"><span>' + esc(t('yearLabel')) + '</span>' +
      '<input type="number" class="ui-date-year-jump" value="' + y + '" min="' + DATE_WHEEL_MIN_YEAR + '" max="' + DATE_WHEEL_MAX_YEAR + '" inputmode="numeric" aria-label="' + esc(t('yearLabel')) + '"></label>' +
    '</div>' +
    '<div class="ui-date-typed-row">' +
      '<input type="text" class="ui-date-typed" value="' + esc(hasValue ? toDmyDisplay(iso) : '') + '" placeholder="Type DD/MM/YYYY or YYYY" inputmode="numeric" aria-label="Type date as DD/MM/YYYY or year only">' +
    '</div>' +
    '<div class="ui-date-col-labels" aria-hidden="true"><span>' + esc(t('yearLabel')) + '</span><span>' + esc(t('monthLabel')) + '</span><span>' + esc(t('dayLabel')) + '</span></div>' +
    '<div class="ui-date-wheels">' +
      '<div class="ui-date-highlight" aria-hidden="true"></div>' +
      '<div class="ui-date-col" data-wheel="year" role="listbox" tabindex="0" aria-label="' + esc(t('yearLabel')) + '" aria-activedescendant="' + uid + '-y-' + y + '">' + yearOpts + '</div>' +
      '<div class="ui-date-col" data-wheel="month" role="listbox" tabindex="0" aria-label="' + esc(t('monthLabel')) + '" aria-activedescendant="' + uid + '-m-' + m + '">' + monthOpts + '</div>' +
      '<div class="ui-date-col" data-wheel="day" role="listbox" tabindex="0" aria-label="' + esc(t('dayLabel')) + '" aria-activedescendant="' + uid + '-d-' + d + '">' + dayOpts + '</div>' +
    '</div>' +
    '<div class="ui-date-foot">' +
      '<button type="button" data-cal="today">' + esc(t('today')) + '</button>' +
      '<button type="button" data-cal="year-only" title="Save year only if exact day/month is unknown">Year only</button>' +
      '<button type="button" data-cal="clear">' + esc(t('clear')) + '</button>' +
      '<button type="button" class="ui-date-done" data-cal="done">' + esc(t('dateDone')) + '</button>' +
    '</div>';
  const yearCol = menu.querySelector('[data-wheel="year"]');
  const monthCol = menu.querySelector('[data-wheel="month"]');
  const dayCol = menu.querySelector('[data-wheel="day"]');
  wrap._wheelInit = true;
  scrollWheelTo(yearCol, y - DATE_WHEEL_MIN_YEAR, false);
  scrollWheelTo(monthCol, m, false);
  scrollWheelTo(dayCol, d - 1, false);
  attachWheelScroll(wrap, yearCol);
  attachWheelScroll(wrap, monthCol);
  attachWheelScroll(wrap, dayCol);
  requestAnimationFrame(() => requestAnimationFrame(() => { wrap._wheelInit = false; }));
}

export function handleDateWheelClick(calBtn, wheelOpt) {
  if (calBtn) {
    const wrap = calBtn.closest('.ui-date');
    const act = calBtn.dataset.cal;
    const trig = wrap.querySelector('.ui-date-trigger');
    if (act === 'today' || act === 'clear') {
      const iso = act === 'today' ? new Date().toISOString().slice(0, 10) : '';
      setUiDateInput(wrap, iso);
    } else if (act === 'year-only') {
      const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(wrap.dataset.year) || new Date().getUTCFullYear()));
      setUiDateInput(wrap, String(y));
    } else if (act === 'done') {
      const typed = wrap.querySelector('.ui-date-typed')?.value?.trim();
      const parsed = typed ? parseTypedDate(typed) : null;
      if (parsed?.yearOnly) setUiDateInput(wrap, parsed.iso);
      else syncDateWheelState(wrap, true);
    }
    closeSelects();
    trig?.focus({ preventScroll: true });
    return true;
  }
  if (wheelOpt) {
    const wrap = wheelOpt.closest('.ui-date');
    const col = wheelOpt.closest('.ui-date-col');
    const wheel = col?.dataset.wheel;
    const opts = [...(col?.querySelectorAll('.ui-date-opt') || [])];
    const idx = opts.indexOf(wheelOpt);
    if (idx < 0) return true;
    if (wheel === 'year' && wheelOpt.classList.contains('active')) {
      const yearJump = wrap.querySelector('.ui-date-year-jump');
      yearJump?.focus();
      yearJump?.select?.();
      return true;
    }
    const val = Number(wheelOpt.dataset.val);
    if (wheel === 'year') wrap.dataset.year = String(val);
    else if (wheel === 'month') wrap.dataset.month = String(val);
    else if (wheel === 'day') { wrap.dataset.prefDay = String(val); wrap.dataset.day = String(val); }
    scrollWheelTo(col, idx, true);
    syncDateWheelState(wrap, true);
    col?.focus({ preventScroll: true });
    return true;
  }
  return false;
}

export function handleDateWheelInput(target) {
  if (target.classList?.contains('ui-date-typed')) {
    const wrap = target.closest('.ui-date');
    const parsed = parseTypedDate(target.value);
    if (!parsed) return true;
    wrap.dataset.year = String(parsed.year);
    scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), parsed.year - DATE_WHEEL_MIN_YEAR, true);
    if (parsed.yearOnly) {
      const preview = wrap.querySelector('.ui-date-preview');
      if (preview) preview.textContent = parsed.iso + ' (year only)';
      const yearJump = wrap.querySelector('.ui-date-year-jump');
      if (yearJump) yearJump.value = String(parsed.year);
      setUiDateInput(wrap, parsed.iso);
    } else {
      wrap.dataset.month = String(parsed.month);
      wrap.dataset.day = String(parsed.day);
      wrap.dataset.prefDay = String(parsed.day);
      scrollWheelTo(wrap.querySelector('[data-wheel="month"]'), parsed.month, true);
      scrollWheelTo(wrap.querySelector('[data-wheel="day"]'), parsed.day - 1, true);
      syncDateWheelState(wrap, true);
    }
    return true;
  }
  if (target.classList?.contains('ui-date-year-jump')) {
    const raw = String(target.value || '').trim();
    const y = Number(raw);
    if (raw.length === 4 && Number.isInteger(y) && y >= DATE_WHEEL_MIN_YEAR && y <= DATE_WHEEL_MAX_YEAR) {
      const wrap = target.closest('.ui-date');
      wrap.dataset.year = String(y);
      scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), y - DATE_WHEEL_MIN_YEAR, true);
      syncDateWheelState(wrap, true);
    }
    return true;
  }
  return false;
}

export function handleDateWheelKeydown(event) {
  if (event.target.classList?.contains('ui-date-typed') && event.key === 'Enter') {
    event.preventDefault();
    const wrap = event.target.closest('.ui-date');
    const parsed = parseTypedDate(event.target.value);
    if (!parsed) {
      toast('Enter date as DD/MM/YYYY or a 4-digit year (1800–2100).');
      return true;
    }
    if (parsed.yearOnly) setUiDateInput(wrap, parsed.iso);
    else syncDateWheelState(wrap, true);
    const trig = wrap.querySelector('.ui-date-trigger');
    closeSelects();
    trig?.focus({ preventScroll: true });
    return true;
  }
  if (event.target.classList?.contains('ui-date-year-jump') && event.key === 'Enter') {
    event.preventDefault();
    const wrap = event.target.closest('.ui-date');
    const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(event.target.value) || Number(wrap.dataset.year)));
    event.target.value = String(y);
    wrap.dataset.year = String(y);
    scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), y - DATE_WHEEL_MIN_YEAR, true);
    syncDateWheelState(wrap, true);
    wrap.querySelector('[data-wheel="month"]')?.focus({ preventScroll: true });
    return true;
  }
  const col = event.target.closest?.('.ui-date-col');
  if (!col) return false;
  const wrap = col.closest('.ui-date');
  const wheel = col.dataset.wheel;
  const opts = [...col.querySelectorAll('.ui-date-opt')];
  if (!opts.length) return true;
  if (event.key === 'Enter') {
    event.preventDefault();
    syncDateWheelState(wrap, true);
    const trig = wrap.querySelector('.ui-date-trigger');
    closeSelects();
    trig?.focus({ preventScroll: true });
    return true;
  }
  if (wheel === 'year' && /^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    const yearJump = wrap.querySelector('.ui-date-year-jump');
    if (yearJump) {
      yearJump.value = event.key;
      yearJump.focus();
    }
    return true;
  }
  const currentVal = wheel === 'year' ? Number(wrap.dataset.year) : wheel === 'month' ? Number(wrap.dataset.month) : Number(wrap.dataset.day);
  let curIdx = opts.findIndex(o => Number(o.dataset.val) === currentVal);
  if (curIdx < 0) curIdx = 0;
  let nextIdx = null;
  const pageJump = wheel === 'year' ? 10 : wheel === 'month' ? 3 : 7;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIdx = Math.min(opts.length - 1, curIdx + 1);
  else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIdx = Math.max(0, curIdx - 1);
  else if (event.key === 'PageDown') nextIdx = Math.min(opts.length - 1, curIdx + pageJump);
  else if (event.key === 'PageUp') nextIdx = Math.max(0, curIdx - pageJump);
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = opts.length - 1;
  if (nextIdx === null) return false;
  event.preventDefault();
  const nextVal = Number(opts[nextIdx].dataset.val);
  if (wheel === 'year') wrap.dataset.year = String(nextVal);
  else if (wheel === 'month') wrap.dataset.month = String(nextVal);
  else if (wheel === 'day') { wrap.dataset.prefDay = String(nextVal); wrap.dataset.day = String(nextVal); }
  scrollWheelTo(col, nextIdx, true);
  syncDateWheelState(wrap, true);
  return true;
}
