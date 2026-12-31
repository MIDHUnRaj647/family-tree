import { esc, icon } from '../core/icons.js';
import { t } from '../core/i18n.js';
import { activeMeId, canEditTree, state } from '../core/state.js';
import { mediaUrl } from '../core/api.js';
import { formatDate, formatDateIST, formatIsoIST, normalizeEpochMs } from '../core/format.js';
import { computeRelationsFrom, memberMap } from '../core/relations.js';
import { act, avatar, empty, personRow, uiSelect } from '../core/ui.js';
import { node } from './tree.js';

export function focusSelectorMarkup(members, focus) {
  const items = members.map(m => ({ value: m.id, label: m.name }));
  return '<div class="focus-picker"><span>Focus person:</span>' +
    uiSelect('', items, focus?.id || '', { id: 'tree-focus-select', searchable: members.length > 6, ariaLabel: 'Focus member' }) +
    '</div>';
}

export function renderPedigreeMarkup(members, focus, relMap = null) {
  const map = memberMap();
  const meId = activeMeId();
  const relations = relMap || (meId ? computeRelationsFrom(meId, { labelsOnly: true }) : null);
  const buildAnc = (id, gen) => {
    const m = map.get(id);
    if (!m || gen > 3) return '';
    const p1 = m.parentId ? map.get(m.parentId) : null;
    const p2 = m.otherParentId ? map.get(m.otherParentId) : null;
    const hasParents = (p1 || p2) && gen < 3;
    return '<div class="ped-node">' +
      '<div class="ped-card-wrap">' + node(m, gen, relations) + '</div>' +
      (hasParents ? '<div class="ped-parents">' +
        (p1 ? buildAnc(p1.id, gen + 1) : '<div class="ped-empty">Unknown parent</div>') +
        (p2 ? buildAnc(p2.id, gen + 1) : '<div class="ped-empty">Unknown parent</div>') +
      '</div>' : '') +
    '</div>';
  };
  return focusSelectorMarkup(members, focus) +
    '<div class="pedigree-scroll"><div class="pedigree-board">' + buildAnc(focus.id, 0) + '</div></div>';
}

