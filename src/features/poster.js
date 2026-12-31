import { esc, icon } from '../core/icons.js';
import { dialog, isAdFree, isPremium, PLAY_STORE_URL, state } from '../core/state.js';
import { toast } from '../core/api.js';
import { initials } from '../core/format.js';
import { signInGate } from '../core/draft.js';
import { act, modal, uiSelect } from '../core/ui.js';
import { prepareOrderedForest } from '../views/tree.js';
import {
  drawAalayamLogo,
  drawDiagonalLoopedWatermark,
  drawRoundedRectPath,
  loadPhotoBitmap
} from './canvas-brand.js';

// Pure-JS ISO/IEC 18004 Byte-mode QR encoder (Versions 1-6, Error Correction Level M)
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let v = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = v;
    QR_GF_EXP[i + 255] = v;
    QR_GF_LOG[v] = i;
    v = v & 0x80 ? ((v << 1) ^ 0x11d) : (v << 1);
  }
})();

function qrBuildMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  // [version, size, totalDataBytes, ecBytesPerBlock, numBlocks, dataBytesPerBlock]
  const specs = [
    [1, 21, 16, 10, 1, 16],
    [2, 25, 28, 16, 1, 28],
    [3, 29, 44, 26, 1, 44],
    [4, 33, 64, 18, 2, 32],
    [5, 37, 86, 24, 2, 43],
    [6, 41, 108, 16, 4, 27]
  ];
  const spec = specs.find(s => bytes.length + 2 <= s[2]) || specs[specs.length - 1];
  const [ver, size, totalData, ecPerBlock, numBlocks, dataPerBlock] = spec;
  const maxBytes = totalData - 2;
  const payload = bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;

  // Build bit buffer: Mode 0100 (Byte), 8-bit length, payload, 0000 terminator, pad bytes
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  const capBits = totalData * 8;
  pushBits(0, Math.min(4, capBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const padBytes = [0xec, 0x11];
  for (let i = 0; bits.length < capBits; i++) pushBits(padBytes[i & 1], 8);

  const dataBytes = new Uint8Array(totalData);
  for (let i = 0; i < totalData; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i * 8 + b];
    dataBytes[i] = val;
  }

  // Reed-Solomon EC generator polynomial for ecPerBlock
  let gen = [1];
  for (let i = 0; i < ecPerBlock; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const factor = QR_GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      if (gen[j] !== 0) next[j + 1] ^= QR_GF_EXP[QR_GF_LOG[gen[j]] + QR_GF_LOG[factor]];
    }
    gen = next;
  }
  const rsEncode = block => {
    const res = new Uint8Array(block.length + ecPerBlock);
    res.set(block);
    for (let i = 0; i < block.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        const logCoef = QR_GF_LOG[coef];
        for (let j = 0; j < gen.length; j++) {
          if (gen[j] !== 0) res[i + j] ^= QR_GF_EXP[logCoef + QR_GF_LOG[gen[j]]];
        }
      }
    }
    return res.slice(block.length);
  };

  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < numBlocks; b++) {
    const slice = dataBytes.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice));
  }
  const finalBits = [];
  for (let i = 0; i < dataPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      const v = dataBlocks[b][i];
      for (let k = 7; k >= 0; k--) finalBits.push((v >> k) & 1);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      const v = ecBlocks[b][i];
      for (let k = 7; k >= 0; k--) finalBits.push((v >> k) & 1);
    }
  }
  while (finalBits.length < (totalData + ecPerBlock * numBlocks) * 8 + (ver >= 2 ? 7 : 0)) finalBits.push(0);

  // Module grid (-1 = unset) & fixed mask
  const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const fixed = Array.from({ length: size }, () => new Uint8Array(size));
  const setFixed = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = val ? 1 : 0;
      fixed[r][c] = 1;
    }
  };
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFixed(r, c, dark ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);
  if (ver >= 2) {
    const ac = size - 7;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) === 2 || (dr === 0 && dc === 0);
        setFixed(ac + dr, ac + dc, dark ? 1 : 0);
      }
    }
  }
  for (let i = 8; i < size - 8; i++) {
    setFixed(6, i, i % 2 === 0 ? 1 : 0);
    setFixed(i, 6, i % 2 === 0 ? 1 : 0);
  }
  setFixed(size - 8, 8, 1); // Dark module
  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (!fixed[8][i]) setFixed(8, i, 0);
    if (!fixed[i][8]) setFixed(i, 8, 0);
  }
  for (let i = 0; i < 8; i++) {
    if (!fixed[8][size - 1 - i]) setFixed(8, size - 1 - i, 0);
    if (i < 7 && !fixed[size - 1 - i][8]) setFixed(size - 1 - i, 8, 0);
  }

  // Zigzag upward/downward placement
  let bitIdx = 0;
  let dir = -1;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = dir === -1 ? (size - 1 - step) : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (!fixed[r][c]) {
          grid[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
        }
      }
    }
    dir = -dir;
  }

  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];
  const applyFormat = (g, maskId) => {
    const data = maskId & 7; // EC M = 00
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    const fmt = ((data << 10) | rem) ^ 0x5412;
    const coords1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const coords2 = [[size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8], [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      g[coords1[i][0]][coords1[i][1]] = bit;
      g[coords2[i][0]][coords2[i][1]] = bit;
    }
  };
  const penalty = g => {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let runR = 1, runC = 1;
      for (let c = 1; c < size; c++) {
        runR = g[r][c] === g[r][c - 1] ? runR + 1 : (score += runR >= 5 ? runR - 2 : 0, 1);
        runC = g[c][r] === g[c - 1][r] ? runC + 1 : (score += runC >= 5 ? runC - 2 : 0, 1);
      }
      if (runR >= 5) score += runR - 2;
      if (runC >= 5) score += runC - 2;
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const s = g[r][c] + g[r][c + 1] + g[r + 1][c] + g[r + 1][c + 1];
        if (s === 0 || s === 4) score += 3;
      }
    }
    return score;
  };

  let bestGrid = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const fn = maskFns[m];
    const g = grid.map((row, r) => row.map((v, c) => (!fixed[r][c] && fn(r, c)) ? (v ^ 1) : v));
    applyFormat(g, m);
    const sc = penalty(g);
    if (sc < bestScore) {
      bestScore = sc;
      bestGrid = g;
    }
  }
  return bestGrid;
}

