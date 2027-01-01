import { esc, icon } from '../core/icons.js';
import { getLang, t } from '../core/i18n.js';
import {
  activeMeId,
  app,
  canEditTree,
  demo,
  dialog,
  DRAFT_MEMBER_LIMIT,
  isDraft,
  isPremium,
  isTreeOwner,
  reducedMotion,
  runtime,
  state,
  tierRingClass
} from '../core/state.js';
import { renderWebAd, syncAds } from '../core/ads.js';
import { loadDraft, saveDraft } from '../core/draft.js';
import { computeRelationsFrom, memberMap } from '../core/relations.js';
import { computeSuggestions } from '../core/suggestions.js';
import { act, avatar, empty, nav, personRow, statCard, tool } from '../core/ui.js';
import { landingView } from './landing.js';

let treeModesMod = null;
let treeModesLoading = null;

function ensureTreeModesLoaded() {
  if (treeModesMod) return Promise.resolve(treeModesMod);
  if (!treeModesLoading) {
    treeModesLoading = import('./tree-modes.js').then(mod => {
      treeModesMod = mod;
      return mod;
    }).finally(() => {
      treeModesLoading = null;
    });
  }
  return treeModesLoading;
}

export function enterDraftMode() {
  state.previewDemo = false;
  state.sharedMode = false;
  state.draftMode = true;
  state.tree = loadDraft();
  saveDraft(state.tree);
  state.view = 'tree';
  state.open.clear();
  for (const m of state.tree.members) {
    if (m.parentId) state.open.add(m.parentId);
    if (m.otherParentId) state.open.add(m.otherParentId);
  }
  if (dialog.open) dialog.close();
  layout();
}

export function levels() {
  const members = memberMap();
  const children = new Map([...members.keys()].map(id => [id, []]));
  const waiting = new Map();
  const depths = new Map();
  const queue = [];
  for (const member of members.values()) {
    const parents = [member.parentId, member.otherParentId].filter(id => members.has(id));
    waiting.set(member.id, parents.length);
    depths.set(member.id, 0);
    if (!parents.length) queue.push(member.id);
    for (const parent of parents) children.get(parent).push(member.id);
  }
  for (let index = 0; index < queue.length; index++) {
    const id = queue[index];
    for (const child of children.get(id)) {
      depths.set(child, Math.max(depths.get(child), depths.get(id) + 1));
      const remaining = waiting.get(child) - 1;
      waiting.set(child, remaining);
      if (!remaining) queue.push(child);
    }
  }
  return depths;
}

export function forest() {
  const members = memberMap();
  const branches = new Map([...members.keys()].map(id => [id, []]));
  const roots = [];
  const coParents = new Map();
  const primaryParent = new Map();
  for (const member of members.values()) {
    const p1 = member.parentId ? members.get(member.parentId) : null;
    const p2 = member.otherParentId ? members.get(member.otherParentId) : null;
    let parent = p1 || p2;
    if (p1 && p2) {
      const p1HasAnc = Boolean(p1.parentId || p1.otherParentId);
      const p2HasAnc = Boolean(p2.parentId || p2.otherParentId);
      if (!p1HasAnc && p2HasAnc) parent = p2;
    }
    if (parent) {
      branches.get(parent.id).push(member);
      primaryParent.set(member.id, parent.id);
    } else {
      roots.push(member);
    }
    if (p1 && p2) {
      const other = parent?.id === p1.id ? p2.id : p1.id;
      if (!coParents.has(parent.id)) coParents.set(parent.id, new Set());
      coParents.get(parent.id).add(other);
      if (!coParents.has(other)) coParents.set(other, new Set());
      coParents.get(other).add(parent.id);
    }
  }
  return { roots, branches, coParents, members, primaryParent };
}

export function node(member, depth, relMap = null) {
  const date = member.birth?.slice(0, 4);
  const meId = activeMeId();
  let meRel = '';
  if (meId) {
    if (meId === member.id) meRel = t('youBadge');
    else if (relMap) meRel = relMap.get(member.id)?.label || '';
  }
  const isMemorial = Boolean(member.death);
  const voiceDot = member.voices?.length ? '<span class="person-voice-dot" title="Includes Elder Voice story">' + icon('mic', 11) + '</span>' : '';
  const sub = isMemorial
    ? '🕯 ' + (date ? date + ' – ' + member.death.slice(0, 4) : t('inMemory'))
    : (date ? t('born') + ' ' + date : t('viewProfile'));
  return '<button type="button" class="person-card ' + (depth === 0 ? 'root-card ' : '') + (isMemorial ? 'memorial-card ' : '') + (meId === member.id ? 'is-me-card' : '') + '" data-action="member" data-id="' + esc(member.id) + '">' +
    avatar(member) + '<span class="person-text"><strong>' + esc(member.name) + '</strong>' +
    (meRel && !/^(\d+-step|Not directly|Same person)/.test(meRel) ? '<span class="me-rel-badge" title="' + esc(meRel) + '">' + esc(meRel) + '</span>' : '') +
    '<small>' + voiceDot + '<span>' + esc(sub) + '</span></small></span>' +
    icon('chevron', 13) + '</button>';
}

export function branch(member, data, depth) {
  const children = data.branches.get(member.id);
  const open = state.open.has(member.id);
  const animation = state.animated.has(member.id) ? ' entering' : '';
  let people = node(member, depth, data.relMap);
  const partner = data.pairs?.get(member.id);
  if (partner) people += '<span class="partner-line" aria-hidden="true"></span>' + node(partner, depth, data.relMap);
  const toggleText = open ? t('collapseBranch') : children.length + ' ' + (children.length === 1 ? t('childOne') : t('childMany'));
  return '<li class="branch' + animation + '"><div class="branch-top"><div class="people-row">' + people + '</div>' +
    (children.length ? '<div class="branch-stem"></div><button type="button" class="branch-toggle" data-action="toggle" data-id="' + esc(member.id) +
    '" aria-label="' + esc(toggleText + ' · ' + member.name) + '" aria-expanded="' + open + '" aria-controls="children-' + esc(member.id) + '">' + icon(open ? 'up' : 'down', 15) +
    toggleText + '</button>' : '') + '</div>' +
    (children.length ? '<ul class="children" id="children-' + esc(member.id) + '"' + (open ? '' : ' hidden') + '>' +
    (open ? children.map(child => branch(child, data, depth + 1)).join('') : '') + '</ul>' : '') + '</li>';
}

