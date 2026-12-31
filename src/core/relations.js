import { state } from './state.js';
import { t } from './i18n.js';

export function memberMap() {
  return new Map((state.tree?.members || []).map(member => [member.id, member]));
}

export function ancestorsOfMap(byId, startId) {
  const out = new Set();
  const stack = [startId];
  while (stack.length) {
    const cur = stack.pop();
    const m = byId.get(cur);
    if (!m) continue;
    for (const p of [m.parentId, m.otherParentId]) {
      if (p && !out.has(p)) {
        out.add(p);
        stack.push(p);
      }
    }
  }
  return out;
}

export function relationLabel(member, kind) {
  const g = member?.gender || '';
  if (kind === 'spouse') return g === 'male' ? t('husband') : g === 'female' ? t('wife') : t('spouse');
  if (kind === 'parent') return g === 'male' ? t('father') : g === 'female' ? t('mother') : t('parent');
  if (kind === 'child') return g === 'male' ? t('son') : g === 'female' ? t('daughter') : t('child');
  if (kind === 'sibling') return g === 'male' ? t('brother') : g === 'female' ? t('sister') : t('sibling');
  return '';
}

function buildAdjacency(members) {
  const adj = new Map([...members.keys()].map(id => [id, []]));
  const addEdge = (from, to, dir) => {
    const list = adj.get(from);
    if (list && !list.some(e => e.id === to && e.dir === dir)) list.push({ id: to, dir });
  };
  for (const m of members.values()) {
    for (const pId of [m.parentId, m.otherParentId].filter(Boolean)) {
      if (members.has(pId)) {
        addEdge(m.id, pId, 'up');
        addEdge(pId, m.id, 'down');
      }
    }
    if (m.spouseId && members.has(m.spouseId)) {
      addEdge(m.id, m.spouseId, 'spouse');
      addEdge(m.spouseId, m.id, 'spouse');
    }
  }
  return adj;
}

function formatRelationResult(members, targetId, path, dirs) {
  const target = members.get(targetId);
  const sig = dirs.join(',');
  const side = (() => {
    if (dirs[0] !== 'up') return '';
    const p = members.get(path[1]);
    return p?.gender === 'male' ? 'Paternal ' : p?.gender === 'female' ? 'Maternal ' : '';
  })();
  let label = dirs.length + '-step relative';
  if (sig === 'spouse') label = target.gender === 'male' ? 'Husband' : target.gender === 'female' ? 'Wife' : 'Spouse';
  else if (sig === 'up') label = target.gender === 'male' ? 'Father' : target.gender === 'female' ? 'Mother' : 'Parent';
  else if (sig === 'down') label = target.gender === 'male' ? 'Son' : target.gender === 'female' ? 'Daughter' : 'Child';
  else if (sig === 'up,down') label = target.gender === 'male' ? 'Brother' : target.gender === 'female' ? 'Sister' : 'Sibling';
  else if (sig === 'up,up') label = side + (target.gender === 'male' ? 'Grandfather' : target.gender === 'female' ? 'Grandmother' : 'Grandparent');
  else if (sig === 'up,up,up') label = side + (target.gender === 'male' ? 'Great-Grandfather' : target.gender === 'female' ? 'Great-Grandmother' : 'Great-Grandparent');
  else if (sig === 'down,down') label = target.gender === 'male' ? 'Grandson' : target.gender === 'female' ? 'Granddaughter' : 'Grandchild';
  else if (sig === 'down,down,down') label = target.gender === 'male' ? 'Great-Grandson' : target.gender === 'female' ? 'Great-Granddaughter' : 'Great-Grandchild';
  else if (sig === 'up,up,down' || sig === 'up,up,down,spouse') label = side + (target.gender === 'male' ? 'Uncle' : target.gender === 'female' ? 'Aunt' : 'Aunt / Uncle');
  else if (sig === 'up,down,down' || sig === 'spouse,up,down,down') label = target.gender === 'male' ? 'Nephew' : target.gender === 'female' ? 'Niece' : 'Niece / Nephew';
  else if (sig === 'up,up,down,down') label = side + 'Cousin';
  else if (sig === 'spouse,up') label = target.gender === 'male' ? 'Father-in-law' : target.gender === 'female' ? 'Mother-in-law' : 'Parent-in-law';
  else if (sig === 'down,spouse') label = target.gender === 'male' ? 'Son-in-law' : target.gender === 'female' ? 'Daughter-in-law' : 'Child-in-law';
  else if (sig === 'up,down,spouse' || sig === 'spouse,up,down') label = target.gender === 'male' ? 'Brother-in-law' : target.gender === 'female' ? 'Sister-in-law' : 'Sibling-in-law';
  else if (dirs.includes('spouse') && dirs.length === 2) label = 'In-law';

  const edgeLabel = (toId, dir) => {
    const m = members.get(toId);
    const g = m?.gender || '';
    if (dir === 'up') return g === 'male' ? 'Father' : g === 'female' ? 'Mother' : 'Parent';
    if (dir === 'down') return g === 'male' ? 'Son' : g === 'female' ? 'Daughter' : 'Child';
    return g === 'male' ? 'Husband' : g === 'female' ? 'Wife' : 'Spouse';
  };
  const stepEdges = path.map((id, i) => ({
    name: members.get(id)?.name || '',
    rel: i === 0 ? '' : edgeLabel(id, dirs[i - 1])
  }));
  return { label, steps: stepEdges.map(s => s.name), stepEdges };
}

/**
 * Computes shortest-path relationship labels from `aId` to all reachable members in O(N) time.
 * Pass `labelsOnly = true` when rendering cards/timelines to skip allocating full stepEdges arrays.
 */
export function computeRelationsFrom(aId, { labelsOnly = false } = {}) {
  const members = memberMap();
  const out = new Map();
  if (!aId || !members.has(aId)) return out;
  const selfName = members.get(aId).name;
  out.set(aId, labelsOnly
    ? { label: 'Same person' }
    : { label: 'Same person', steps: [selfName], stepEdges: [{ name: selfName, rel: '' }] });

  const adj = buildAdjacency(members);
  const queue = [{ id: aId, path: [aId], dirs: [] }];
  const visited = new Set([aId]);
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    for (const next of adj.get(cur.id) || []) {
      if (visited.has(next.id)) continue;
      visited.add(next.id);
      const nextPath = [...cur.path, next.id];
      const nextDirs = [...cur.dirs, next.dir];
      if (labelsOnly) {
        out.set(next.id, { label: formatRelationResult(members, next.id, nextPath, nextDirs).label });
      } else {
        out.set(next.id, formatRelationResult(members, next.id, nextPath, nextDirs));
      }
      queue.push({ id: next.id, path: nextPath, dirs: nextDirs });
    }
  }
  return out;
}

export function computeRelation(aId, bId) {
  const members = memberMap();
  if (!members.has(aId) || !members.has(bId)) return null;
  if (aId === bId) return { label: 'Same person', steps: [members.get(aId).name], stepEdges: [{ name: members.get(aId).name, rel: '' }] };
  const adj = buildAdjacency(members);
  const queue = [{ id: aId, path: [aId], dirs: [] }];
  const visited = new Set([aId]);
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (cur.id === bId) return formatRelationResult(members, bId, cur.path, cur.dirs);
    for (const next of adj.get(cur.id) || []) {
      if (visited.has(next.id)) continue;
      visited.add(next.id);
      queue.push({ id: next.id, path: [...cur.path, next.id], dirs: [...cur.dirs, next.dir] });
    }
  }
  return { label: 'Not directly connected in this tree', steps: [], stepEdges: [] };
}
