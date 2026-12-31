import { esc, icon } from '../core/icons.js';
import { MAX_PHOTO_BYTES } from '../core/state.js';

export async function openPhotoCropper(file, opts = {}) {
  const cropTitle = opts.title || 'Adjust profile photo';
  const cropIntro = opts.intro || 'Drag the photo and use the slider to center the face inside the circle.';
  const cropShape = opts.shape === 'square' ? 'square' : 'circle';
  if (file.size > MAX_PHOTO_BYTES) throw new Error(file.name + ' exceeds the 2 MB photo limit.');
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error('Could not open ' + file.name + '. Choose a JPG, PNG, or WebP photo.'); }

  return new Promise(resolve => {
    const cropDlg = document.createElement('dialog');
    cropDlg.className = 'crop-dialog';
    cropDlg.setAttribute('aria-label', cropTitle);
    cropDlg.innerHTML =
      '<header class="modal-head"><h2>' + esc(cropTitle) + '</h2>' +
        '<button type="button" class="icon-button" data-crop-cancel aria-label="Cancel crop">' + icon('close', 18) + '</button></header>' +
      '<div class="modal-body">' +
        '<p class="modal-intro">' + esc(cropIntro) + '</p>' +
        '<div class="crop-stage-wrap"><canvas class="crop-stage" width="280" height="280"></canvas></div>' +
        '<label class="crop-zoom-row"><span>Zoom</span><input type="range" class="crop-zoom-slider" min="1" max="3" step="0.02" value="1"></label>' +
        '<div class="form-actions">' +
          '<button type="button" class="button outline" data-crop-reset>Center</button>' +
          '<button type="button" class="button outline" data-crop-cancel>Cancel</button>' +
          '<button type="button" class="button primary" data-crop-apply>' + icon('check', 16) + '<span>Use photo</span></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cropDlg);

    const canvas = cropDlg.querySelector('.crop-stage');
    const ctx = canvas.getContext('2d');
    const slider = cropDlg.querySelector('.crop-zoom-slider');
    const baseScale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height);
    let zoom = 1;
    let panX = 0;
    let panY = 0;

    const clampPan = () => {
      const sc = baseScale * zoom;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const maxX = Math.max(0, (drawW - canvas.width) / 2);
      const maxY = Math.max(0, (drawH - canvas.height) / 2);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
    };

    const redraw = () => {
      clampPan();
      const sc = baseScale * zoom;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const dx = (canvas.width - drawW) / 2 + panX;
      const dy = (canvas.height - drawH) / 2 + panY;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#111814';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, dx, dy, drawW, drawH);

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, canvas.height);
      if (cropShape === 'square') {
        ctx.rect(canvas.width - 14, 14, -(canvas.width - 28), canvas.height - 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
      } else {
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 10, 0, Math.PI * 2, true);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture?.(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, px: panX, py: panY };
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      panX = drag.px + (e.clientX - drag.x);
      panY = drag.py + (e.clientY - drag.y);
      redraw();
    });
    const endDrag = () => { drag = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    slider.addEventListener('input', () => {
      zoom = Number(slider.value) || 1;
      redraw();
    });
    cropDlg.querySelector('[data-crop-reset]')?.addEventListener('click', () => {
      zoom = 1; panX = 0; panY = 0; slider.value = '1'; redraw();
    });

    let settled = false;
    const finish = result => {
      if (settled) return;
      settled = true;
      try { bitmap.close(); } catch {}
      if (cropDlg.open) cropDlg.close();
      cropDlg.remove();
      resolve(result);
    };

    cropDlg.querySelectorAll('[data-crop-cancel]').forEach(btn => btn.addEventListener('click', () => finish(null)));
    cropDlg.addEventListener('cancel', e => { e.preventDefault(); finish(null); });
    cropDlg.querySelector('[data-crop-apply]')?.addEventListener('click', async () => {
      const out = document.createElement('canvas');
      out.width = 800;
      out.height = 800;
      const octx = out.getContext('2d', { alpha: false });
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, out.width, out.height);
      const factor = out.width / canvas.width;
      const sc = baseScale * zoom * factor;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const dx = (out.width - drawW) / 2 + panX * factor;
      const dy = (out.height - drawH) / 2 + panY * factor;
      octx.drawImage(bitmap, dx, dy, drawW, drawH);
      let blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.88));
      if (blob && blob.size > MAX_PHOTO_BYTES) blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.72));
      if (!blob) { finish(null); return; }
      const croppedFile = new File([blob], (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
      finish(croppedFile);
    });

    cropDlg.showModal();
    redraw();
  });
}

export async function jpeg(file) {
  if (file.size > MAX_PHOTO_BYTES) throw new Error(file.name + ' exceeds the 2 MB photo limit.');
  if (file.type === 'image/jpeg' && file.size <= 900_000 && /cropped/i.test(file.name || '')) return file;
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error('Could not open ' + file.name + '. Choose a JPEG, PNG or WebP photo.'); }
  try {
    const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let image = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .87));
    if (image && image.size > MAX_PHOTO_BYTES) {
      image = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .7));
    }
    if (!image) throw new Error('Could not prepare the photo.');
    if (image.size > MAX_PHOTO_BYTES) throw new Error('Photo must be 2 MB or smaller.');
    return image;
  } finally { bitmap.close(); }
}
