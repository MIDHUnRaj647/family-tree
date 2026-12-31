import { esc, icon } from './icons.js';
import { t } from './i18n.js';
import { DRAFT_STORAGE_KEY, runtime, state, treeLimit } from './state.js';
import { api, toast } from './api.js';
import { act, modal } from './ui.js';

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { id: 'draft', name: 'My Family Tree', members: [] };
    const parsed = JSON.parse(raw);
    const members = Array.isArray(parsed?.members)
      ? parsed.members.map(m => ({
          id: String(m.id),
          name: String(m.name || ''),
          birth: String(m.birth || ''),
          death: String(m.death || ''),
          gender: String(m.gender || ''),
          address: String(m.address || ''),
          note: String(m.note || ''),
          houseName: String(m.houseName || ''),
          anniversary: String(m.anniversary || ''),
          nakshatra: String(m.nakshatra || ''),
          occupation: String(m.occupation || ''),
          phone: String(m.phone || ''),
          parentId: m.parentId ? String(m.parentId) : null,
          otherParentId: m.otherParentId ? String(m.otherParentId) : null,
          spouseId: m.spouseId ? String(m.spouseId) : null,
          photos: [],
          memories: [],
          voices: [],
          tributes: []
        }))
      : [];
    return {
      id: 'draft',
      name: String(parsed?.name || 'My Family Tree').slice(0, 100) || 'My Family Tree',
      members
    };
  } catch {
    return { id: 'draft', name: 'My Family Tree', members: [] };
  }
}

export function saveDraft(draft) {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
    name: draft?.name || 'My Family Tree',
    members: draft?.members || []
  }));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export function hasSavedDraft() {
  return loadDraft().members.length > 0;
}

export function signInGate(previewHtml, title, description, options = {}) {
  const action = options.action || 'save-account';
  const btnLabel = options.btnLabel || t('signIn');
  return '<div class="sign-in-gate' + (options.compact ? ' compact' : '') + '">' +
    '<div class="sign-in-gate-preview" aria-hidden="true">' + previewHtml + '</div>' +
    '<div class="sign-in-gate-overlay">' +
      '<div class="sign-in-gate-badge">' + icon('lock', 16) + '<span>' + esc(t('signInRequired')) + '</span></div>' +
      '<h4>' + esc(title) + '</h4>' +
      '<p>' + esc(description) + '</p>' +
      act(action, btnLabel, 'arrow', 'primary') +
    '</div>' +
  '</div>';
}

export function showDraftLimitGate(openSaveAuth) {
  const preview = '<div class="draft-limit-preview">' +
    '<div class="draft-limit-row"><span>5 / 5</span><strong>Guest draft full</strong></div>' +
    '<div class="draft-limit-row"><span>50</span><strong>Free account · 10 photos · Cloud sync</strong></div>' +
    '<div class="draft-limit-row"><span>∞</span><strong>Premium · Unlimited members &amp; trees</strong></div>' +
    '</div>';
  modal('Save your tree to add more members', signInGate(preview,
    'Free guest draft includes up to 5 members',
    'Sign in free to sync your family tree across devices, unlock up to 50 members & 10 photos, and export JPEG posters.',
    { btnLabel: t('saveAndSync'), action: 'save-account' }));
  void openSaveAuth;
}

export function draftSyncSpouse(members, memberId, spouseId) {
  const member = members.find(m => m.id === memberId);
  if (!member) return;
  for (const m of members) {
    if (m.spouseId === memberId && m.id !== spouseId) m.spouseId = null;
  }
  member.spouseId = spouseId || null;
  if (spouseId) {
    for (const m of members) {
      if (m.spouseId === spouseId && m.id !== memberId) m.spouseId = null;
    }
    const spouse = members.find(m => m.id === spouseId);
    if (spouse) spouse.spouseId = memberId;
  }
}

export function draftAttachParent(child, newParentId) {
  if (!child || !newParentId || child.id === newParentId) return;
  if (child.parentId === newParentId || child.otherParentId === newParentId) return;
  if (!child.parentId) child.parentId = newParentId;
  else if (!child.otherParentId) child.otherParentId = newParentId;
  else throw new Error(child.name + ' already has two parents listed.');
}

export function draftSyncChildren(members, memberId, desiredIds, excludeIds = [], removeUnselected = true) {
  const excluded = new Set([memberId, ...excludeIds.filter(Boolean)]);
  const desired = new Set((desiredIds || []).filter(cid => cid && !excluded.has(cid)));
  for (const m of members) {
    if (desired.has(m.id)) {
      draftAttachParent(m, memberId);
    } else if (removeUnselected && (m.parentId === memberId || m.otherParentId === memberId)) {
      if (m.parentId === memberId) {
        m.parentId = m.otherParentId || null;
        m.otherParentId = null;
      } else {
        m.otherParentId = null;
      }
    }
  }
}

