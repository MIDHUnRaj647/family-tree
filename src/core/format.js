export function normalizeEpochMs(ts) {
  const n = Number(ts || 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n < 1e11 ? n * 1000 : n;
}

export function formatDateIST(ts) {
  const ms = normalizeEpochMs(ts);
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(ms));
}

export function formatIsoIST(ts) {
  const ms = normalizeEpochMs(ts);
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(ms));
}

export function formatDate(date) {
  if (!date) return '';
  if (/^\d{4}$/.test(String(date).trim())) return String(date).trim();
  const parsed = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(parsed.getTime())) return String(date);
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(parsed);
}

export function formatRenewalDate(ts) {
  return formatDateIST(ts);
}

export function formatShortExpiry(ts) {
  if (!ts) return 'No expiry';
  return 'Expires ' + new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(Number(ts)));
}

export function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map(word => word[0] || '').join('');
}

export function inferAudioMime(file) {
  const raw = String(file?.type || '').split(';')[0].trim().toLowerCase();
  if (raw === 'video/webm') return 'audio/webm';
  if (raw === 'audio/mp3' || raw === 'audio/x-mpeg') return 'audio/mpeg';
  if (raw === 'audio/x-m4a' || raw === 'audio/m4a' || raw === 'audio/mp4a-latm') return 'audio/mp4';
  if (raw === 'audio/x-wav' || raw === 'audio/wave') return 'audio/wav';
  const supported = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav', 'audio/aac', 'audio/3gpp', 'audio/amr', 'audio/flac'];
  if (supported.includes(raw)) return raw;
  const ext = String(file?.name || '').split('.').pop()?.toLowerCase() || '';
  const byExt = {
    webm: 'audio/webm', m4a: 'audio/mp4', mp4: 'audio/mp4', mp3: 'audio/mpeg',
    wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', aac: 'audio/aac',
    '3gp': 'audio/3gpp', '3gpp': 'audio/3gpp', amr: 'audio/amr', flac: 'audio/flac'
  };
  return byExt[ext] || 'audio/mp4';
}