function drawQrCode(ctx, text, x, y, size, fg = '#235c3c', bg = '#ffffff') {
  const matrix = qrBuildMatrix(text);
  const n = matrix.length;
  const pad = Math.max(3, Math.round(size * 0.08));
  const cell = (size - pad * 2) / n;
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, Math.max(4, size * 0.08));
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c] === 1) {
        ctx.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell * 100) / 100 + 0.04, Math.ceil(cell * 100) / 100 + 0.04);
      }
    }
  }
  ctx.restore();
}

function drawPosterPaperGrain(ctx, w, h, dark = false) {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d');
  const img = tctx.createImageData(128, 128);
  let seed = 0x51a9c3;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = (seed >>> 24) & 0xff;
    if (dark) {
      img.data[i] = 240; img.data[i + 1] = 247; img.data[i + 2] = 240;
      img.data[i + 3] = n > 140 ? 9 : 0;
    } else {
      img.data[i] = 122; img.data[i + 1] = 104; img.data[i + 2] = 72;
      img.data[i + 3] = n > 135 ? 10 : 0;
    }
  }
  tctx.putImageData(img, 0, 0);
  const pat = ctx.createPattern(tile, 'repeat');
  if (!pat) return;
  ctx.save();
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawPosterWatermarkEmblem(ctx, cx, cy, size, color, alpha = 0.03) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const s = size / 24;
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.1;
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
  for (const [rx, ry] of [[9.3, 14.3], [14.7, 14.3], [12, 17.8]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTrackedCenteredText(ctx, text, cx, y, tracking = 2.5) {
  const chars = Array.from(String(text || ''));
  if (!chars.length) return;
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let curX = cx - totalW / 2;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, y);
    curX += widths[i] + tracking;
  }
  ctx.restore();
}