function applyDiagramZoom(diagram, z = state.zoom || 1) {
  if (!diagram) return { w: 1, h: 1, scale: 1 };
  const scale = Math.min(2.0, Math.max(0.2, Number(z) || 1));
  const w = Math.max(1, diagram.offsetWidth);
  const h = Math.max(1, diagram.offsetHeight);
  const stage = diagram.closest('.tree-stage');
  if (stage) {
    stage.style.width = (w * scale).toFixed(1) + 'px';
    stage.style.height = (h * scale).toFixed(1) + 'px';
  }
  diagram.style.transform = scale === 1 ? '' : 'scale(' + scale + ')';
  return { w, h, scale };
}

export function drawConnectors() {
  const diagram = document.querySelector('.diagram');
  const svg = diagram?.querySelector('.tree-connectors');
  if (!diagram || !svg) return;
  const z = state.zoom || 1;
  diagram.style.paddingLeft = '';
  diagram.style.paddingRight = '';
  diagram.querySelectorAll('.branch-toggle, ul.children').forEach(el => {
    el.style.position = '';
    el.style.left = '';
  });
  let baseW = 1;
  let baseH = 1;
  let dRect = diagram.getBoundingClientRect();
  let sx = z;
  let sy = z;
  const syncScale = () => {
    baseW = Math.max(1, diagram.offsetWidth);
    baseH = Math.max(1, diagram.offsetHeight);
    dRect = diagram.getBoundingClientRect();
    sx = dRect.width ? (dRect.width / baseW) : z;
    sy = dRect.height ? (dRect.height / baseH) : z;
  };
  syncScale();
  const measurePt = (rect, baseRect) => ({
    x: (rect.left - baseRect.left) / sx + rect.width / (2 * sx),
    left: (rect.left - baseRect.left) / sx,
    right: (rect.right - baseRect.left) / sx,
    top: (rect.top - baseRect.top) / sy,
    bottom: (rect.bottom - baseRect.top) / sy,
    cy: (rect.top - baseRect.top) / sy + rect.height / (2 * sy)
  });
  let pt = rect => measurePt(rect, dRect);
  const data = forest();
  const buildCardMap = () => {
    const rects = new Map();
    const els = new Map();
    diagram.querySelectorAll('.person-card[data-id]').forEach(el => {
      const id = el.dataset.id;
      if (!id) return;
      els.set(id, el);
      rects.set(id, pt(el.getBoundingClientRect()));
    });
    return { rects, els };
  };
  let { rects: cardRects, els: cardEls } = buildCardMap();
  const crossMarriages = [];
  const seenSpouses = new Set();
  for (const m of data.members.values()) {
    if (!m.spouseId) continue;
    const pairKey = [m.id, m.spouseId].sort().join(':');
    if (seenSpouses.has(pairKey)) continue;
    seenSpouses.add(pairKey);
    const elA = cardEls.get(m.id);
    const elB = cardEls.get(m.spouseId);
    if (!elA || !elB) continue;
    if (elA.closest('.people-row') === elB.closest('.people-row')) continue;
    const rA = cardRects.get(m.id);
    const rB = cardRects.get(m.spouseId);
    const left = rA.x <= rB.x ? rA : rB;
    const right = rA.x <= rB.x ? rB : rA;
    const leftId = rA.x <= rB.x ? m.id : m.spouseId;
    const rightId = rA.x <= rB.x ? m.spouseId : m.id;
    const sameRowY = (left.cy + right.cy) / 2;
    let blocked = false;
    for (const [oid, or] of cardRects) {
      if (oid === m.id || oid === m.spouseId) continue;
      if (Math.abs(or.cy - sameRowY) < 42 && or.right > left.right + 4 && or.left < right.left - 4) {
        blocked = true;
        break;
      }
    }
    crossMarriages.push({ pairKey, aId: m.id, bId: m.spouseId, leftId, rightId, blocked });
  }
  const centeredToggles = new Map();
  let extraLeft = 0;
  let extraRight = 0;
  const diagWidth = baseW;
  for (const cm of crossMarriages) {
    if (cm.blocked) continue;
    const elA = cardEls.get(cm.aId);
    const elB = cardEls.get(cm.bId);
    const togA = elA?.closest('.branch-top')?.querySelector(':scope > .branch-toggle');
    const togB = elB?.closest('.branch-top')?.querySelector(':scope > .branch-toggle');
    const hasA = Boolean(togA && togA.offsetHeight > 0);
    const hasB = Boolean(togB && togB.offsetHeight > 0);
    if (hasA === hasB) continue;
    const primaryId = hasA ? cm.aId : cm.bId;
    const otherId = hasA ? cm.bId : cm.aId;
    const toggle = hasA ? togA : togB;
    const kids = data.branches.get(primaryId) || [];
    if (!kids.length || !kids.some(k => k.parentId === otherId || k.otherParentId === otherId)) continue;
    const leftR = cardRects.get(cm.leftId);
    const rightR = cardRects.get(cm.rightId);
    const mx = (leftR.right + rightR.left) / 2;
    const tRect = pt(toggle.getBoundingClientRect());
    const dx = mx - tRect.x;
    if (Math.abs(dx) < 2) {
      centeredToggles.set(toggle, { pairKey: cm.pairKey, exactMid: true });
      continue;
    }
    const primaryBranch = toggle.closest('li.branch');
    const ul = primaryBranch?.querySelector(':scope > ul.children');
    let safeDx = dx;
    let collides = false;
    if (ul && !ul.hidden && ul.offsetHeight > 0) {
      const ulRect = pt(ul.getBoundingClientRect());
      let minLeftLimit = -Infinity;
      let maxRightLimit = Infinity;
      for (const [oid, or] of cardRects) {
        const oEl = cardEls.get(oid);
        if (primaryBranch.contains(oEl)) continue;
        if (or.bottom <= ulRect.top - 4 || or.top >= ulRect.bottom + 4) continue;
        if (or.left >= ulRect.right - 2) {
          maxRightLimit = Math.min(maxRightLimit, (or.left - 14) - ulRect.right);
        } else if (or.right <= ulRect.left + 2) {
          minLeftLimit = Math.max(minLeftLimit, (or.right + 14) - ulRect.left);
        } else {
          collides = true;
          break;
        }
      }
      if (!collides) {
        if (dx > 0) safeDx = Math.min(dx, maxRightLimit);
        else if (dx < 0) safeDx = Math.max(dx, minLeftLimit);
        if ((dx > 0 && safeDx <= 2) || (dx < 0 && safeDx >= -2)) collides = true;
      }
      if (!collides) {
        extraLeft = Math.max(extraLeft, Math.max(0, 24 - (ulRect.left + safeDx)));
        extraRight = Math.max(extraRight, Math.max(0, (ulRect.right + safeDx) - (diagWidth - 24)));
      }
    }
    if (!collides) {
      toggle.style.position = 'relative';
      toggle.style.left = safeDx.toFixed(1) + 'px';
      if (ul && !ul.hidden) ul.style.left = safeDx.toFixed(1) + 'px';
      centeredToggles.set(toggle, { pairKey: cm.pairKey, exactMid: Math.abs(safeDx - dx) < 3 });
      extraLeft = Math.max(extraLeft, Math.max(0, 24 - (tRect.left + safeDx)));
      extraRight = Math.max(extraRight, Math.max(0, (tRect.right + safeDx) - (diagWidth - 24)));
    }
  }
  if (extraLeft > 0 || extraRight > 0) {
    const cs = getComputedStyle(diagram);
    if (extraLeft > 0) diagram.style.paddingLeft = (parseFloat(cs.paddingLeft || 0) + extraLeft).toFixed(1) + 'px';
    if (extraRight > 0) diagram.style.paddingRight = (parseFloat(cs.paddingRight || 0) + extraRight).toFixed(1) + 'px';
  }
  if (centeredToggles.size || extraLeft > 0 || extraRight > 0) {
    if (extraLeft > 0 || extraRight > 0) applyDiagramZoom(diagram, z);
    syncScale();
    ({ rects: cardRects, els: cardEls } = buildCardMap());
  }
  let markup = '';
  const marriageMidpoints = new Map();
  for (const cm of crossMarriages) {
    const left = cardRects.get(cm.leftId);
    const right = cardRects.get(cm.rightId);
    if (!left || !right) continue;
    if (!cm.blocked) {
      const x1 = left.right;
      const y1 = left.cy;
      const x2 = right.left;
      const y2 = right.cy;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      if (Math.abs(y1 - y2) <= 4) {
        markup += '<path class="cross-spouse-line" d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
      } else {
        markup += '<path class="cross-spouse-line" d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' +
          mx.toFixed(1) + ' ' + y1.toFixed(1) + ', ' + mx.toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
      }
      markup += '<circle class="marriage-dot" cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="3.5"/>';
      marriageMidpoints.set(cm.pairKey, { x: mx, y: my, adjacent: true });
    } else {
      const x1 = left.x;
      const y1 = left.top;
      const x2 = right.x;
      const y2 = right.top;
      const mx = (x1 + x2) / 2;
      const archY = Math.min(y1, y2) - 22;
      markup += '<path class="cross-spouse-arc" d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' +
        x1.toFixed(1) + ' ' + archY.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + archY.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
      markup += '<circle class="marriage-dot" cx="' + mx.toFixed(1) + '" cy="' + (0.25 * ((y1 + y2) / 2) + 0.75 * archY).toFixed(1) + '" r="3"/>';
    }
  }
  diagram.querySelectorAll('.branch-top').forEach(topEl => {
    const toggle = topEl.querySelector(':scope > .branch-toggle');
    if (!toggle || toggle.offsetHeight === 0) return;
    const dst = pt(toggle.getBoundingClientRect());
    const centeredInfo = centeredToggles.get(toggle);
    const centeredMid = centeredInfo ? marriageMidpoints.get(centeredInfo.pairKey) : null;
    if (centeredMid) {
      if (centeredInfo.exactMid || Math.abs(centeredMid.x - dst.x) <= 4) {
        markup += '<path d="M ' + centeredMid.x.toFixed(1) + ' ' + centeredMid.y.toFixed(1) + ' L ' + dst.x.toFixed(1) + ' ' + dst.top.toFixed(1) + '"/>';
      } else {
        const my = centeredMid.y + (dst.top - centeredMid.y) * 0.52;
        markup += '<path d="M ' + centeredMid.x.toFixed(1) + ' ' + centeredMid.y.toFixed(1) + ' C ' +
          centeredMid.x.toFixed(1) + ' ' + my.toFixed(1) + ', ' + dst.x.toFixed(1) + ' ' + my.toFixed(1) + ', ' + dst.x.toFixed(1) + ' ' + dst.top.toFixed(1) + '"/>';
      }
      return;
    }
    const partner = topEl.querySelector('.partner-line');
    const card = topEl.querySelector('.person-card');
    const src = partner ? pt(partner.getBoundingClientRect()) : card ? pt(card.getBoundingClientRect()) : null;
    if (!src) return;
    const y0 = partner ? src.cy : src.bottom;
    markup += '<path d="M ' + src.x.toFixed(1) + ' ' + y0.toFixed(1) + ' L ' + dst.x.toFixed(1) + ' ' + dst.top.toFixed(1) + '"/>';
  });
  diagram.querySelectorAll('ul.children').forEach(ul => {
    const parentTop = ul.parentElement?.querySelector(':scope > .branch-top');
    if (!parentTop) return;
    const toggle = parentTop.querySelector(':scope > .branch-toggle');
    const pPartner = parentTop.querySelector('.partner-line');
    const pCard = parentTop.querySelector('.person-card');
    let x1, y1;
    if (toggle && toggle.offsetHeight > 0) {
      const t = pt(toggle.getBoundingClientRect());
      x1 = t.x; y1 = t.bottom;
    } else if (pPartner) {
      const p = pt(pPartner.getBoundingClientRect());
      x1 = p.x; y1 = p.cy;
    } else if (pCard) {
      const c = pt(pCard.getBoundingClientRect());
      x1 = c.x; y1 = c.bottom;
    } else return;
    ul.querySelectorAll(':scope > li.branch').forEach(child => {
      const childTop = child.querySelector(':scope > .branch-top');
      if (!childTop) return;
      const cPartner = childTop.querySelector('.partner-line');
      const cCard = childTop.querySelector('.person-card');
      let x2, y2, dot = false;
      if (cPartner) {
        const p = pt(cPartner.getBoundingClientRect());
        x2 = p.x; y2 = p.cy;
      } else if (cCard) {
        const c = pt(cCard.getBoundingClientRect());
        x2 = c.x; y2 = c.top; dot = true;
      } else return;
      const midY = y1 + (y2 - y1) * 0.52;
      markup += '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' +
        x1.toFixed(1) + ' ' + midY.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + midY.toFixed(1) + ', ' +
        x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
      if (dot) markup += '<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="3"/>';
    });
  });
  const drawnCoParents = new Set();
  for (const child of data.members.values()) {
    if (!child.parentId || !child.otherParentId) continue;
    const primaryId = data.primaryParent.get(child.id);
    if (!primaryId) continue;
    const otherId = primaryId === child.parentId ? child.otherParentId : child.parentId;
    const key = primaryId + ':' + otherId;
    if (drawnCoParents.has(key)) continue;
    drawnCoParents.add(key);
    const primaryEl = cardEls.get(primaryId);
    const otherEl = cardEls.get(otherId);
    if (!primaryEl || !otherEl) continue;
    if (primaryEl.closest('.people-row') === otherEl.closest('.people-row')) continue;
    const toggle = primaryEl.closest('.branch-top')?.querySelector(':scope > .branch-toggle');
    if (!toggle || toggle.offsetHeight === 0) continue;
    if (centeredToggles.has(toggle)) continue;
    const tRect = pt(toggle.getBoundingClientRect());
    const otherRect = cardRects.get(otherId);
    const pairKey = [primaryId, otherId].sort().join(':');
    const adjMarriage = marriageMidpoints.get(pairKey);
    const x1 = adjMarriage ? adjMarriage.x : otherRect.x;
    const y1 = adjMarriage ? adjMarriage.y : otherRect.bottom;
    const fromRight = x1 >= tRect.x;
    const x2 = fromRight ? tRect.right : tRect.left;
    const y2 = tRect.cy;
    const midY = y1 + (y2 - y1) * 0.55;
    markup += '<path class="co-parent-link" d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' +
      x1.toFixed(1) + ' ' + midY.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
  }
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('viewBox', '0 0 ' + baseW + ' ' + baseH);
  svg.innerHTML = markup;
}

