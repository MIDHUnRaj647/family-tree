import { esc, icon } from '../core/icons.js';
import { PLAY_STORE_URL, isAdFree, isPremium, state } from '../core/state.js';
import { toast } from '../core/api.js';
import { formatDate, initials } from '../core/format.js';
import { memberMap } from '../core/relations.js';
import { act, avatar, modal } from '../core/ui.js';
import {
  drawAalayamLogo,
  drawDiagonalLoopedWatermark,
  drawGooglePlayBadge,
  drawRoundedRectPath,
  loadPhotoBitmap
} from './canvas-brand.js';

let lastMilestonePngBlob = null;
let lastMilestoneBlobUrl = '';

export function milestonesModal(openPlans) {
  if (state.sharedMode) {
    modal('Birthdays & milestones', '<p class="modal-intro">Milestone card exports and downloads are disabled on read-only share links.</p>' +
      '<div class="form-actions">' + act('register', 'Start your own tree', 'plus', 'primary') + act('close', 'Close', '', 'outline') + '</div>');
    return;
  }
  if (state.user && !isPremium()) {
    openPlans();
    toast('Birthdays & Milestones is a Premium feature.');
    return;
  }
  const now = new Date();
  const todayMid = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const items = [];
  for (const m of state.tree?.members || []) {
    for (const [kind, iso] of [['Birthday', m.birth], ['Anniversary', m.anniversary], ['Remembrance', m.death]]) {
      if (!iso || !/^\d{4}-\d\d-\d\d$/.test(iso)) continue;
      const [y, mo, d] = iso.split('-').map(Number);
      let next = Date.UTC(now.getUTCFullYear(), mo - 1, d);
      if (next < todayMid) next = Date.UTC(now.getUTCFullYear() + 1, mo - 1, d);
      const days = Math.round((next - todayMid) / 86_400_000);
      if (days <= 90) {
        const yrs = new Date(next).getUTCFullYear() - y;
        items.push({ id: m.id, member: m, name: m.name, kind, days, yrs, date: iso });
      }
    }
  }
  items.sort((a, b) => a.days - b.days);
  modal('Birthdays & milestones', (items.length
    ? '<p class="modal-intro">Upcoming birthdays, wedding anniversaries, and remembrances over the next 90 days.</p><div class="modal-list">' +
      items.map(it => '<div class="milestone-item-row">' +
        '<button type="button" class="person-row milestone-row" data-action="member" data-id="' + esc(it.id) + '">' +
        avatar(it.member, 'small') +
        '<span><strong>' + esc(it.name) + '</strong><small>' + esc(it.kind) + ' · ' + it.yrs + (it.yrs === 1 ? ' yr' : ' yrs') + '</small></span>' +
        '<span class="milestone-badge">' + (it.days === 0 ? 'Today' : 'In ' + it.days + 'd') + '</span></button>' +
        '<button type="button" class="button outline milestone-share-btn" data-action="milestone-card" data-id="' + esc(it.id + '|' + it.kind + '|' + it.yrs + '|' + it.date) + '">' + icon('share', 14) + '<span>Card</span></button>' +
        '</div>').join('') + '</div>'
    : '<p class="modal-intro">No birthdays, anniversaries, or remembrances in the next 90 days. Add dates to member profiles to see them here.</p>') +
    (state.tree?.members?.length ? '<div class="form-actions">' + act('milestone-card', 'Share family tree WhatsApp card', 'share', 'outline', '__tree__|Family Tree|0|') + '</div>' : ''));
}