// Sweeping architectural Aalayam roof arch & finial dot sheltering the starting generation
function drawAalayamTreeCanopy(ctx, leftX, rightX, baseY, peakH, pal) {
  const cx = (leftX + rightX) / 2;
  const span = Math.max(240, rightX - leftX);
  const apexY = baseY - peakH;
  const cpOffsetX = span * 0.25;
  const cpY = baseY - peakH * 0.34;
  ctx.save();
  // Soft warm atmospheric wash beneath the eaves
  const grad = ctx.createLinearGradient(cx, apexY, cx, baseY);
  grad.addColorStop(0, pal.dark ? 'rgba(251, 191, 36, 0.06)' : 'rgba(180, 138, 78, 0.045)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.beginPath();
  ctx.moveTo(leftX, baseY);
  ctx.quadraticCurveTo(cx - cpOffsetX, cpY, cx, apexY);
  ctx.quadraticCurveTo(cx + cpOffsetX, cpY, rightX, baseY);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Outer primary forest-green swept eaves (matches Aalayam logo curve)
  ctx.strokeStyle = pal.frameOuter;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(leftX - 8, baseY - 2.5);
  ctx.quadraticCurveTo(leftX - 2, baseY + 1, leftX, baseY);
  ctx.quadraticCurveTo(cx - cpOffsetX, cpY, cx, apexY);
  ctx.quadraticCurveTo(cx + cpOffsetX, cpY, rightX, baseY);
  ctx.quadraticCurveTo(rightX + 2, baseY + 1, rightX + 8, baseY - 2.5);
  ctx.stroke();

  // Inner hairline gold soffit trim parallel beneath the roof
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(leftX + 12, baseY + 4);
  ctx.quadraticCurveTo(cx - cpOffsetX, cpY + 4.5, cx, apexY + 5);
  ctx.quadraticCurveTo(cx + cpOffsetX, cpY + 4.5, rightX - 12, baseY + 4);
  ctx.stroke();

  // Signature Aalayam apex finial circle (kalasam dot) + tiny spire stem & inner bead
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(cx, apexY - 10.5, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(cx, apexY - 5.5);
  ctx.lineTo(cx, apexY - 1.5);
  ctx.stroke();
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(cx, apexY + 11.5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


let activePosterBlobUrl = '';
let activePosterBlob = null;
let activePosterMime = 'image/png';
let activePosterExt = 'png';
const posterConfig = { style: 'cream', width: 3600, format: 'png', includePhotos: true };

export async function renderPosterCanvas({ style = 'cream', targetWidth = 3600, format = 'png', includePhotos = true } = {}) {
  const unlocked = isAdFree();
  const safeStyle = unlocked ? style : 'cream';
  const safeWidth = unlocked ? targetWidth : 2400;
  const safeFormat = unlocked && format === 'png' ? 'png' : (unlocked && format === 'jpeg' ? 'jpeg' : unlocked ? 'png' : 'jpeg');
  const mime = safeFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = safeFormat === 'jpeg' ? 'jpg' : 'png';
  const data = prepareOrderedForest();
  const CW = 186, CH = 68, CG = 30, SG = 26, LH = 122, RG = 56;
  const seen = new Set();
  const nodeByMember = new Map();
  const allPlacedNodes = [];
  function buildNode(id, depth) {
    if (seen.has(id)) return null;
    seen.add(id);
    const m = data.members.get(id);
    const sp = data.pairs.get(id) || null;
    const node = { m, sp, depth, children: [], ownW: sp ? (CW * 2 + CG) : CW, w: 0, cx: 0, y: depth * LH };
    node.children = (data.branches.get(id) || []).map(c => buildNode(c.id, depth + 1)).filter(Boolean);
    const kidsW = node.children.length ? node.children.reduce((s, c) => s + c.w, 0) + (node.children.length - 1) * SG : 0;
    node.w = Math.max(node.ownW, kidsW);
    nodeByMember.set(m.id, node);
    if (sp) nodeByMember.set(sp.id, node);
    allPlacedNodes.push(node);
    return node;
  }
  const rootNodes = data.visibleRoots.map(r => buildNode(r.id, 0)).filter(Boolean);
  let maxDepth = 0;
  function place(node, leftX) {
    node.cx = leftX + node.w / 2;
    if (node.depth > maxDepth) maxDepth = node.depth;
    if (node.children.length) {
      const kidsW = node.children.reduce((s, c) => s + c.w, 0) + (node.children.length - 1) * SG;
      let curX = node.cx - kidsW / 2;
      for (const c of node.children) {
        place(c, curX);
        curX += c.w + SG;
      }
    }
  }
  let rx = 0;
  for (const r of rootNodes) { place(r, rx); rx += r.w + RG; }

  const cardRectForMember = memberId => {
    const n = nodeByMember.get(memberId);
    if (!n) return null;
    const cy = n.y + CH / 2;
    if (n.sp) {
      const left = n.m.id === memberId ? (n.cx - CG / 2 - CW) : (n.cx + CG / 2);
      return { node: n, left, right: left + CW, cx: left + CW / 2, top: n.y, bottom: n.y + CH, cy };
    }
    return { node: n, left: n.cx - CW / 2, right: n.cx + CW / 2, cx: n.cx, top: n.y, bottom: n.y + CH, cy };
  };

  const collectCrossPairs = () => {
    const list = [];
    const seenPairs = new Set();
    const tryAdd = (aId, bId) => {
      if (!aId || !bId || aId === bId) return;
      const nA = nodeByMember.get(aId);
      const nB = nodeByMember.get(bId);
      if (!nA || !nB || nA === nB) return;
      const pairKey = [aId, bId].sort().join(':');
      if (seenPairs.has(pairKey)) return;
      seenPairs.add(pairKey);
      list.push({ pairKey, aId, bId });
    };
    for (const m of data.members.values()) {
      if (m.spouseId) tryAdd(m.id, m.spouseId);
      if (m.parentId && m.otherParentId) tryAdd(m.parentId, m.otherParentId);
    }
    list.sort((p1, p2) => Math.min(nodeByMember.get(p1.aId).depth, nodeByMember.get(p1.bId).depth) -
      Math.min(nodeByMember.get(p2.aId).depth, nodeByMember.get(p2.bId).depth));
    return list;
  };

  const isCrossBlocked = (rA, rB, aId, bId) => {
    const left = rA.cx <= rB.cx ? rA : rB;
    const right = rA.cx <= rB.cx ? rB : rA;
    const sameRowY = (left.cy + right.cy) / 2;
    for (const n of allPlacedNodes) {
      const members = n.sp ? [n.m.id, n.sp.id] : [n.m.id];
      for (const oid of members) {
        if (oid === aId || oid === bId) continue;
        const or = cardRectForMember(oid);
        if (or && Math.abs(or.cy - sameRowY) < 42 && or.right > left.right + 4 && or.left < right.left - 4) {
          return true;
        }
      }
    }
    return false;
  };

  // Shift cross-married branch children horizontally so they sit centered directly below the marriage midpoint (matching live Tree view)
  const crossPairsRaw = collectCrossPairs();
  const mergedOriginNode = new Map();
  const gatherDescendants = (rootN, outSet, boxes) => {
    for (const c of rootN.children) {
      outSet.add(c);
      if (c.sp) {
        boxes.push(cardRectForMember(c.m.id), cardRectForMember(c.sp.id));
      } else {
        boxes.push(cardRectForMember(c.m.id));
      }
      gatherDescendants(c, outSet, boxes);
    }
  };
  const shiftDescendants = (rootN, dx) => {
    for (const c of rootN.children) {
      c.cx += dx;
      shiftDescendants(c, dx);
    }
  };
  for (const cp of crossPairsRaw) {
    const rA = cardRectForMember(cp.aId);
    const rB = cardRectForMember(cp.bId);
    if (!rA || !rB || isCrossBlocked(rA, rB, cp.aId, cp.bId)) continue;
    const nA = rA.node;
    const nB = rB.node;
    const hasA = nA.children.length > 0 && !nA.sp;
    const hasB = nB.children.length > 0 && !nB.sp;
    if (hasA === hasB) continue;
    const primaryNode = hasA ? nA : nB;
    const primaryId = hasA ? cp.aId : cp.bId;
    const otherId = hasA ? cp.bId : cp.aId;
    if (!primaryNode.children.some(c => c.m.parentId === otherId || c.m.otherParentId === otherId)) continue;

    const left = rA.cx <= rB.cx ? rA : rB;
    const right = rA.cx <= rB.cx ? rB : rA;
    const mx = (left.right + right.left) / 2;
    const my = (left.cy + right.cy) / 2;
    const pRect = cardRectForMember(primaryId);
    const dx = mx - pRect.cx;

    const descNodes = new Set();
    const descBoxes = [];
    gatherDescendants(primaryNode, descNodes, descBoxes);
    if (Math.abs(dx) >= 2 && descBoxes.length) {
      const descLeft = Math.min(...descBoxes.map(b => b.left));
      const descRight = Math.max(...descBoxes.map(b => b.right));
      const descTop = Math.min(...descBoxes.map(b => b.top));
      const descBottom = Math.max(...descBoxes.map(b => b.bottom));
      let minLeftLimit = -Infinity;
      let maxRightLimit = Infinity;
      let collides = false;
      for (const n of allPlacedNodes) {
        if (n === primaryNode || descNodes.has(n)) continue;
        const members = n.sp ? [n.m.id, n.sp.id] : [n.m.id];
        for (const oid of members) {
          const or = cardRectForMember(oid);
          if (!or || or.bottom <= descTop - 4 || or.top >= descBottom + 4) continue;
          if (or.left >= descRight - 2) {
            maxRightLimit = Math.min(maxRightLimit, (or.left - 22) - descRight);
          } else if (or.right <= descLeft + 2) {
            minLeftLimit = Math.max(minLeftLimit, (or.right + 22) - descLeft);
          } else {
            collides = true;
            break;
          }
        }
        if (collides) break;
      }
      if (!collides) {
        const safeDx = dx > 0 ? Math.min(dx, maxRightLimit) : Math.max(dx, minLeftLimit);
        if ((dx > 0 && safeDx > 2) || (dx < 0 && safeDx < -2)) {
          shiftDescendants(primaryNode, safeDx);
        }
      }
    }
    mergedOriginNode.set(primaryNode, { aId: cp.aId, bId: cp.bId, pairKey: cp.pairKey });
  }

  // Normalize horizontal bounds after any cross-marriage subtree shifts so nothing clips
  let minCardX = Infinity;
  let maxCardX = -Infinity;
  for (const n of allPlacedNodes) {
    const nLeft = n.sp ? (n.cx - CG / 2 - CW) : (n.cx - CW / 2);
    const nRight = n.sp ? (n.cx + CG / 2 + CW) : (n.cx + CW / 2);
    if (nLeft < minCardX) minCardX = nLeft;
    if (nRight > maxCardX) maxCardX = nRight;
  }
  if (Number.isFinite(minCardX) && minCardX !== 0) {
    for (const n of allPlacedNodes) n.cx -= minCardX;
    maxCardX -= minCardX;
  }
  const treeW = Math.max(520, Number.isFinite(maxCardX) ? maxCardX : 520);
  const treeH = Math.max(160, (maxDepth + 1) * LH - 32);

  const bitmaps = new Map();
  if (includePhotos) {
    const membersWithPhotos = [...data.members.values()].filter(m => m.photos?.[0]);
    await Promise.all(membersWithPhotos.map(async m => {
      const bmp = await loadPhotoBitmap(m.photos[0]);
      if (bmp) bitmaps.set(m.id, bmp);
    }));
  }

  try {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 400))]);
    }
    const palettes = {
      cream: { bg: '#f7f8f3', card: '#ffffff', rootCard: '#fffdf6', border: '#8da394', rootBorder: '#326148', frameOuter: '#326148', pillBg: '#eef2eb', pillBorder: '#d8cfb8', ink: '#202e26', muted: '#56645a', accent: '#b48a4e', line: '#6e8072', frame: '#d5ddd6', badgeBg: '#326148', badgeFg: '#ffffff', qrFg: '#235c3c', qrBg: '#ffffff', dark: false },
      emerald: { bg: '#13281d', card: '#1b3628', rootCard: '#214231', border: '#46735a', rootBorder: '#fbbf24', frameOuter: '#4c8868', pillBg: '#193526', pillBorder: '#5a4d2c', ink: '#f4f7f3', muted: '#b5cabd', accent: '#fbbf24', line: '#5d9375', frame: '#2c533e', badgeBg: '#34d399', badgeFg: '#062116', qrFg: '#13281d', qrBg: '#f7f8f3', dark: true },
      white: { bg: '#ffffff', card: '#ffffff', rootCard: '#f9fbf9', border: '#9fb0a4', rootBorder: '#235c3c', frameOuter: '#235c3c', pillBg: '#f4f6f4', pillBorder: '#ddd3be', ink: '#1b241e', muted: '#5c6a60', accent: '#8f6a32', line: '#7d8f82', frame: '#dde4df', badgeBg: '#235c3c', badgeFg: '#ffffff', qrFg: '#235c3c', qrBg: '#ffffff', dark: false }
    };
    const pal = palettes[safeStyle] || palettes.cream;

    const padX = 96;
    const headerH = 198;
    const footerH = 114;
    const stagePadY = 82;
    const naturalW = Math.max(1200, treeW + padX * 2);
    const scale = safeWidth / naturalW;
    const stageScale = Math.max(1, (naturalW - padX * 2) / treeW);
    const scaledTreeW = treeW * stageScale;
    const scaledTreeH = treeH * stageScale;
    const canvasW = Math.round(safeWidth);
    const canvasH = Math.max(Math.round(canvasW * 0.56), Math.round((headerH + stagePadY * 2 + scaledTreeH + footerH) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    const logicalW = canvasW / scale;
    const logicalH = canvasH / scale;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, logicalW, logicalH);
    // Subtle paper grain texture (~2.5% opacity)
    drawPosterPaperGrain(ctx, logicalW, logicalH, pal.dark);

    // Inset Double-Line Archival Frame (outer forest-green + inner hairline gold 6px inside)
    const outerInset = 24;
    const innerInset = outerInset + 6;
    ctx.strokeStyle = pal.frameOuter;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(outerInset, outerInset, logicalW - outerInset * 2, logicalH - outerInset * 2);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(innerInset, innerInset, logicalW - innerInset * 2, logicalH - innerInset * 2);

    // Minimalist geometric L-brackets & gold corner ticks inside the border corners
    const cornerOff = innerInset + 8;
    const bracketLen = 18;
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.fillStyle = pal.accent;
    ctx.lineWidth = 1.25;
    for (const [cx, cy, sx, sy] of [
      [cornerOff, cornerOff, 1, 1],
      [logicalW - cornerOff, cornerOff, -1, 1],
      [cornerOff, logicalH - cornerOff, 1, -1],
      [logicalW - cornerOff, logicalH - cornerOff, -1, -1]
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * bracketLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * bracketLen);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + sx * 4.5, cy + sy * 4.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Centered Editorial Archival Hero Header
    const centerX = logicalW / 2;
    ctx.fillStyle = pal.accent;
    ctx.font = '700 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
    drawTrackedCenteredText(ctx, 'FAMILY ARCHIVE RECORD', centerX, 68, 3.4);

    const titleText = state.tree.name || 'My Family Tree';
    let titleSize = 44;
    const maxTitleW = logicalW - 220;
    while (titleSize > 26) {
      ctx.font = '700 ' + titleSize + 'px "Playfair Display", Georgia, serif';
      if (ctx.measureText(titleText).width <= maxTitleW) break;
      titleSize -= 2;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ink;
    ctx.fillText(titleText, centerX, 118);

    // Stats pill bar with tiny gold diamonds (◆) flanked by subtle gold lines
    const shortDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const genCount = maxDepth + 1;
    const statParts = [
      genCount + (genCount === 1 ? ' Generation' : ' Generations'),
      state.tree.members.length + (state.tree.members.length === 1 ? ' Member' : ' Members'),
      'Archived ' + shortDate
    ];
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    const sepGap = 16;
    const diamondR = 3.2;
    const partWidths = statParts.map(p => ctx.measureText(p).width);
    const statsContentW = partWidths.reduce((a, b) => a + b, 0) + (statParts.length - 1) * (sepGap * 2 + diamondR * 2);
    const pillW = statsContentW + 34;
    const pillH = 28;
    const pillX = centerX - pillW / 2;
    const pillY = 136;

    const wingW = Math.min(86, Math.max(24, (logicalW - pillW) / 2 - 90));
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pillX - 14 - wingW, pillY + pillH / 2);
    ctx.lineTo(pillX - 14, pillY + pillH / 2);
    ctx.moveTo(pillX + pillW + 14, pillY + pillH / 2);
    ctx.lineTo(pillX + pillW + 14 + wingW, pillY + pillH / 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 14);
    ctx.fillStyle = pal.pillBg;
    ctx.fill();
    ctx.strokeStyle = pal.pillBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let sx = centerX - statsContentW / 2;
    const sy = pillY + pillH / 2 + 0.5;
    for (let i = 0; i < statParts.length; i++) {
      ctx.fillStyle = pal.muted;
      ctx.fillText(statParts[i], sx, sy);
      sx += partWidths[i];
      if (i < statParts.length - 1) {
        const dx = sx + sepGap + diamondR;
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.moveTo(dx, sy - diamondR);
        ctx.lineTo(dx + diamondR, sy);
        ctx.lineTo(dx, sy + diamondR);
        ctx.lineTo(dx - diamondR, sy);
        ctx.closePath();
        ctx.fill();
        sx += sepGap * 2 + diamondR * 2;
      }
    }
    ctx.restore();

    // Double hairline header divider (forest-green line + ultra-thin gold line 3px below + centered diamond motif)
    const divY = 186;
    const lineLeft = 72;
    const lineRight = logicalW - 72;
    const motifGap = 24;
    ctx.save();
    ctx.strokeStyle = pal.frameOuter;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lineLeft, divY);
    ctx.lineTo(centerX - motifGap, divY);
    ctx.moveTo(centerX + motifGap, divY);
    ctx.lineTo(lineRight, divY);
    ctx.stroke();

    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(lineLeft + 18, divY + 3.5);
    ctx.lineTo(centerX - motifGap, divY + 3.5);
    ctx.moveTo(centerX + motifGap, divY + 3.5);
    ctx.lineTo(lineRight - 18, divY + 3.5);
    ctx.stroke();

    // Centered diamond & leaf motif in divider break
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(centerX, divY - 3.5);
    ctx.lineTo(centerX + 5.5, divY + 1.5);
    ctx.lineTo(centerX, divY + 6.5);
    ctx.lineTo(centerX - 5.5, divY + 1.5);
    ctx.closePath();
    ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(centerX + dir * 12, divY + 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle centered house/family emblem behind the tree stage + sweeping Aalayam roof canopy over roots
    const stageTop = headerH + (logicalH - headerH - footerH - scaledTreeH) / 2;
    const stageLeft = (logicalW - scaledTreeW) / 2;
    const emblemSize = Math.min(260, Math.max(160, Math.min(logicalW * 0.25, (logicalH - headerH - footerH) * 0.50)));
    drawPosterWatermarkEmblem(ctx, centerX, stageTop + scaledTreeH / 2 + 10, emblemSize, pal.frameOuter, pal.dark ? 0.036 : 0.022);
    const canopyL = Math.max(70, stageLeft - 24);
    const canopyR = Math.min(logicalW - 70, stageLeft + scaledTreeW + 24);
    const canopyPeak = Math.min(48, Math.max(32, Math.round((canopyR - canopyL) * 0.042)));
    drawAalayamTreeCanopy(ctx, canopyL, canopyR, stageTop - 16, canopyPeak, pal);

    // Tree Stage
    ctx.save();
    ctx.translate(stageLeft, stageTop);
    ctx.scale(stageScale, stageScale);

    const initialsOf = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '?';
    const shortText = (str, maxW) => {
      let s = String(str || '');
      if (ctx.measureText(s).width <= maxW) return s;
      while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
      return s + '…';
    };
    const lifeText = m => m.birth ? (m.death ? '🕯 ' + m.birth.slice(0, 4) + '–' + m.death.slice(0, 4) : 'Born ' + m.birth.slice(0, 4)) : '';

    // Draw connectors first (inline spouse, cross-branch marriage lines/arches, and parent-child stems)
    const crossMarriageMid = new Map();
    for (const cp of crossPairsRaw) {
      const rA = cardRectForMember(cp.aId);
      const rB = cardRectForMember(cp.bId);
      if (!rA || !rB) continue;
      const blocked = isCrossBlocked(rA, rB, cp.aId, cp.bId);
      const left = rA.cx <= rB.cx ? rA : rB;
      const right = rA.cx <= rB.cx ? rB : rA;
      if (!blocked) {
        const x1 = left.right;
        const y1 = left.cy;
        const x2 = right.left;
        const y2 = right.cy;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        ctx.save();
        ctx.strokeStyle = pal.line;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        if (Math.abs(y1 - y2) <= 4) {
          ctx.lineTo(x2, y2);
        } else {
          ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
        }
        ctx.stroke();
        ctx.restore();
        crossMarriageMid.set(cp.pairKey, { x: mx, y: my, blocked: false });
      } else {
        const x1 = left.cx;
        const y1 = left.top;
        const x2 = right.cx;
        const y2 = right.top;
        const mx = (x1 + x2) / 2;
        const archY = Math.min(y1, y2) - 22;
        const dotY = 0.25 * ((y1 + y2) / 2) + 0.75 * archY;
        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(x1, archY, x2, archY, x2, y2);
        ctx.stroke();
        ctx.restore();
        crossMarriageMid.set(cp.pairKey, { x: mx, y: dotY, blocked: true });
      }
    }

    function drawBranchLines(node) {
      if (node.sp) {
        const yMid = node.y + CH / 2;
        ctx.save();
        ctx.strokeStyle = pal.line;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(node.cx - CG / 2, yMid);
        ctx.lineTo(node.cx + CG / 2, yMid);
        ctx.stroke();
        ctx.restore();
      }
      const merged = mergedOriginNode.get(node);
      const midPt = merged ? crossMarriageMid.get(merged.pairKey) : null;
      const x1 = (midPt && !midPt.blocked) ? midPt.x : node.cx;
      const yDock1 = (midPt && !midPt.blocked) ? midPt.y : (node.sp ? (node.y + CH / 2) : (node.y + CH));
      const yTurn1 = (midPt && !midPt.blocked) ? (node.y + CH + 14) : (node.sp ? (node.y + CH + 14) : (node.y + CH));
      for (const c of node.children) {
        const x2 = c.cx;
        const yDock2 = c.sp ? (c.y + CH / 2) : c.y;
        const yTurn2 = c.sp ? (c.y - 14) : c.y;
        const midY = (yTurn1 + yTurn2) / 2;
        ctx.save();
        ctx.strokeStyle = pal.line;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, yDock1);
        if (yTurn1 !== yDock1) ctx.lineTo(x1, yTurn1);
        ctx.bezierCurveTo(x1, midY, x2, midY, x2, yTurn2);
        if (yDock2 !== yTurn2) ctx.lineTo(x2, yDock2);
        ctx.stroke();
        ctx.restore();
        drawBranchLines(c);
      }
    }
    for (const r of rootNodes) drawBranchLines(r);

    // Draw clean minimal editorial member cards
    function drawCard(m, x, y, isRoot) {
      ctx.save();
      ctx.shadowColor = pal.dark ? 'rgba(0,0,0,0.22)' : 'rgba(32,46,38,0.045)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 1.5;
      drawRoundedRectPath(ctx, x, y, CW, CH, 10);
      ctx.fillStyle = isRoot ? pal.rootCard : pal.card;
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundedRectPath(ctx, x, y, CW, CH, 10);
      ctx.strokeStyle = isRoot ? pal.rootBorder : pal.border;
      ctx.globalAlpha = isRoot ? 0.82 : 0.65;
      ctx.lineWidth = isRoot ? 1.25 : 0.9;
      ctx.stroke();
      ctx.restore();

      const avCx = x + 26;
      const avCy = y + CH / 2;
      const avR = 17;
      const bmp = bitmaps.get(m.id);
      if (bmp) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
        ctx.clip();
        const minSide = Math.min(bmp.width, bmp.height);
        const sx = (bmp.width - minSide) / 2;
        const sy = (bmp.height - minSide) / 2;
        ctx.drawImage(bmp, sx, sy, minSide, minSide, avCx - avR, avCy - avR, avR * 2, avR * 2);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
        ctx.strokeStyle = isRoot ? pal.accent : pal.border;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
        ctx.fillStyle = pal.dark ? 'rgba(52,211,153,0.14)' : (isRoot ? '#f6efe3' : '#edf3ec');
        ctx.fill();
        ctx.strokeStyle = isRoot ? pal.accent : pal.border;
        ctx.globalAlpha = isRoot ? 0.65 : 0.45;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isRoot ? pal.accent : pal.ink;
        ctx.font = '600 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(initialsOf(m.name), avCx, avCy + 0.5);
        ctx.restore();
      }

      const life = lifeText(m);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pal.ink;
      ctx.font = '600 12.2px "Plus Jakarta Sans", system-ui, sans-serif';
      const maxTextW = CW - 60;
      if (life) {
        ctx.fillText(shortText(m.name, maxTextW), x + 51, y + 29);
        ctx.fillStyle = pal.muted;
        ctx.font = '500 10.2px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(life, x + 51, y + 45);
      } else {
        ctx.fillText(shortText(m.name, maxTextW), x + 51, y + CH / 2 + 4);
      }
    }

    function drawBranchCards(node) {
      if (node.sp) {
        drawCard(node.m, node.cx - CG / 2 - CW, node.y, node.depth === 0);
        drawCard(node.sp, node.cx + CG / 2, node.y, node.depth === 0);
        const yMid = node.y + CH / 2;
        ctx.beginPath();
        ctx.arc(node.cx, yMid, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.rootCard;
        ctx.fill();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(node.cx, yMid, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = pal.rootBorder;
        ctx.fill();
      } else {
        drawCard(node.m, node.cx - CW / 2, node.y, node.depth === 0);
      }
      for (const c of node.children) {
        if (!c.sp) {
          ctx.beginPath();
          ctx.arc(c.cx, c.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = pal.accent;
          ctx.fill();
        }
        drawBranchCards(c);
      }
    }
    for (const r of rootNodes) drawBranchCards(r);
    // Marriage rings on cross-branch spouse connectors
    for (const pt of crossMarriageMid.values()) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.blocked ? 3.5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = pal.rootCard;
      ctx.fill();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.rootBorder;
      ctx.fill();
    }
    ctx.restore();

    // Archival Seal (bottom-left) & Scannable QR Footer (bottom-right)
    const ftDivY = logicalH - 102;
    ctx.save();
    ctx.strokeStyle = pal.frameOuter;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(64, ftDivY);
    ctx.lineTo(logicalW - 64, ftDivY);
    ctx.stroke();
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(64, ftDivY + 3);
    ctx.lineTo(logicalW - 64, ftDivY + 3);
    ctx.stroke();
    ctx.restore();

    const sealX = 64;
    const sealY = logicalH - 86;
    drawAalayamLogo(ctx, sealX, sealY, 42, pal.badgeBg, pal.badgeFg);
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.ink;
    ctx.font = '700 15px "Playfair Display", Georgia, serif';
    ctx.fillText('Preserved with Aalayam', sealX + 54, sealY + 17);
    ctx.fillStyle = pal.muted;
    ctx.font = 'italic 500 12.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Digital Family Heritage Archive', sealX + 54, sealY + 35);

    const qrSize = 52;
    const qrX = logicalW - 64 - qrSize;
    const qrY = logicalH - 91;
    drawQrCode(ctx, PLAY_STORE_URL, qrX, qrY, qrSize, pal.qrFg, pal.qrBg);
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, qrX, qrY, qrSize, qrSize, Math.max(4, qrSize * 0.08));
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'right';
    ctx.fillStyle = pal.dark ? pal.ink : pal.rootBorder;
    ctx.font = '700 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Scan to explore & build yours', qrX - 14, qrY + 21);
    ctx.fillStyle = pal.muted;
    ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('aalayam.midhunmoorthiyedam.in', qrX - 14, qrY + 39);

    // Diagonal looped watermark ONLY for Free plan; NO watermark for Heritage Pack & Premium
    if (!unlocked) {
      drawDiagonalLoopedWatermark(ctx, logicalW, logicalH, 'AALAYAM · FREE EDITION · aalayam.midhunmoorthiyedam.in', pal.dark);
    }

    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, safeFormat === 'jpeg' ? 0.92 : undefined));
    if (!blob) throw new Error('Could not generate ' + safeFormat.toUpperCase() + ' image.');
    return { blob, mime, ext, formatLabel: safeFormat.toUpperCase() };
  } finally {
    for (const bmp of bitmaps.values()) { try { bmp.close(); } catch {} }
  }
}