export function treeModeTabsMarkup() {
  const modes = [
    { id: 'tree', label: 'Tree', symbol: 'tree' },
    { id: 'pedigree', label: 'Pedigree', symbol: 'layers' },
    { id: 'fan', label: 'Fan Chart', symbol: 'spark' },
    { id: 'map', label: 'Family Map', symbol: 'map' },
    { id: 'timeline', label: t('timelineTab'), symbol: 'clock' }
  ];
  return '<div class="tree-view-tabs" role="tablist" aria-label="Tree visualization mode">' +
    modes.map(m => '<button type="button" role="tab" aria-selected="' + (state.treeMode === m.id) + '" class="tree-view-tab' +
      (state.treeMode === m.id ? ' active' : '') + '" data-action="tree-mode" data-id="' + m.id + '">' +
      icon(m.symbol, 15) + '<span>' + m.label + '</span></button>').join('') +
    '</div>';
}

export function pickFocusMember(members) {
  const map = memberMap();
  if (state.focusMemberId && map.has(state.focusMemberId)) return map.get(state.focusMemberId);
  const meId = activeMeId();
  if (meId && map.has(meId)) return map.get(meId);
  return [...members].reverse().find(m => m.parentId || m.otherParentId) || members[0] || null;
}

export function prepareOrderedForest() {
  const data = forest();
  data.pairs = new Map();
  const paired = new Set();
  for (const member of data.members.values()) {
    if (paired.has(member.id) || data.pairs.has(member.id)) continue;
    const spouse = member.spouseId && data.members.get(member.spouseId);
    if (spouse && !spouse.parentId && !spouse.otherParentId && !paired.has(spouse.id) &&
      !data.branches.get(spouse.id).length && !data.pairs.has(spouse.id)) {
      data.pairs.set(member.id, spouse);
      paired.add(spouse.id);
    }
  }
  for (const root of data.roots) {
    if (paired.has(root.id) || data.pairs.has(root.id)) continue;
    const possible = [...(data.coParents.get(root.id) || [])];
    const partner = possible.length === 1 && data.members.get(possible[0]);
    if (partner && !partner.parentId && !partner.otherParentId && !paired.has(partner.id) &&
      !data.branches.get(partner.id).length && !data.pairs.has(partner.id)) {
      data.pairs.set(root.id, partner);
      paired.add(partner.id);
    }
  }
  const visibleRoots = data.roots.filter(member => !paired.has(member.id));
  const rootOf = new Map();
  if (visibleRoots.length > 0) {
    const visibleIds = new Set(visibleRoots.map(r => r.id));
    for (const r of visibleRoots) {
      const stack = [r.id];
      const partner = data.pairs.get(r.id);
      if (partner) rootOf.set(partner.id, r.id);
      while (stack.length) {
        const cur = stack.pop();
        if (rootOf.has(cur)) continue;
        rootOf.set(cur, r.id);
        const curPartner = data.pairs.get(cur);
        if (curPartner) rootOf.set(curPartner.id, r.id);
        for (const ch of (data.branches.get(cur) || [])) stack.push(ch.id);
      }
    }
    if (visibleRoots.length > 1) {
      const adj = new Map(visibleRoots.map(r => [r.id, new Set()]));
      for (const m of data.members.values()) {
        const rA = rootOf.get(m.id);
        if (!rA || !visibleIds.has(rA)) continue;
        const mates = [...(data.coParents.get(m.id) || []), ...(m.spouseId ? [m.spouseId] : [])];
        for (const mateId of mates) {
          const rB = rootOf.get(mateId);
          if (rB && rB !== rA && visibleIds.has(rB)) {
            adj.get(rA).add(rB);
            adj.get(rB).add(rA);
          }
        }
      }
      const ordered = [];
      const seen = new Set();
      for (const startRoot of visibleRoots) {
        if (seen.has(startRoot.id)) continue;
        const comp = [];
        const cq = [startRoot.id];
        seen.add(startRoot.id);
        while (cq.length) {
          const c = cq.shift();
          comp.push(c);
          for (const nb of (adj.get(c) || [])) {
            if (!seen.has(nb)) { seen.add(nb); cq.push(nb); }
          }
        }
        const endpoint = comp.find(id => adj.get(id).size === 1) || comp[0];
        const visitedComp = new Set([endpoint]);
        const bfs = [endpoint];
        while (bfs.length) {
          const cur = bfs.shift();
          ordered.push(data.members.get(cur));
          for (const nb of (adj.get(cur) || [])) {
            if (!visitedComp.has(nb)) { visitedComp.add(nb); bfs.push(nb); }
          }
        }
      }
      visibleRoots.splice(0, visibleRoots.length, ...ordered);
    }
    const rootIndex = new Map(visibleRoots.map((r, idx) => [r.id, idx]));
    const branchPull = (memberId, pRoot, pPos) => {
      const m = data.members.get(memberId);
      if (!m) return 0;
      const mates = [...(m.spouseId ? [m.spouseId] : []), ...(data.coParents.get(memberId) || [])];
      let directScore = 0;
      for (const mateId of mates) {
        const mRoot = rootOf.get(mateId);
        if (mRoot && mRoot !== pRoot && rootIndex.has(mRoot)) {
          const diff = rootIndex.get(mRoot) - pPos;
          directScore += Math.sign(diff) * 1000 + diff;
        }
      }
      if (directScore !== 0) return directScore;
      let descScore = 0;
      const q = [...(data.branches.get(memberId) || [])];
      const visited = new Set([memberId]);
      while (q.length) {
        const cur = q.shift();
        if (visited.has(cur.id)) continue;
        visited.add(cur.id);
        const curMates = [...(cur.spouseId ? [cur.spouseId] : []), ...(data.coParents.get(cur.id) || [])];
        for (const mateId of curMates) {
          const mRoot = rootOf.get(mateId);
          if (mRoot && mRoot !== pRoot && rootIndex.has(mRoot)) {
            const diff = rootIndex.get(mRoot) - pPos;
            descScore += Math.sign(diff) * 10;
          }
        }
        for (const ch of (data.branches.get(cur.id) || [])) q.push(ch);
      }
      return descScore;
    };
    for (const [parentId, kids] of data.branches) {
      if (kids.length <= 1) continue;
      const pRoot = rootOf.get(parentId);
      const pPos = rootIndex.get(pRoot);
      if (pPos === undefined) continue;
      const ranked = kids.map((k, idx) => ({ k, idx, pull: branchPull(k.id, pRoot, pPos) }));
      if (ranked.every(r => r.pull === 0)) continue;
      ranked.sort((a, b) => (a.pull !== b.pull ? a.pull - b.pull : a.idx - b.idx));
      data.branches.set(parentId, ranked.map(r => r.k));
    }
  }
  data.visibleRoots = visibleRoots;
  data.rootOf = rootOf;
  return data;
}

