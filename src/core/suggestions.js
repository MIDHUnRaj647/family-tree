import { activeMeId, state } from './state.js';
import { memberMap } from './relations.js';

export function computeSuggestions() {
  const members = state.tree?.members || [];
  if (!members.length) return [];
  const map = memberMap();
  const list = [];
  const coParentPairs = new Map();
  for (const m of members) {
    if (m.parentId && m.otherParentId) {
      const pair = [m.parentId, m.otherParentId].sort();
      const key = pair.join(':');
      if (!coParentPairs.has(key)) coParentPairs.set(key, { a: map.get(pair[0]), b: map.get(pair[1]), count: 0 });
      coParentPairs.get(key).count++;
    }
  }
  for (const entry of coParentPairs.values()) {
    if (entry.a && entry.b && !entry.a.spouseId && !entry.b.spouseId) {
      list.push({
        type: 'spouse',
        title: entry.a.name + ' & ' + entry.b.name + ' share ' + entry.count + (entry.count === 1 ? ' child' : ' children'),
        detail: 'Link them as spouses so they appear paired together on the tree.',
        action: 'fix-spouse',
        id: entry.a.id + ':' + entry.b.id,
        btn: 'Link spouses'
      });
    }
  }
  if (members.length >= 2 && !activeMeId()) {
    list.push({
      type: 'me',
      title: 'Pick “This is me” on your profile',
      detail: 'Once set, every card on the tree shows how each relative is related to you.',
      action: 'pick-me-prompt',
      id: '',
      btn: 'Choose now'
    });
  }
  const missingBirth = members.filter(m => !m.birth);
  if (missingBirth.length) {
    list.push({
      type: 'birth',
      title: missingBirth.length + (missingBirth.length === 1 ? ' member is missing a birth date' : ' members are missing birth dates'),
      detail: 'Add birth dates to unlock Birthday milestones and timeline ages (' + missingBirth.slice(0, 3).map(m => m.name).join(', ') + (missingBirth.length > 3 ? '…' : '') + ').',
      action: 'edit',
      id: missingBirth[0].id,
      btn: 'Edit ' + missingBirth[0].name
    });
  }
  const deceasedNoTribute = members.filter(m => m.death && !(m.tributes?.length));
  if (state.user && deceasedNoTribute.length) {
    list.push({
      type: 'tribute',
      title: 'Honor ' + deceasedNoTribute[0].name + ' with a tribute',
      detail: 'Leave a loving memory or remembrance note for future generations.',
      action: 'member',
      id: deceasedNoTribute[0].id,
      btn: 'Open profile'
    });
  }
  return list;
}