export async function refreshPosterPreview() {
  const wrap = dialog.querySelector('#poster-preview-wrap');
  const dlBtn = dialog.querySelector('[data-action="poster-download"]');
  const prBtn = dialog.querySelector('[data-action="poster-print"]');
  const shBtn = dialog.querySelector('[data-action="poster-share"]');
  if (!wrap) return;
  const unlocked = isAdFree();
  const effectiveFmt = unlocked ? (posterConfig.format || 'png') : 'jpeg';
  const fmtUpper = effectiveFmt.toUpperCase();
  if (dlBtn) dlBtn.querySelector('span').textContent = 'Download ' + fmtUpper;
  if (prBtn) prBtn.querySelector('span').textContent = 'Print ' + fmtUpper;
  if (shBtn) shBtn.querySelector('span').textContent = 'Share ' + fmtUpper;
  wrap.innerHTML = '<div class="poster-loading">Rendering ' + fmtUpper + ' poster…</div>';
  if (dlBtn) dlBtn.disabled = true;
  if (prBtn) prBtn.disabled = true;
  if (shBtn) shBtn.disabled = true;
  try {
    const result = await renderPosterCanvas({
      style: unlocked ? posterConfig.style : 'cream',
      targetWidth: unlocked ? posterConfig.width : 2400,
      format: effectiveFmt,
      includePhotos: posterConfig.includePhotos
    });
    if (activePosterBlobUrl) URL.revokeObjectURL(activePosterBlobUrl);
    activePosterBlob = result.blob;
    activePosterMime = result.mime;
    activePosterExt = result.ext;
    activePosterBlobUrl = URL.createObjectURL(result.blob);
    const kb = Math.round(result.blob.size / 1024);
    const sizeText = kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
    wrap.innerHTML = '<img class="poster-preview-img" src="' + activePosterBlobUrl + '" alt="Family tree ' + result.formatLabel + ' poster preview">' +
      '<small class="poster-preview-meta">Ready · ' + result.formatLabel + ' (' + sizeText + ') · ' +
      (unlocked ? 'No watermark (Heritage / Premium)' : 'Includes Free plan diagonal watermark') + '</small>';
    if (dlBtn) dlBtn.disabled = false;
    if (prBtn) prBtn.disabled = false;
    if (shBtn) shBtn.disabled = false;
  } catch (error) {
    wrap.innerHTML = '<p class="form-message">' + esc(error?.message || 'Could not generate poster. Please try again.') + '</p>';
  }
}

