import { getNativeSessionToken, mediaUrl } from '../core/api.js';
import { isNativeApp } from '../core/state.js';

export async function loadPhotoBitmap(photo) {
  if (!photo?.url) return null;
  try {
    const rawUrl = mediaUrl(photo.url);
    const sep = rawUrl.includes('?') ? '&' : '?';
    const bustedUrl = (photo.id && photo.tile === undefined)
      ? rawUrl + sep + 'v=' + encodeURIComponent(photo.id)
      : rawUrl;
    const headers = {};
    if (isNativeApp()) {
      const token = getNativeSessionToken();
      if (token) headers.Authorization = 'Bearer ' + token;
    }
    const res = await fetch(bustedUrl, { credentials: 'include', headers, cache: 'no-store' });
    if (!res.ok) return null;
    const blob = await res.blob();
    const bmp = await createImageBitmap(blob);
    if (photo.tile === undefined) return bmp;
    const tileW = Math.floor(bmp.width / 3);
    const tileH = Math.floor(bmp.height / 3);
    const col = photo.tile % 3;
    const row = Math.floor(photo.tile / 3);
    const c = document.createElement('canvas');
    c.width = tileW;
    c.height = tileH;
    c.getContext('2d').drawImage(bmp, col * tileW, row * tileH, tileW, tileH, 0, 0, tileW, tileH);
    bmp.close();
    return await createImageBitmap(c);
  } catch {
    return null;
  }
}

export function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawAalayamLogo(ctx, x, y, size, bg = '#326148', fg = '#ffffff') {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, size * 0.26);
  ctx.fillStyle = bg;
  ctx.fill();
  const s = size / 24;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = fg;
  ctx.fillStyle = fg;
  ctx.lineWidth = 1.75;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(2.8, 10.5);
  ctx.quadraticCurveTo(7.4, 7.2, 12, 3.8);
  ctx.quadraticCurveTo(16.6, 7.2, 21.2, 10.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12, 2.5, 0.85, 0, Math.PI * 2);
  ctx.fill();
  for (const [cx, cy] of [[9.3, 14.3], [14.7, 14.3], [12, 17.8]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 3.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGooglePlayBadge(ctx, x, y, width = 230, height = 66) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, width, height, 14);
  ctx.fillStyle = '#111814';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const ix = x + 18;
  const iy = y + height / 2;
  const r = 13;
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.lineTo(ix, iy + r);
  ctx.closePath();
  ctx.fillStyle = '#34A853';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + r * 1.45, iy - r * 0.32);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.closePath();
  ctx.fillStyle = '#4285F4';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix + r * 0.9, iy);
  ctx.lineTo(ix + r * 1.45, iy + r * 0.32);
  ctx.lineTo(ix, iy + r);
  ctx.closePath();
  ctx.fillStyle = '#EA4335';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix + r * 1.45, iy - r * 0.32);
  ctx.lineTo(ix + r * 1.85, iy);
  ctx.lineTo(ix + r * 1.45, iy + r * 0.32);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.closePath();
  ctx.fillStyle = '#FBBC05';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('AVAILABLE ON', x + 52, y + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText('Google Play', x + 52, y + 48);
  ctx.restore();
}

export function drawDiagonalLoopedWatermark(ctx, width, height, label = 'AALAYAM · FREE EDITION · aalayam.midhunmoorthiyedam.in', darkBg = false) {
  ctx.save();
  const diag = Math.hypot(width, height);
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-28 * Math.PI / 180);
  const fontSize = Math.max(16, Math.round(Math.min(width, height) * 0.022));
  ctx.font = '700 ' + fontSize + 'px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = darkBg ? 'rgba(255, 255, 255, 0.09)' : 'rgba(32, 46, 38, 0.075)';
  const stepX = Math.max(460, ctx.measureText(label).width + 110);
  const stepY = Math.max(145, fontSize * 6.5);
  let rowIdx = 0;
  for (let y = -diag; y <= diag; y += stepY) {
    const offset = (rowIdx % 2) * (stepX * 0.5);
    for (let x = -diag - stepX; x <= diag + stepX; x += stepX) {
      ctx.fillText(label, x + offset, y);
    }
    rowIdx++;
  }
  ctx.restore();
}