export function drawTree(cursor) {
  const data = prepareOrderedForest();
  const { visibleRoots } = data;
  const content = document.querySelector('#content');
  if (!state.tree?.members.length) {
    content.innerHTML = empty('tree', state.tree ? 'Plant your family tree' : 'Create your first family tree',
      'Start with one person and connect the next generation as you go.',
      act(state.tree ? 'add' : 'new-tree', state.tree ? 'Add first member' : 'Create family tree', 'plus', 'primary'));
    return;
  }
  const meId = activeMeId();
  data.relMap = meId ? computeRelationsFrom(meId, { labelsOnly: true }) : null;
  const isOpen = state.open.size > 0;
  const suggestionsCount = computeSuggestions().length;
  const printDate = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const printHeader = '<div class="print-poster-header" aria-hidden="true">' +
    '<div class="print-brand"><span class="brand-mark">' + icon('brand', 22) + '</span><div><strong>Aalayam</strong><small>The Family Tree</small></div></div>' +
    '<div class="print-title"><h2>' + esc(state.tree.name) + '</h2><span>' + state.tree.members.length + ' members · Printed ' + esc(printDate) + '</span></div>' +
    '</div>';
  const printWatermark = isPremium() ? '' :
    '<div class="print-watermark" aria-hidden="true">' +
    '<span>AALAYAM · HERITAGE EDITION · aalayam.midhunmoorthiyedam.in</span>'.repeat(3) +
    '</div>';
  const printFooter = '<div class="print-poster-footer" aria-hidden="true">Preserved with Aalayam · https://aalayam.midhunmoorthiyedam.in</div>';
  const focus = pickFocusMember(state.tree.members);
  let stageMarkup = '';
  let needsAsyncMode = false;
  if (state.treeMode !== 'tree') {
    if (!treeModesMod) {
      needsAsyncMode = true;
      stageMarkup = '<div class="canvas"><div class="poster-loading">Loading view…</div></div>';
    } else if (state.treeMode === 'pedigree') {
      stageMarkup = '<div class="canvas">' + treeModesMod.renderPedigreeMarkup(state.tree.members, focus, data.relMap) + '</div>';
    } else if (state.treeMode === 'fan') {
      stageMarkup = '<div class="canvas">' + treeModesMod.renderFanChartMarkup(state.tree.members, focus) + '</div>';
    } else if (state.treeMode === 'map') {
      stageMarkup = '<div class="canvas">' + treeModesMod.renderFamilyMapMarkup(state.tree.members) + '</div>';
    } else if (state.treeMode === 'timeline') {
      stageMarkup = '<div class="canvas">' + treeModesMod.renderTimelineMarkup(state.tree.members, data.relMap) + '</div>';
    }
  } else {
    stageMarkup = '<div class="canvas">' + printWatermark + '<div class="tree-viewport" tabindex="0" aria-label="Scrollable tree diagram"><div class="tree-stage"><div class="diagram">' +
      '<svg class="tree-connectors" preserveAspectRatio="none" aria-hidden="true"></svg>' +
      '<div class="generation-label"><span></span> ' + t('rootGen') + ' <span></span></div><ul class="roots">' +
      visibleRoots.map(member => branch(member, data, 0)).join('') + '</ul></div></div></div>' +
      '<div class="canvas-controls"><div class="zoom-group">' + tool('zoom-out', 'Zoom out', 'minus') +
      '<output aria-label="Zoom level">' + Math.round(state.zoom * 100) + '%</output>' + tool('zoom-in', 'Zoom in', 'plus') +
      '</div>' + tool('fit', 'Fit tree to view', 'fit') + tool('roots', 'Return to roots', 'up') + '</div>' +
      '<div class="canvas-note">' + icon('leaf', 15) + '<span>' + (state.user ? t('familyTree') : isDraft() ? t('localDraftNote') : t('sampleTreeNote')) + '</span></div></div>';
  }
  content.innerHTML = '<section class="tree-panel" aria-label="Family tree">' + printHeader + '<header class="panel-head"><div class="panel-title">' +
    '<span class="panel-icon">' + icon('tree', 19) + '</span><div><h2>' + t('familyTree') + '</h2><p>' + t('openBranch') + '</p></div></div>' +
    '<div class="panel-actions">' +
    (suggestionsCount ? '<button type="button" class="button outline suggestions-pill" data-action="suggestions">' + icon('spark', 15) + '<span>' + suggestionsCount + '</span></button>' : '') +
    tool('find-relation', 'Relationship finder', 'search') +
    (state.treeMode === 'tree' ? act(isOpen ? 'collapse' : 'expand', isOpen ? t('collapseAll') : t('expandAll'), isOpen ? 'layers' : 'expand', 'outline') : '') +
    tool('tree-options', t('treeOptions'), 'more') + '</div></header>' +
    treeModeTabsMarkup() + stageMarkup + printFooter + '</section>';

  if (needsAsyncMode) {
    const requestedMode = state.treeMode;
    ensureTreeModesLoaded().then(() => {
      if (state.view === 'tree' && state.treeMode === requestedMode) drawTree();
    }).catch(() => {});
    return;
  }

  const focusSel = content.querySelector('#tree-focus-select');
  if (focusSel) {
    focusSel.addEventListener('change', () => {
      state.focusMemberId = focusSel.value || null;
      drawTree();
    });
  }
  if (state.treeMode !== 'tree') return;
  const viewport = content.querySelector('.tree-viewport');
  applyDiagramZoom(content.querySelector('.diagram'), state.zoom || 1);
  if (cursor) {
    const replacement = content.querySelector('[data-action="toggle"][data-id="' + CSS.escape(cursor.id) + '"]');
    if (replacement) {
      viewport.scrollLeft = cursor.left;
      viewport.scrollTop = cursor.top;
      const bounds = replacement.getBoundingClientRect();
      viewport.scrollLeft += bounds.left - cursor.x;
      viewport.scrollTop += bounds.top - cursor.y;
      replacement.focus({ preventScroll: true });
    }
  } else {
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  }
  requestAnimationFrame(drawConnectors);
  if (runtime.revealTarget) {
    const targetCard = content.querySelector('[data-action="member"][data-id="' + CSS.escape(runtime.revealTarget) + '"]');
    targetCard?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    if (targetCard && window.gsap && !reducedMotion()) {
      window.gsap.fromTo(targetCard,
        { boxShadow: '0 0 0 0 rgba(78, 122, 86, 0.55)' },
        { boxShadow: '0 0 0 12px rgba(78, 122, 86, 0)', duration: 0.85, repeat: 1, ease: 'power2.out', clearProps: 'boxShadow' });
    }
    runtime.revealTarget = null;
  }
  if (window.gsap && !reducedMotion()) {
    const entering = content.querySelectorAll('.branch.entering');
    if (entering.length) {
      window.gsap.fromTo(entering,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity', onComplete: drawConnectors });
    } else if (!cursor) {
      window.gsap.fromTo(content.querySelectorAll('.roots > .branch > .branch-top .person-card'),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.26, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity', onComplete: drawConnectors });
    }
  }
  state.animated.clear();
}

export function renderContent() {
  if (state.view === 'tree') return drawTree();
  const content = document.querySelector('#content');
  const members = state.tree?.members || [];
  const q = state.query.trim().toLowerCase();
  const filtered = [...members].filter(m => !q || m.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  content.innerHTML = members.length ? '<section class="directory"><h2>' + t('allMembers') + '</h2>' +
    '<div class="members-search"><input id="members-search-input" type="search" value="' + esc(state.query) + '" placeholder="' + esc(t('searchPlaceholder')) + '" aria-label="' + esc(t('findMember')) + '">' +
    (state.query ? act('clear-search', t('clear'), 'close', 'outline') : '') + '</div>' +
    (filtered.length ? '<div class="member-grid">' + filtered.map(m => personRow(m)).join('') + '</div>' : '<p class="modal-intro">' + t('noMatches') + '</p>') +
    '</section>' :
    empty('users', t('noMembersYet'), t('noMembersSub'),
      act(state.tree ? 'add' : 'new-tree', state.tree ? t('addMember') : t('createTree'), 'plus', 'primary'));
}

export function layout() {
  document.documentElement.classList.remove('app-boot-loading');
  if (runtime.landingLoop) { runtime.landingLoop.kill(); runtime.landingLoop = null; }
  if (runtime.landingRaf) { cancelAnimationFrame(runtime.landingRaf); runtime.landingRaf = null; }
  const code = getLang();
  document.documentElement.lang = code;
  if (!state.user && !state.previewDemo && !state.sharedMode && !state.draftMode) return landingView();
  delete app.dataset.ssrLang;
  const title = state.tree?.name || 'My family';
  const memberCount = state.tree?.members.length || 0;
  const depths = levels();
  const generations = depths.size ? Math.max(...depths.values()) + 1 : 0;
  const treeTitle = state.view === 'tree' ? title : state.view === 'members' ? t('membersTitle') : t('photosTitle');
  const subtitle = state.view === 'tree' ? t('treeSub') : state.view === 'members' ? t('membersSub') : t('photosSub');
  const offlineBar = navigator.onLine ? '' : '<div class="offline-banner" role="status">You’re offline. Connect to save changes.</div>';
  const draftBanner = isDraft()
    ? '<div class="draft-banner" role="status"><div class="draft-banner-copy"><strong>' + esc(t('draftWs')) + ' · ' + memberCount + ' / ' + DRAFT_MEMBER_LIMIT_COPY(memberCount) + '</strong>' +
      '<span>Saved on this device only. Sign in free to sync across devices, upload photos, print/share, or add more members.</span></div>' +
      act('save-account', t('saveAndSync'), 'arrow', 'primary') + '</div>'
    : '';
  const roleTag = state.user && !state.sharedMode && state.tree?.role && state.tree.role !== 'owner'
    ? ' · ' + (state.tree.role === 'editor' ? 'Editor' : 'Viewer')
    : '';
  const pendingBanner = (state.user && isTreeOwner() && state.tree?.pendingClaimsCount > 0)
    ? '<div class="draft-banner pending-claims-banner" role="status"><div class="draft-banner-copy"><strong>' +
      state.tree.pendingClaimsCount + (state.tree.pendingClaimsCount === 1 ? ' relative profile update waiting' : ' relative profile updates waiting') +
      '</strong><span>Review changes submitted via your Invite-to-update links before publishing.</span></div>' +
      act('review-claims', 'Review updates', 'check', 'primary') + '</div>'
    : '';
  const sidebarPlanCopy = state.user?.plan === 'premium'
    ? 'Unlimited trees, albums, voice stories & collaborator invites active.'
    : state.user?.plan === 'pack'
      ? 'Upgrade for unlimited trees, Co-Editor invites, voice stories, merging & WhatsApp cards.'
      : t('premiumDesc');
  app.innerHTML = '<div class="app-layout"><aside class="sidebar" id="sidebar">' +
    '<a class="brand" href="/" aria-label="Aalayam home"><span class="brand-mark">' + icon('brand', 24) + '</span><span>Aalayam<span class="brand-dot">.</span></span></a>' +
    '<button type="button" class="tree-switch" data-action="trees"><span class="tree-emblem">' + icon('leaf', 19) + '</span><span class="tree-switch-label"><strong>' +
    esc(title) + '</strong><small>' + (state.user ? (t('privateWs') + roleTag) : isDraft() ? t('draftWs') : t('sampleWs')) + '</small></span>' + icon('down', 15) + '</button>' +
    '<nav aria-label="Workspace"><div class="nav-label">' + t('workspace') + '</div>' + nav('tree', t('familyTree'), 'tree') + nav('members', t('members'), 'users') + '</nav>' +
    '<div class="sidebar-tail"><button class="nav-item" data-action="settings">' + icon('settings') + '<span>' + t('settings') + '</span></button>' +
    '<div class="premium-card"><span class="premium-icon">' + icon('crown', 18) + '</span><strong>' + (state.user?.plan === 'premium' ? t('premiumTitle') : state.user?.plan === 'pack' ? 'Heritage Pack' : t('kinfolkPremium')) + '</strong><p>' + esc(sidebarPlanCopy) + '</p>' +
    '<button type="button" class="premium-link" data-action="plans">' + (state.user?.plan === 'premium' ? t('managePlan') : state.user?.plan === 'pack' ? 'Upgrade to Premium' : t('explorePremium')) + icon('arrow', 15) + '</button></div>' +
    '<button type="button" class="sidebar-account" data-action="' + (state.user ? 'settings' : isDraft() ? 'save-account' : 'login') + '">' +
    '<span class="account-avatar ' + (state.user ? tierRingClass() : '') + '">' + (state.user ? esc(state.user.name[0].toUpperCase()) : icon('users', 17)) + '</span><span><strong>' +
    esc(state.user?.name || (isDraft() ? t('saveAndSync') : t('guestAccess'))) + '</strong><small>' + (state.user ? (state.user.plan === 'premium' ? t('premiumPlan') : state.user.plan === 'pack' ? 'Heritage Pack' : t('freePlan')) : isDraft() ? t('localDraftNote') : t('signInSub')) +
    '</small></span>' + icon('more', 17) + '</button></div></aside>' +
    '<div class="workspace">' + offlineBar + '<header class="topbar"><div class="mobile-menu">' +
    '<button type="button" class="hamburger-btn" data-action="menu" aria-label="Open navigation" aria-expanded="false"><span class="hamburger-bars" aria-hidden="true"><span></span><span></span><span></span></span></button>' +
    '</div>' +
    '<a class="brand mobile-brand" href="/" aria-label="Aalayam home"><span class="brand-mark">' + icon('brand', 19) + '</span><span>Aalayam<span class="brand-dot">.</span></span></a>' +
    '<div class="breadcrumb">' + icon('tree', 17) + '<span>' + t('myWorkspace') + '</span>' + icon('chevron', 13) + '<strong>' +
    esc(state.view === 'tree' ? t('familyTree') : t('members')) + '</strong></div>' +
    '<div class="top-actions"><button type="button" class="search-trigger" data-action="search">' + icon('search', 17) + '<span>' + t('findMember') + '</span><kbd>/</kbd></button>' +
    (state.user ? '<button type="button" class="account-avatar top-avatar ' + tierRingClass() + '" data-action="settings" aria-label="Account settings">' +
    esc(state.user.name[0].toUpperCase()) + '</button>' : (isDraft() ? act('save-account', t('saveAndSync'), 'arrow', 'primary top-login') : act('login', t('signIn'), '', 'subtle top-login'))) + '</div></header>' +
    '<main class="main" id="main">' + draftBanner + pendingBanner + '<section class="page-heading"><div><div class="section-label"><span></span>' +
    (state.sharedMode ? 'Shared family tree · Read-only' : state.user ? (t('yourWs') + roleTag.toUpperCase()) : isDraft() ? t('draftBannerTag') : t('sampleTree')) + '</div><h1>' + esc(treeTitle) + '</h1><p>' + subtitle + '</p></div>' +
    (state.sharedMode ? act('register', t('startOwnTree'), 'plus', 'primary') : (state.tree && !canEditTree() ? '' : act(state.tree ? 'add' : 'new-tree', state.tree ? t('addMember') : t('createTree'), 'plus', 'primary'))) + '</section>' +
    '<section class="stats" aria-label="Family tree overview">' + statCard('users', memberCount, t('statMembers'), 'green') +
    statCard('layers', generations, t('statGenerations'), 'sand') + '</section>' +
    '<div id="content"></div>' + renderWebAd() + '</main>' +
    '<nav class="mobile-bottom-nav" aria-label="Mobile navigation">' +
    '<button type="button" class="mobile-tab ' + (state.view === 'tree' ? 'active' : '') + '" data-action="view" data-id="tree"' + (state.view === 'tree' ? ' aria-current="page"' : '') + '>' + icon('tree', 19) + '<span>' + t('treeTab') + '</span></button>' +
    '<button type="button" class="mobile-tab ' + (state.view === 'members' ? 'active' : '') + '" data-action="view" data-id="members"' + (state.view === 'members' ? ' aria-current="page"' : '') + '>' + icon('users', 19) + '<span>' + t('members') + '</span></button>' +
    '<button type="button" class="mobile-tab" data-action="settings">' + icon('settings', 19) + '<span>' + t('settings') + '</span></button>' +
    '</nav></div></div>';
  renderContent();
  if (window.gsap && !reducedMotion()) {
    window.gsap.fromTo('.stat', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' });
  }
  syncAds();
}

function DRAFT_MEMBER_LIMIT_COPY() {
  return DRAFT_MEMBER_LIMIT + ' ' + esc(t('members').toLowerCase());
}

export function reveal(id) {
  const data = forest();
  let curId = id;
  const visited = new Set();
  while (curId && !visited.has(curId)) {
    visited.add(curId);
    const parentId = data.primaryParent.get(curId);
    if (!parentId) break;
    state.open.add(parentId);
    curId = parentId;
  }
  dialog.close();
  state.view = 'tree';
  runtime.revealTarget = id;
  layout();
  document.querySelector('.person-card[data-id="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true });
}

export function fitTree() {
  const viewport = document.querySelector('.tree-viewport');
  const diagram = document.querySelector('.diagram, .banyan-stage');
  if (!viewport || !diagram) return;
  const w = Math.max(1, diagram.offsetWidth || diagram.scrollWidth);
  const h = Math.max(1, diagram.offsetHeight || diagram.scrollHeight);
  state.zoom = Math.min(1, Math.max(0.2, Math.min(viewport.clientWidth / w, viewport.clientHeight / h)));
  drawTree();
}

export function setTreeZoom(nextZoom, clientX = null, clientY = null, fixedDoc = null, redrawSvg = true) {
  const viewport = document.querySelector('.tree-viewport');
  const diagram = viewport?.querySelector('.diagram');
  const clamped = Math.min(2.0, Math.max(0.2, Number(nextZoom) || 1));
  const prevZoom = state.zoom || 1;
  state.zoom = clamped;
  if (!viewport || !diagram) { drawTree(); return; }

  const rect = viewport.getBoundingClientRect();
  const dRect = diagram.getBoundingClientRect();
  const hasPoint = Number.isFinite(clientX) && Number.isFinite(clientY);
  const viewX = hasPoint ? (clientX - rect.left) : (viewport.clientWidth / 2);
  const viewY = hasPoint ? (clientY - rect.top) : (viewport.clientHeight / 2);
  const docX = fixedDoc ? fixedDoc.docX : (((hasPoint ? clientX : rect.left + viewX) - dRect.left) / prevZoom);
  const docY = fixedDoc ? fixedDoc.docY : (((hasPoint ? clientY : rect.top + viewY) - dRect.top) / prevZoom);

  applyDiagramZoom(diagram, clamped);
  const out = document.querySelector('.zoom-group output');
  if (out) out.textContent = Math.round(clamped * 100) + '%';

  viewport.scrollLeft = Math.max(0, docX * clamped - viewX);
  viewport.scrollTop = Math.max(0, docY * clamped - viewY);
  if (redrawSvg) requestAnimationFrame(drawConnectors);
}

export { demo };