export function printTreePoster() {
  if (state.sharedMode) {
    modal('PNG/JPEG Poster Studio', '<p class="modal-intro">Downloads and poster exports are disabled on read-only share links. Ask the tree owner or start your own tree to export posters.</p>' +
      '<div class="form-actions">' + act('register', 'Start your own tree', 'plus', 'primary') + act('close', 'Close', '', 'outline') + '</div>');
    return;
  }
  if (!state.user) {
    const preview = '<div class="poster-gate-preview"><div class="print-brand"><span class="brand-mark">' + icon('brand', 20) + '</span><div><strong>Aalayam</strong><small>Family Heritage Archive</small></div></div>' +
      '<h3>' + esc(state.tree?.name || 'My Family Tree') + '</h3>' +
      '<p>' + (state.tree?.members?.length || 0) + ' members · High-resolution PNG/JPEG keepsake poster</p>' +
      '<div class="poster-gate-nodes"><span></span><span></span><span></span></div></div>';
    modal('PNG/JPEG Tree Poster', signInGate(preview,
      'Sign in to export PNG/JPEG poster',
      'Create a crisp PNG/JPEG keepsake poster of your family tree after signing in free (JPEG on Free; PNG/JPEG + styles & resolutions on Heritage/Premium).',
      { btnLabel: 'Sign in to continue' }));
    return;
  }
  if (!state.tree?.members?.length) { toast('Add members to your tree first.'); return; }
  const unlocked = isAdFree();
  if (!unlocked) {
    posterConfig.style = 'cream';
    posterConfig.width = 2400;
    posterConfig.format = 'jpeg';
  } else if (!['png', 'jpeg'].includes(posterConfig.format)) {
    posterConfig.format = 'png';
  }
  const lockMsg = 'Only available in Heritage Pack (₹99 once) & Premium (₹99/month).';
  const styleOpts = [
    { value: 'cream', label: 'Classic Cream (Archival)' },
    { value: 'emerald', label: 'Royal Emerald & Gold', disabled: !unlocked, badge: 'Heritage & Premium', lockMsg },
    { value: 'white', label: 'Minimalist White (Home Print)', disabled: !unlocked, badge: 'Heritage & Premium', lockMsg }
  ];
  const sizeOpts = [
    { value: '2400', label: 'HD (2400px · Standard)' },
    { value: '3600', label: 'Poster A3 (3600px · Recommended)', disabled: !unlocked, badge: 'Heritage & Premium', lockMsg },
    { value: '4800', label: 'Ultra Crisp (4800px · Large print)', disabled: !unlocked, badge: 'Heritage & Premium', lockMsg }
  ];
  const formatOpts = unlocked
    ? [
        { value: 'png', label: 'PNG (.png · Lossless)' },
        { value: 'jpeg', label: 'JPEG / JPG (.jpg · Smaller size)' }
      ]
    : [
        { value: 'jpeg', label: 'JPEG / JPG (.jpg)' },
        { value: 'png', label: 'PNG (.png · Lossless)', disabled: true, badge: 'Heritage & Premium', lockMsg }
      ];
  const wmBanner = unlocked
    ? '<p class="modal-intro">Export your family tree in <strong>PNG or JPEG</strong> with custom styles &amp; resolutions — <strong>no watermark</strong> on your ' +
      (isPremium() ? 'Premium' : 'Heritage Pack') + ' plan.</p>'
    : '<p class="modal-intro">Free plan exports <strong>JPEG (2400px, Classic Cream)</strong> with a diagonal watermark. Custom styles, 3600px/4800px resolutions, lossless PNG &amp; watermark-free exports are available in ' +
      '<button type="button" class="button text-button" data-action="plans">Heritage Pack (₹99 once) &amp; Premium (₹99/month)</button>.</p>';
  const canWebShare = Boolean(navigator.canShare);
  const fmtUpper = (unlocked ? posterConfig.format : 'jpeg').toUpperCase();
  modal('PNG/JPEG Poster Studio', wmBanner +
    '<div class="poster-options-grid">' +
      '<label>Poster style' + uiSelect('', styleOpts, unlocked ? posterConfig.style : 'cream', { id: 'poster-style-sel', searchable: false }) + '</label>' +
      '<label>Resolution' + uiSelect('', sizeOpts, String(unlocked ? posterConfig.width : 2400), { id: 'poster-size-sel', searchable: false }) + '</label>' +
      '<label>File format' + uiSelect('', formatOpts, unlocked ? posterConfig.format : 'jpeg', { id: 'poster-format-sel', searchable: false }) + '</label>' +
    '</div>' +
    '<label class="rel-check-row"><input type="checkbox" id="poster-photos-chk"' + (posterConfig.includePhotos ? ' checked' : '') + '>' +
    '<span>Include member profile photos on poster</span></label>' +
    '<div id="poster-preview-wrap" class="poster-preview-wrap"></div>' +
    '<div class="form-actions">' +
      act('poster-download', 'Download ' + fmtUpper, 'print', 'primary') +
      act('poster-print', 'Print ' + fmtUpper, 'print', 'outline') +
      (canWebShare ? act('poster-share', 'Share ' + fmtUpper, 'share', 'outline') : '') +
    '</div>', { className: 'pricing-modal' });
  dialog.querySelector('#poster-style-sel')?.addEventListener('change', e => {
    if (!isAdFree()) return;
    posterConfig.style = e.target.value || 'cream';
    refreshPosterPreview();
  });
  dialog.querySelector('#poster-size-sel')?.addEventListener('change', e => {
    if (!isAdFree()) return;
    posterConfig.width = Number(e.target.value || 3600);
    refreshPosterPreview();
  });
  dialog.querySelector('#poster-format-sel')?.addEventListener('change', e => {
    if (!isAdFree()) return;
    posterConfig.format = e.target.value === 'jpeg' ? 'jpeg' : 'png';
    refreshPosterPreview();
  });
  dialog.querySelector('#poster-photos-chk')?.addEventListener('change', e => {
    posterConfig.includePhotos = Boolean(e.target.checked);
    refreshPosterPreview();
  });
  refreshPosterPreview();
}
export async function downloadPoster() {
  if (!activePosterBlob || !activePosterBlobUrl) {
    toast('Poster is still rendering. Please wait a moment.');
    return;
  }
  const slug = (state.tree?.name || 'family-tree').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'family-tree';
  const fileName = slug + '-aalayam-poster.' + (activePosterExt || 'png');
  const a = document.createElement('a');
  a.href = activePosterBlobUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Poster ' + (activePosterExt === 'jpg' ? 'JPEG' : 'PNG') + ' downloaded!');
}