export function renderFanChartMarkup(members, focus) {
  const map = memberMap();
  const slots = new Array(15).fill(null);
  slots[0] = focus;
  for (let i = 0; i < 7; i++) {
    const cur = slots[i];
    if (!cur) continue;
    slots[i * 2 + 1] = cur.parentId ? (map.get(cur.parentId) || null) : null;
    slots[i * 2 + 2] = cur.otherParentId ? (map.get(cur.otherParentId) || null) : null;
  }
  const ringCounts = [1, 2, 4, 8];
  let maxPopGen = 0;
  let probeIdx = 0;
  for (let g = 0; g < 4; g++) {
    for (let k = 0; k < ringCounts[g]; k++) {
      if (slots[probeIdx++]) maxPopGen = g;
    }
  }
  const visibleGens = Math.min(4, Math.max(2, maxPopGen + 1));
  const editable = canEditTree();
  const cx = 360, cy = 340;
  const ringRadii = [[0, 68], [72, 146], [150, 224], [228, 304]];
  const arcPath = (r1, r2, a0, a1) => {
    const rad = deg => (deg * Math.PI) / 180;
    const x0 = cx + r2 * Math.cos(rad(a0)), y0 = cy + r2 * Math.sin(rad(a0));
    const x1 = cx + r2 * Math.cos(rad(a1)), y1 = cy + r2 * Math.sin(rad(a1));
    const x2 = cx + r1 * Math.cos(rad(a1)), y2 = cy + r1 * Math.sin(rad(a1));
    const x3 = cx + r1 * Math.cos(rad(a0)), y3 = cy + r1 * Math.sin(rad(a0));
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    if (r1 === 0) {
      return `M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r2} ${r2} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
    }
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r2} ${r2} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${r1} ${r1} 0 ${large} 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
  };
  let wedges = '';
  let idx = 0;
  for (let gen = 0; gen < visibleGens; gen++) {
    const count = ringCounts[gen];
    const span = 180 / count;
    const [r1, r2] = ringRadii[gen];
    for (let k = 0; k < count; k++) {
      const slotIndex = idx++;
      const m = slots[slotIndex];
      const childMember = slotIndex > 0 ? slots[Math.floor((slotIndex - 1) / 2)] : null;
      const canAddParent = !m && editable && childMember;
      if (!m && !childMember && gen > 1) continue;
      const a0 = 180 + k * span + 0.7;
      const a1 = 180 + (k + 1) * span - 0.7;
      const midA = ((a0 + a1) / 2) * (Math.PI / 180);
      const rMid = (r1 + r2) / 2;
      const tx = cx + rMid * Math.cos(midA);
      const ty = cy + rMid * Math.sin(midA);
      const fill = !m ? (canAddParent ? 'rgba(78, 122, 86, 0.05)' : 'var(--surface-elevated)') : gen === 0 ? 'var(--sage)' : m.gender === 'female' ? 'rgba(180, 138, 78, 0.16)' : 'rgba(78, 122, 86, 0.14)';
      const stroke = m ? 'var(--control-outline)' : 'var(--line)';
      const dash = !m && canAddParent ? ' stroke-dasharray="4 3"' : '';
      const label = m
        ? (m.name.length > (gen === 3 ? 11 : 16) ? m.name.slice(0, gen === 3 ? 10 : 15) + '…' : m.name)
        : (canAddParent ? '+ Add' : '—');
      const clickAttr = m
        ? ' class="fan-wedge" data-action="member" data-id="' + esc(m.id) + '" role="button" tabindex="0"'
        : (canAddParent
            ? ' class="fan-wedge addable" data-action="add-parent" data-id="' + esc(childMember.id) + '" role="button" tabindex="0"'
            : ' class="fan-wedge empty"');
      wedges += '<g' + clickAttr + '><path d="' + arcPath(r1, r2, a0, a1) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"' + dash + '/>' +
        '<text x="' + tx.toFixed(1) + '" y="' + (ty + 4).toFixed(1) + '" text-anchor="middle" font-size="' + (gen === 3 ? 10 : gen === 2 ? 11 : 12.5) + '" font-weight="' + (m ? 650 : canAddParent ? 600 : 400) + '" fill="' + (m ? 'var(--ink)' : canAddParent ? 'var(--deep)' : 'var(--muted)') + '">' + esc(label) + '</text></g>';
    }
  }
  const outerR = ringRadii[visibleGens - 1][1];
  const pad = 26;
  const vbX = cx - outerR - pad;
  const vbY = cy - outerR - pad;
  const vbW = (outerR + pad) * 2;
  const vbH = outerR + pad + 24;
  return focusSelectorMarkup(members, focus) +
    '<div class="fan-wrap"><svg class="fan-svg" viewBox="' + vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH + '" role="img" aria-label="Ancestor fan chart">' + wedges + '</svg>' +
    '<p class="modal-intro" style="text-align:center;margin:8px 0 0">' +
    (visibleGens < 4 ? 'Showing ' + visibleGens + ' ancestor generations · ' : '') +
    'Tap any ancestor segment to view their profile, or + Add to fill in missing parents.</p></div>';
}

export function renderFamilyMapMarkup(members) {
  if (state.sharedMode) {
    return '<div class="family-map-scroll"><div class="timeline-empty">' +
      empty('lock', 'Locations hidden on share links',
        'Addresses and ancestral house locations are hidden on read-only share links to protect family privacy.') +
      '</div></div>';
  }
  const normalizeLoc = raw => String(raw || '').trim().replace(/\s+/g, ' ');
  const groups = new Map();
  for (const m of members) {
    const rawLoc = normalizeLoc(m.address || m.houseName);
    const key = rawLoc ? rawLoc.toLowerCase() : '__missing__';
    if (!groups.has(key)) {
      groups.set(key, { key, label: rawLoc || 'Location not added yet', list: [], isMissing: !rawLoc });
    } else if (rawLoc && /[A-Z]/.test(rawLoc) && !/[A-Z]/.test(groups.get(key).label)) {
      groups.get(key).label = rawLoc;
    }
    groups.get(key).list.push(m);
  }
  const sorted = [...groups.values()].sort((a, b) => {
    if (a.isMissing !== b.isMissing) return a.isMissing ? 1 : -1;
    if (b.list.length !== a.list.length) return b.list.length - a.list.length;
    return a.label.localeCompare(b.label);
  });
  const mappedGroups = sorted.filter(g => !g.isMissing);
  const mappedCount = mappedGroups.reduce((sum, g) => sum + g.list.length, 0);
  const editable = canEditTree();
  const toolbar = '<div class="timeline-toolbar map-toolbar">' +
    '<div class="timeline-summary">' +
      '<strong>' + mappedGroups.length + (mappedGroups.length === 1 ? ' location' : ' locations') + '</strong>' +
      '<small>' + mappedCount + ' of ' + members.length + (members.length === 1 ? ' member' : ' members') + ' mapped · Grouped by Address or Ancestral house</small>' +
    '</div>' +
  '</div>';

  const cardsHtml = sorted.map(group => {
    const listHtml = group.isMissing && editable
      ? group.list.map(m =>
          '<div class="map-unmapped-row">' +
            '<button type="button" class="person-row" data-action="member" data-id="' + esc(m.id) + '">' +
              avatar(m, 'small') +
              '<span><strong>' + esc(m.name) + '</strong><small>No address or ancestral house</small></span>' +
            '</button>' +
            '<button type="button" class="button outline map-add-loc-btn" data-action="edit-location" data-id="' + esc(m.id) + '">' +
              icon('pin', 14) + '<span>Add</span>' +
            '</button>' +
          '</div>'
        ).join('')
      : group.list.map(m => {
          const addr = normalizeLoc(m.address);
          const house = normalizeLoc(m.houseName);
          const sub = house && addr && house.toLowerCase() !== addr.toLowerCase() ? house : '';
          return personRow(m, sub);
        }).join('');
    return '<section class="map-cluster' + (group.isMissing ? ' is-missing' : '') + '">' +
      '<header class="map-cluster-head"><span class="stat-icon ' + (group.isMissing ? 'sand' : 'green') + '">' + icon('pin', 18) + '</span>' +
      '<div><h3>' + esc(group.label) + '</h3><small>' + group.list.length + (group.list.length === 1 ? ' member' : ' members') + '</small></div></header>' +
      '<div class="map-cluster-list">' + listHtml + '</div>' +
    '</section>';
  }).join('');

  return '<div class="family-map-scroll">' + toolbar + '<div class="family-map-grid">' + cardsHtml + '</div></div>';
}

export function buildTimelineEvents(members, relMap = null) {
  const byId = memberMap();
  const editable = canEditTree();
  const meId = activeMeId();
  const relations = relMap || (meId ? computeRelationsFrom(meId, { labelsOnly: true }) : null);
  const events = [];
  const seenWeddings = new Set();
  const datedMemberIds = new Set();
  const isoRe = /^\d{4}-\d{2}-\d{2}$/;
  const flexDateRe = /^(?:\d{4}-\d{2}-\d{2}|\d{4})$/;
  const normalizeSortDate = d => /^\d{4}$/.test(d) ? d + '-01-01' : d;
  for (const m of members) {
    const meRel = meId ? (meId === m.id ? t('youBadge') : relations?.get(m.id)?.label || '') : '';
    const relTag = meRel && !/^(\d+-step|Not directly|Same person)/.test(meRel) ? meRel : '';
    if (flexDateRe.test(m.birth || '')) {
      datedMemberIds.add(m.id);
      const parents = [m.parentId, m.otherParentId].map(pid => byId.get(pid)?.name).filter(Boolean);
      const place = (m.houseName || m.address || '').trim();
      events.push({
        type: 'birth',
        date: normalizeSortDate(m.birth),
        year: Number(m.birth.slice(0, 4)),
        dateLabel: (editable && isoRe.test(m.birth)) ? formatDate(m.birth) : m.birth.slice(0, 4),
        member: m,
        relTag,
        title: m.name,
        badge: t('timelineBorn'),
        subtitle: parents.length ? 'Born to ' + parents.join(' & ') : t('timelineBorn'),
        tags: [place, m.nakshatra ? '✦ ' + m.nakshatra : '', m.occupation].filter(Boolean)
      });
    }
    if (flexDateRe.test(m.anniversary || '')) {
      datedMemberIds.add(m.id);
      const spouse = m.spouseId ? byId.get(m.spouseId) : null;
      const wKey = (spouse ? [m.id, spouse.id].sort().join(':') : m.id) + ':' + m.anniversary;
      if (!seenWeddings.has(wKey)) {
        seenWeddings.add(wKey);
        if (spouse) datedMemberIds.add(spouse.id);
        events.push({
          type: 'wedding',
          date: normalizeSortDate(m.anniversary),
          year: Number(m.anniversary.slice(0, 4)),
          dateLabel: (editable && isoRe.test(m.anniversary)) ? formatDate(m.anniversary) : m.anniversary.slice(0, 4),
          member: m,
          partner: spouse,
          relTag,
          title: spouse ? (m.name + ' & ' + spouse.name) : m.name,
          badge: t('timelineMarried'),
          subtitle: spouse ? 'Married · ' + m.name + ' & ' + spouse.name : t('timelineMarried'),
          tags: [(m.houseName || m.address || '').trim()].filter(Boolean)
        });
      }
    }
    for (const mem of (m.memories || [])) {
      const ym = String(mem.year || '').match(/\b(1[0-9]{3}|20[0-9]{2}|2100)\b/);
      if (!ym) continue;
      datedMemberIds.add(m.id);
      const yr = Number(ym[1]);
      events.push({
        type: 'memory',
        date: String(yr).padStart(4, '0') + '-06-15',
        year: yr,
        dateLabel: String(yr),
        member: m,
        memory: mem,
        relTag,
        title: mem.caption || (m.name + ' · Memory'),
        badge: t('timelineMemories'),
        subtitle: m.name + ' · Memory album',
        tags: []
      });
    }
    for (const v of (m.voices || [])) {
      const vMs = normalizeEpochMs(v.createdAt);
      const vDate = vMs ? formatIsoIST(vMs) : '';
      const vYear = vDate ? Number(vDate.slice(0, 4)) : new Date().getUTCFullYear();
      datedMemberIds.add(m.id);
      events.push({
        type: 'voice',
        date: vDate || '2026-01-01',
        year: vYear,
        dateLabel: vMs ? formatDateIST(vMs) : 'Elder Voice',
        member: m,
        voice: v,
        relTag,
        title: v.title || (m.name + ' · Voice story'),
        badge: t('timelineVoices') || 'Voice story',
        subtitle: m.name + (v.durationSec ? ' · ' + v.durationSec + 's audio' : ' · Elder Voice story'),
        tags: []
      });
    }
    if (flexDateRe.test(m.death || '')) {
      datedMemberIds.add(m.id);
      let ageNote = '';
      if (flexDateRe.test(m.birth || '')) {
        const by = Number(m.birth.slice(0, 4));
        const dy = Number(m.death.slice(0, 4));
        let age = dy - by;
        if (isoRe.test(m.birth) && isoRe.test(m.death) && m.death.slice(5) < m.birth.slice(5)) age--;
        if (age >= 0 && age < 130) ageNote = ' · Aged ' + age;
      }
      events.push({
        type: 'death',
        date: normalizeSortDate(m.death),
        year: Number(m.death.slice(0, 4)),
        dateLabel: (editable && isoRe.test(m.death)) ? formatDate(m.death) : m.death.slice(0, 4),
        member: m,
        relTag,
        title: m.name,
        badge: t('inMemory'),
        subtitle: t('inMemory') + ageNote,
        tags: [(m.houseName || m.address || '').trim()].filter(Boolean)
      });
    }
  }
  const counts = { all: events.length, birth: 0, wedding: 0, memory: 0, voice: 0, death: 0 };
  let minYear = Infinity;
  let maxYear = -Infinity;
  for (const ev of events) {
    counts[ev.type]++;
    if (ev.year < minYear) minYear = ev.year;
    if (ev.year > maxYear) maxYear = ev.year;
  }
  const undated = members.filter(m => !datedMemberIds.has(m.id));
  return { events, counts, minYear, maxYear, undated };
}

export function renderTimelineMarkup(members, relMap = null) {
  const { events, counts, minYear, maxYear, undated } = buildTimelineEvents(members, relMap);
  const editable = canEditTree();
  if (!events.length) {
    const quickCards = editable && undated.length
      ? '<div class="timeline-undated-list">' + undated.slice(0, 8).map(m =>
          '<div class="timeline-undated-row">' + avatar(m, 'small') +
          '<span><strong>' + esc(m.name) + '</strong><small>No dates added yet</small></span>' +
          act('edit', 'Add dates', 'pencil', 'outline', m.id) + '</div>'
        ).join('') + '</div>'
      : '';
    return '<div class="timeline-scroll"><div class="timeline-empty">' +
      empty('clock', t('timelineTab'), t('timelineEmpty')) +
      quickCards + '</div></div>';
  }
  const activeFilter = counts[state.timelineFilter] ? state.timelineFilter : 'all';
  const order = state.timelineOrder === 'desc' ? 'desc' : 'asc';
  const filtered = events
    .filter(ev => activeFilter === 'all' || ev.type === activeFilter)
    .sort((a, b) => order === 'asc' ? (a.date.localeCompare(b.date) || a.title.localeCompare(b.title)) : (b.date.localeCompare(a.date) || a.title.localeCompare(a.title)));
  const filterDefs = [
    { id: 'all', label: t('timelineAll'), count: counts.all },
    { id: 'birth', label: t('timelineBirths'), count: counts.birth },
    { id: 'wedding', label: t('timelineWeddings'), count: counts.wedding },
    { id: 'memory', label: t('timelineMemories'), count: counts.memory },
    { id: 'voice', label: t('timelineVoices') || 'Voice stories', count: counts.voice },
    { id: 'death', label: t('timelineMemorials'), count: counts.death }
  ].filter(f => f.id === 'all' || f.count > 0);
  const spanText = minYear === maxYear
    ? String(minYear)
    : minYear + ' – ' + maxYear + ' (' + (maxYear - minYear) + ' yrs)';
  const groups = new Map();
  for (const ev of filtered) {
    const decade = Math.floor(ev.year / 10) * 10 + 's';
    if (!groups.has(decade)) groups.set(decade, []);
    groups.get(decade).push(ev);
  }
  const groupsHtml = [...groups.entries()].map(([decade, list]) =>
    '<section class="timeline-decade" aria-label="' + esc(decade) + '">' +
      '<div class="timeline-decade-head"><span class="timeline-decade-pill">' + esc(decade) + '</span>' +
      '<small>' + list.length + (list.length === 1 ? ' event' : ' events') + '</small></div>' +
      '<div class="timeline-items">' + list.map(ev => {
        const avatars = ev.partner
          ? '<span class="timeline-avatars">' + avatar(ev.member, 'small') + avatar(ev.partner, 'small') + '</span>'
          : avatar(ev.member, 'small');
        const tagsHtml = ev.tags.length
          ? '<div class="timeline-tags">' + ev.tags.map(tg => '<span>' + esc(tg) + '</span>').join('') + '</div>'
          : '';
        const thumbHtml = ev.memory
          ? '<button type="button" class="timeline-mem-thumb" data-action="view-memory" data-id="' + esc(ev.member.id + ':' + ev.memory.id) + '" aria-label="View memory photo">' +
            '<img src="' + esc(mediaUrl(ev.memory.url)) + '" alt="' + esc(ev.title) + '" loading="lazy"></button>'
          : '';
        return '<article class="timeline-item type-' + ev.type + '">' +
          '<span class="timeline-node" aria-hidden="true"></span>' +
          '<div class="timeline-card">' +
            '<div class="timeline-card-top">' +
              '<span class="timeline-date-pill">' + esc(ev.dateLabel) + '</span>' +
              '<span class="timeline-type-badge type-' + ev.type + '">' + esc(ev.badge) + '</span>' +
              (ev.relTag ? '<span class="me-rel-badge">' + esc(ev.relTag) + '</span>' : '') +
            '</div>' +
            '<div class="timeline-card-body">' +
              '<button type="button" class="timeline-person-btn" data-action="member" data-id="' + esc(ev.member.id) + '">' +
                avatars +
                '<span class="timeline-text"><strong>' + esc(ev.title) + '</strong><small>' + esc(ev.subtitle) + '</small></span>' +
                icon('chevron', 15) +
              '</button>' +
              thumbHtml +
            '</div>' +
            tagsHtml +
          '</div></article>';
      }).join('') + '</div></section>'
  ).join('');
  const undatedHtml = undated.length
    ? '<details class="timeline-undated"><summary><span>Members without dates yet (' + undated.length + ')</span><small>Add birth or anniversary dates</small></summary>' +
      '<div class="timeline-undated-list">' + undated.map(m =>
        '<div class="timeline-undated-row">' + avatar(m, 'small') +
        '<span><strong>' + esc(m.name) + '</strong><small>' + esc(m.houseName || m.address || t('familyMember')) + '</small></span>' +
        (editable ? act('edit', 'Edit', 'pencil', 'outline', m.id) : act('member', 'View', 'users', 'outline', m.id)) + '</div>'
      ).join('') + '</div></details>'
    : '';
  const sharedPrivacyNote = state.sharedMode
    ? '<p class="modal-intro" style="margin:0 0 12px">Read-only share links hide wedding anniversaries, exact dates, occupations, and personal details for family privacy.</p>'
    : '';
  return '<div class="timeline-scroll">' + sharedPrivacyNote +
    '<div class="timeline-toolbar">' +
      '<div class="timeline-summary"><strong>' + esc(spanText) + '</strong><small>' + counts.all + (counts.all === 1 ? ' milestone' : ' milestones') + '</small></div>' +
      '<div class="timeline-controls">' +
        '<div class="timeline-filters" role="group" aria-label="Filter timeline">' +
          filterDefs.map(f => '<button type="button" class="timeline-filter' + (activeFilter === f.id ? ' active' : '') +
            '" data-action="timeline-filter" data-id="' + f.id + '">' + esc(f.label) + ' <span>' + f.count + '</span></button>').join('') +
        '</div>' +
        '<button type="button" class="button outline timeline-sort-btn" data-action="timeline-sort">' +
          icon(order === 'asc' ? 'down' : 'up', 14) + '<span>' + esc(order === 'asc' ? t('timelineOldest') : t('timelineNewest')) + '</span></button>' +
      '</div>' +
    '</div>' +
    '<div class="timeline-track">' + groupsHtml + '</div>' +
    undatedHtml +
  '</div>';
}