export function draftInsertBetween(members, memberId, upperParentId, lowerChildId) {
  const middle = members.find(m => m.id === memberId);
  const child = members.find(m => m.id === lowerChildId);
  if (!middle || !child) throw new Error('Select a valid parent and child to insert between.');
  if (upperParentId && middle.parentId !== upperParentId && middle.otherParentId !== upperParentId) {
    if (!middle.parentId) middle.parentId = upperParentId;
    else if (!middle.otherParentId) middle.otherParentId = upperParentId;
  }
  if (child.parentId === upperParentId) child.parentId = memberId;
  else if (child.otherParentId === upperParentId) child.otherParentId = memberId;
  else if (!child.parentId) child.parentId = memberId;
  else if (!child.otherParentId) child.otherParentId = memberId;
}

export function draftMaybeLinkCoParent(members, newParentId, coParentId) {
  if (!newParentId || !coParentId || newParentId === coParentId) return;
  const p1 = members.find(m => m.id === newParentId);
  const p2 = members.find(m => m.id === coParentId);
  if (!p1 || !p2 || p1.spouseId || p2.spouseId) return;
  if (p1.parentId === coParentId || p1.otherParentId === coParentId || p2.parentId === newParentId || p2.otherParentId === newParentId) return;
  draftSyncSpouse(members, newParentId, coParentId);
}

export async function importDraftIfNeeded() {
  if (!state.user || runtime.importingDraft) return '';
  const draft = loadDraft();
  if (!draft.members.length) return '';
  runtime.importingDraft = true;
  try {
    const { trees } = await api('/api/trees', 'GET', undefined, { silent: true });
    let targetTreeId = '';
    if (trees.length < treeLimit()) {
      const createdTree = await api('/api/trees', 'POST', { name: draft.name || 'My Family Tree' }, { silent: true });
      targetTreeId = createdTree.id;
    } else if (trees.length === 1) {
      const existing = await api('/api/trees/' + trees[0].id, 'GET', undefined, { silent: true });
      if (!existing.members.length) {
        targetTreeId = existing.id;
        if (draft.name && draft.name !== 'My Family Tree' && draft.name !== existing.name) {
          await api('/api/trees/' + existing.id, 'PATCH', { name: draft.name }, { silent: true });
        }
      }
    }
    if (!targetTreeId) {
      toast('Signed in. Your Free plan tree limit is already used, so your local draft was kept.');
      return '';
    }
    const idMap = new Map();
    for (const m of draft.members) {
      const created = await api('/api/trees/' + targetTreeId + '/members', 'POST', {
        name: m.name,
        birth: m.birth || '',
        death: m.death || '',
        gender: m.gender || '',
        address: m.address || '',
        note: m.note || '',
        houseName: m.houseName || '',
        anniversary: m.anniversary || '',
        nakshatra: m.nakshatra || '',
        occupation: m.occupation || '',
        phone: m.phone || ''
      }, { silent: true });
      idMap.set(m.id, created.id);
    }
    for (const m of draft.members) {
      let parentId = m.parentId ? (idMap.get(m.parentId) || '') : '';
      let otherParentId = m.otherParentId ? (idMap.get(m.otherParentId) || '') : '';
      const spouseId = m.spouseId ? (idMap.get(m.spouseId) || '') : '';
      if (!parentId && otherParentId) {
        parentId = otherParentId;
        otherParentId = '';
      }
      if (parentId || otherParentId || spouseId) {
        await api('/api/members/' + idMap.get(m.id), 'PATCH', {
          name: m.name,
          birth: m.birth || '',
          death: m.death || '',
          gender: m.gender || '',
          address: m.address || '',
          note: m.note || '',
          houseName: m.houseName || '',
          anniversary: m.anniversary || '',
          nakshatra: m.nakshatra || '',
          occupation: m.occupation || '',
          phone: m.phone || '',
          parentId,
          otherParentId,
          spouseId
        }, { silent: true });
      }
    }
    clearDraft();
    state.draftMode = false;
    toast('Your draft family tree has been saved to your account!');
    return targetTreeId;
  } catch (error) {
    console.error('Draft import failed:', error);
    toast('Signed in, but could not finish importing your local draft.');
    return '';
  } finally {
    runtime.importingDraft = false;
  }
}