export async function milestoneCardModal(spec) {
  if (state.sharedMode) {
    toast('Card downloads are disabled in read-only share links.');
    return;
  }
  const [memberId, kind = 'Birthday', yrsRaw = '0', date = ''] = String(spec || '').split('|');
  const member = memberId === '__tree__' ? null : memberMap().get(memberId);
  const titleName = member ? member.name : (state.tree?.name || 'Our Family');
  const yrs = Number(yrsRaw || 0);
  const subtitle = member
    ? (kind === 'Birthday' ? (yrs > 0 ? 'Turning ' + yrs + '!' : 'Birthday Celebration') :
       kind === 'Anniversary' ? (yrs > 0 ? yrs + ' Years Together' : 'Wedding Anniversary') :
       (yrs > 0 ? yrs + ' Years in Loving Memory' : 'In Loving Memory'))
    : (state.tree?.members?.length || 0) + ' Family Members Preserved';

  modal('WhatsApp Milestone Card', '<div class="wa-card-preview"><div class="poster-loading">Preparing milestone card…</div></div>');

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const isMem = kind === 'Remembrance';
  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, isMem ? '#211c17' : '#142b1d');
  grad.addColorStop(1, isMem ? '#3d3124' : '#2d5c42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  const glow = ctx.createRadialGradient(540, 410, 40, 540, 410, 440);
  glow.addColorStop(0, isMem ? 'rgba(231, 201, 143, 0.14)' : 'rgba(52, 211, 153, 0.15)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = 'rgba(212, 175, 114, 0.5)';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, 42, 42, 996, 996, 36);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, 60, 60, 960, 960, 28);
  ctx.stroke();

  drawAalayamLogo(ctx, 96, 94, 62, isMem ? '#b48a4e' : '#34d399', isMem ? '#ffffff' : '#062116');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('Aalayam', 174, 123);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('THE FAMILY TREE', 174, 147);

  const tagLabel = (kind || 'FAMILY MILESTONE').toUpperCase();
  ctx.font = '700 18px system-ui, sans-serif';
  const tagW = Math.max(160, ctx.measureText(tagLabel).width + 44);
  drawRoundedRectPath(ctx, 984 - tagW, 101, tagW, 44, 22);
  ctx.fillStyle = 'rgba(231, 201, 143, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(231, 201, 143, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3d89f';
  ctx.fillText(tagLabel, 984 - tagW / 2, 129);

  let yAfterHero = 485;
  if (member) {
    const bmp = member.photos?.[0] ? await loadPhotoBitmap(member.photos[0]) : null;
    const cx = 540, cy = 345, r = 118;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(231, 201, 143, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#e7c98f';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (bmp) {
      const side = Math.min(bmp.width, bmp.height);
      ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
      bmp.close();
    } else {
      ctx.fillStyle = isMem ? '#4a3b2a' : '#254f38';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = '#f3d89f';
      ctx.font = '700 84px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials(member.name) || 'A', cx, cy + 4);
    }
    ctx.restore();
    yAfterHero = 550;
  } else {
    const featured = (state.tree?.members || []).slice(0, 4);
    const bitmaps = await Promise.all(featured.map(m => m.photos?.[0] ? loadPhotoBitmap(m.photos[0]) : Promise.resolve(null)));
    const r = 58;
    const gap = 104;
    const startX = 540 - ((featured.length - 1) * gap) / 2;
    featured.forEach((m, i) => {
      const cx = startX + i * gap, cy = 335;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = '#1f3d28';
      ctx.fill();
      ctx.strokeStyle = '#e7c98f';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const bmp = bitmaps[i];
      if (bmp) {
        const side = Math.min(bmp.width, bmp.height);
        ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
        bmp.close();
      } else {
        ctx.fillStyle = '#2c5b41';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = '#f3d89f';
        ctx.font = '700 38px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initials(m.name) || 'A', cx, cy + 2);
      }
      ctx.restore();
    });
    yAfterHero = 495;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f7f8f3';
  ctx.font = '700 66px Georgia, serif';
  const words = titleName.split(/\s+/);
  let line = '', y = yAfterHero;
  const lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > 840 && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  for (const ln of lines.slice(0, 2)) {
    ctx.fillText(ln, 540, y);
    y += 76;
  }
  ctx.fillStyle = '#e2efe6';
  ctx.font = '600 36px system-ui, sans-serif';
  ctx.fillText(subtitle, 540, y + 18);
  if (date) {
    ctx.fillStyle = '#f3d89f';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText(formatDate(date), 540, y + 74);
  } else if (state.tree?.name && member) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.fillText(state.tree.name, 540, y + 74);
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 890);
  ctx.lineTo(984, 890);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7f8f3';
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText(state.tree?.name || 'Aalayam Family Archive', 96, 940);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 20px system-ui, sans-serif';
  ctx.fillText('aalayam.midhunmoorthiyedam.in', 96, 974);

  drawGooglePlayBadge(ctx, 754, 914, 230, 68);

  if (!isAdFree()) {
    drawDiagonalLoopedWatermark(ctx, 1080, 1080, 'AALAYAM · FREE EDITION · aalayam.midhunmoorthiyedam.in', true);
  }

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    modal('WhatsApp Milestone Card', '<p class="form-message">Could not render milestone card. Please try again.</p>');
    return;
  }
  if (lastMilestoneBlobUrl) URL.revokeObjectURL(lastMilestoneBlobUrl);
  lastMilestonePngBlob = blob;
  lastMilestoneBlobUrl = URL.createObjectURL(blob);
  const fileSlug = (titleName + '-' + kind).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  modal('WhatsApp Milestone Card', '<div class="wa-card-preview"><img src="' + lastMilestoneBlobUrl + '" alt="Milestone card preview"></div>' +
    '<p class="modal-intro">Download or share this WhatsApp card — includes Aalayam branding and Google Play download link.</p>' +
    '<div class="form-actions">' +
      '<a class="button outline" href="' + lastMilestoneBlobUrl + '" download="' + esc(fileSlug) + '.png">Download PNG</a>' +
      act('share-wa-card', 'Share to WhatsApp', 'share', 'primary', titleName + ' — ' + subtitle) +
    '</div>');
}

export async function shareWaCard(headlineInput) {
  const headline = headlineInput || 'Aalayam Family Milestone';
  const text = headline + '\n\nBuilt with Aalayam - The family tree\nDownload on Google Play: ' + PLAY_STORE_URL + '\nWeb: https://aalayam.midhunmoorthiyedam.in';
  if (lastMilestonePngBlob && navigator.canShare) {
    try {
      const file = new File([lastMilestonePngBlob], 'aalayam-milestone.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Aalayam - The family tree', text });
        return;
      }
    } catch {}
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
}