export async function printPosterSheet() {
  if (!activePosterBlobUrl) {
    toast('Poster is still rendering. Please wait a moment.');
    return;
  }
  let sheet = document.querySelector('#print-png-sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'print-png-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = '<img alt="Family tree poster">';
    document.body.appendChild(sheet);
  }
  const img = sheet.querySelector('img');
  img.src = activePosterBlobUrl;
  try { await img.decode?.(); } catch {}
  const cleanup = () => {
    document.body.classList.remove('printing-png-poster');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  document.body.classList.add('printing-png-poster');
  setTimeout(() => {
    try { window.print(); }
    catch {
      cleanup();
      toast('Unable to open print dialog on this device. Use Download instead.');
    }
    setTimeout(cleanup, 15000);
  }, 80);
}

export async function sharePoster() {
  if (!activePosterBlob) { toast('Poster is still rendering.'); return; }
  const slug = (state.tree?.name || 'family-tree').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'family-tree';
  const ext = activePosterExt || 'png';
  const mime = activePosterMime || 'image/png';
  const file = new File([activePosterBlob], slug + '-aalayam-poster.' + ext, { type: mime });
  const text = (state.tree?.name || 'Our Family Tree') + ' — Created with Aalayam\nDownload on Google Play: ' + PLAY_STORE_URL;
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: state.tree?.name || 'Aalayam Poster', text });
    return;
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
}
