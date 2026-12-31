import { esc } from '../core/icons.js';
import { t } from '../core/i18n.js';
import { PLAY_STORE_URL, canEditTree, dialog, isAdFree, isPremium, isTreeOwner, state } from '../core/state.js';
import { api, toast } from '../core/api.js';
import { formatShortExpiry } from '../core/format.js';
import { memberMap } from '../core/relations.js';
import { computeSuggestions } from '../core/suggestions.js';
import { act, form, input, modal, uiSelect } from '../core/ui.js';
import { signInGate } from '../core/draft.js';

export function suggestionsModal() {
  const items = computeSuggestions();
  modal('Smart suggestions', items.length
    ? '<p class="modal-intro">Quick ways to enrich and connect your family tree.</p><div class="suggestions-list">' +
      items.map(s => '<div class="suggestion-card"><div><strong>' + esc(s.title) + '</strong><p>' + esc(s.detail) + '</p></div>' +
        act(s.action, s.btn, 'spark', 'outline', s.id) + '</div>').join('') + '</div>'
    : '<p class="modal-intro">Everything looks great! All co-parents are linked and profiles are complete.</p>');
}

export async function collaboratorsModal(openPlans) {
  if (!state.user || !isTreeOwner()) return;
  if (!isPremium()) {
    openPlans();
    toast('Co-Editor & Viewer collaboration requires Premium.');
    return;
  }
  const data = await api('/api/trees/' + state.tree.id + '/collaborators');
  const collabsHtml = data.collaborators.length
    ? data.collaborators.map(c => '<div class="person-row collab-row"><span><strong>' + esc(c.name) + '</strong><small>' + esc(c.email) + ' · ' + esc(c.role) + '</small></span>' +
        act('remove-collab', 'Remove', 'trash', 'danger', c.id) + '</div>').join('')
    : '<p class="modal-intro">No collaborators yet. Invite family members below so they can edit or view this tree.</p>';
  const invitesHtml = data.invites.length
    ? '<section class="profile-section"><h3>Active invite links (' + data.invites.length + ')</h3><div class="modal-list">' +
      data.invites.map(inv => {
        const url = location.origin + '/#invite=' + encodeURIComponent(inv.token);
        return '<div class="invite-row"><div><strong>' + esc(inv.role === 'editor' ? 'Co-Editor' : 'Viewer') + (inv.label ? ' · ' + esc(inv.label) : '') + '</strong>' +
          '<small style="display:block;color:var(--muted)">' + esc(formatShortExpiry(inv.expires)) + '</small>' +
          '<input class="share-url" type="text" readonly value="' + esc(url) + '"></div>' +
          '<div class="form-actions">' + act('copy-text', 'Copy link', 'share', 'outline', url) + act('revoke-invite', 'Revoke', 'trash', 'danger', inv.token) + '</div></div>';
      }).join('') + '</div></section>'
    : '';
  const invExpiryOpts = [
    { value: '7', label: '7 days' },
    { value: '14', label: '14 days (Recommended)' },
    { value: '30', label: '30 days' }
  ];
  modal('Family collaborators', '<p class="modal-intro">Invite a spouse, sibling, or cousin as a <strong>Co-Editor</strong> to add relatives together, or as a <strong>Viewer</strong>.</p>' +
    form('create-invite', state.tree.id,
      '<div class="form-pair"><label>Role' + uiSelect('role', [{ value: 'editor', label: 'Co-Editor (can add & edit)' }, { value: 'viewer', label: 'Viewer (read-only)' }], 'editor', { searchable: false }) + '</label>' +
      '<label>Link expiry' + uiSelect('expiresInDays', invExpiryOpts, '14', { searchable: false }) + '</label></div>' +
      input('Label (optional)', 'label', '', { max: 80, placeholder: 'e.g. For Cousins' }),
      'Create invite link') +
    '<section class="profile-section"><h3>Current members with access</h3><div class="modal-list">' + collabsHtml + '</div></section>' +
    invitesHtml);
}

export async function claimsReviewModal() {
  if (!state.user || !isTreeOwner()) return;
  const { claims } = await api('/api/trees/' + state.tree.id + '/claims');
  modal('Pending profile updates', claims.length
    ? '<p class="modal-intro">Review updates submitted by relatives via Invite-to-update links.</p><div class="claims-list">' +
      claims.map(c => {
        const summary = Object.entries(c.fields || {}).filter(([, v]) => v).map(([k, v]) => k + ': ' + v).join(' · ');
        return '<div class="claim-review-card"><strong>' + esc(c.currentName) + '</strong>' +
          '<small>Submitted by ' + esc(c.submittedBy) + (c.hasPhoto ? ' · Includes new photo' : '') + '</small>' +
          '<p>' + esc(summary || 'No text changes') + '</p>' +
          '<div class="form-actions">' + act('approve-claim', 'Approve & publish', 'check', 'primary', c.id) + act('reject-claim', 'Reject', 'close', 'danger', c.id) + '</div></div>';
      }).join('') + '</div>'
    : '<p class="modal-intro">No pending relative updates to review.</p>');
}

export async function mergeTreeModal(openPlans) {
  if (!state.user || !canEditTree()) return;
  if (!isPremium()) {
    openPlans();
    toast('Tree Merging requires Premium.');
    return;
  }
  const others = (state.trees || []).filter(tr => tr.id !== state.tree?.id);
  if (!others.length) { toast('Create or join a second tree first to merge branches.'); return; }
  const sourceItems = others.map(tr => ({ value: tr.id, label: tr.name }));
  const targetMembers = [{ value: '', label: 'None (keep as separate root branch)' }, ...(state.tree?.members || []).map(m => ({ value: m.id, label: m.name }))];
  const relItems = [
    { value: 'spouse', label: 'Spouse of target member' },
    { value: 'parent', label: 'Parent of target member' },
    { value: 'child', label: 'Child of target member' }
  ];
  modal('Merge another tree', '<p class="modal-intro">Copy all members and relationships from another tree into <strong>' + esc(state.tree.name) + '</strong> without re-entering anyone.</p>' +
    '<div class="merge-warning-box"><strong>Important before merging:</strong><ul>' +
    '<li>All members and parent/spouse links from the source tree are copied into <strong>' + esc(state.tree.name) + '</strong>.</li>' +
    '<li>Photos, memory albums, and voice stories stay in the original source tree.</li>' +
    '<li><strong>This merge cannot be undone automatically</strong> — double-check both trees before proceeding.</li></ul></div>' +
    form('merge-tree', state.tree.id,
      '<label>Source tree to import from' + uiSelect('sourceTreeId', sourceItems, others[0].id, { id: 'merge-src-tree' }) + '</label>' +
      '<label>Person in source tree to link (optional)' + uiSelect('bridgeSourceMemberId', [{ value: '', label: 'Loading members…' }], '', { id: 'merge-src-member' }) + '</label>' +
      '<label>Connect to member in this tree' + uiSelect('bridgeTargetMemberId', targetMembers, '', { id: 'merge-dst-member' }) + '</label>' +
      '<label>Relationship' + uiSelect('relation', relItems, 'spouse', { searchable: false }) + '</label>' +
      '<label class="rel-check-row"><input type="checkbox" name="confirmMerge" value="1" required><span>I understand this copies all members and cannot be undone automatically.</span></label>',
      'Merge into this tree'));
  const loadSourceMembers = async srcId => {
    const src = await api('/api/trees/' + srcId, 'GET', undefined, { silent: true });
    const wrap = dialog.querySelector('#merge-src-member')?.closest('.ui-select');
    if (!wrap) return;
    const opts = [{ value: '', label: 'None (keep separate)' }, ...src.members.map(m => ({ value: m.id, label: m.name }))];
    wrap.outerHTML = uiSelect('bridgeSourceMemberId', opts, '', { id: 'merge-src-member' });
  };
  loadSourceMembers(others[0].id).catch(() => {});
  dialog.querySelector('#merge-src-tree')?.addEventListener('change', e => loadSourceMembers(e.target.value).catch(() => {}));
}

export async function inviteLandingModal(token, loadAccount) {
  const info = await api('/api/invite/' + encodeURIComponent(token));
  if (!state.user) {
    sessionStorage.setItem('kinfolk_pending_invite', token);
    modal('Family tree invitation', '<p class="modal-intro"><strong>' + esc(info.ownerName) + '</strong> invited you as a <strong>' +
      esc(info.role === 'editor' ? 'Co-Editor' : 'Viewer') + '</strong> to <strong>' + esc(info.treeName) + '</strong>.</p>' +
      '<div class="form-actions">' + act('otp-name', 'Sign up / Sign in to join', 'arrow', 'primary') + act('login', t('signIn'), '', 'outline') + '</div>');
    return;
  }
  const accepted = await api('/api/invite/' + encodeURIComponent(token) + '/accept', 'POST');
  sessionStorage.removeItem('kinfolk_pending_invite');
  await loadAccount(accepted.treeId);
  toast('Joined ' + info.treeName + ' as ' + accepted.role + '!');
}

export async function claimLandingModal(token) {
  const data = await api('/api/claim/' + encodeURIComponent(token));
  const m = data.member;
  const genderItems = [{ value: '', label: t('unspecified') }, { value: 'male', label: t('male') }, { value: 'female', label: t('female') }, { value: 'other', label: t('other') }];
  modal('Update your profile · ' + data.treeName, '<p class="modal-intro">Fill in or update your own details below. The family tree owner will review and publish your update.</p>' +
    form('claim-submit', token,
      input(t('fullName'), 'name', m.name, { max: 120, required: true }) +
      '<div class="form-pair">' + input(t('birthDate'), 'birth', m.birth, { type: 'date' }) +
      '<label>' + t('gender') + uiSelect('gender', genderItems, m.gender || '') + '</label></div>' +
      '<div class="form-pair">' + input(t('anniversaryLabel'), 'anniversary', m.anniversary, { type: 'date' }) +
      input(t('nakshatraLabel'), 'nakshatra', m.nakshatra, { max: 60 }) + '</div>' +
      '<div class="form-pair">' + input(t('houseNameLabel'), 'houseName', m.houseName, { max: 120 }) +
      input(t('occupationLabel'), 'occupation', m.occupation, { max: 100 }) + '</div>' +
      '<div class="form-pair">' + input(t('phoneLabel'), 'phone', m.phone, { type: 'tel', max: 40 }) +
      input(t('addressLabel'), 'address', m.address, { max: 500 }) + '</div>' +
      '<label>Profile photo (optional · JPG, PNG, or WebP · Max 2 MB)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/*"></label>' +
      '<label>' + t('notesLabel') + '<textarea name="note" maxlength="3000" rows="3">' + esc(m.note) + '</textarea></label>',
      'Submit profile update'));
}

export function shareTreeModal(openPlans) {
  if (!state.user) {
    const preview = '<div class="share-box"><p class="modal-intro">Anyone with this link can view your family tree in read-only mode (private addresses and notes stay hidden).</p>' +
      '<input class="share-url" type="text" readonly tabindex="-1" value="https://aalayam.midhunmoorthiyedam.in/#share=••••••">' +
      '<div class="form-actions"><span class="button primary">Create read-only link</span></div></div>';
    modal('Share family tree', signInGate(preview,
      'Sign in to share your family tree',
      'Generate a private read-only link so parents and relatives can explore without signing up.',
      { btnLabel: 'Sign in to share' }));
    return;
  }
  if (!isPremium()) {
    openPlans();
    toast('Read-only family share links require Premium.');
    return;
  }
  const token = state.tree?.shareToken;
  const shareExpires = state.tree?.shareExpires || null;
  const isExpired = Boolean(shareExpires && Number(shareExpires) < Date.now());
  const shareUrl = token && !isExpired ? location.origin + '/#share=' + encodeURIComponent(token) : '';
  const expiryItems = [
    { value: '7', label: '7 days' },
    { value: '30', label: '30 days (Recommended)' },
    { value: '90', label: '90 days' },
    { value: '0', label: 'No expiry' }
  ];
  modal('Share family tree', '<div class="share-box"><p class="modal-intro">Create a private read-only link (exact birth/anniversary dates, addresses, phones, occupations, personal notes, and poster/card downloads stay hidden or disabled for privacy). You can revoke it anytime.</p>' +
    (shareUrl
      ? '<input class="share-url" type="text" readonly value="' + esc(shareUrl) + '">' +
        '<small class="field-note">' + esc(formatShortExpiry(shareExpires)) + '</small>' +
        '<div class="form-actions">' + act('copy-share', 'Copy link', 'share', 'primary') + act('revoke-share', 'Revoke link', 'trash', 'danger') + '</div>'
      : '<label>Link expiry' + uiSelect('', expiryItems, '30', { id: 'share-expiry-sel', searchable: false }) + '</label>' +
        '<div class="form-actions">' + act('generate-share', 'Create read-only link', 'share', 'primary') + '</div>') + '</div>');
}

export async function inviteToUpdateModal(memberId, openPlans) {
  if (state.user && !isAdFree()) {
    openPlans();
    toast('Invite to update links require Heritage Pack or Premium.');
    return;
  }
  const member = memberMap().get(memberId);
  if (!member) return;
  const { links = [] } = await api('/api/members/' + encodeURIComponent(memberId) + '/claim-links');
  const expiryItems = [
    { value: '7', label: '7 days' },
    { value: '14', label: '14 days (Recommended)' },
    { value: '30', label: '30 days' }
  ];
  const linksHtml = links.length
    ? '<section class="profile-section"><h3>Active update links (' + links.length + ')</h3><div class="modal-list">' +
      links.map(lk => {
        const url = location.origin + '/#claim=' + encodeURIComponent(lk.token);
        const waText = 'Hi! Please update your profile on our Aalayam family tree here: ' + url + '\n\nApp on Google Play: ' + PLAY_STORE_URL;
        return '<div class="invite-row"><div><strong>One-time link</strong><small style="display:block;color:var(--muted)">' + esc(formatShortExpiry(lk.expires)) + '</small>' +
          '<input class="share-url" type="text" readonly value="' + esc(url) + '"></div>' +
          '<div class="form-actions">' +
            act('copy-text', 'Copy', 'share', 'outline', url) +
            '<a class="button outline" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">WhatsApp</a>' +
            act('revoke-claim-link', 'Revoke', 'trash', 'danger', memberId + ':' + lk.token) +
          '</div></div>';
      }).join('') + '</div></section>'
    : '<p class="modal-intro" style="margin-top:8px">No active update links for ' + esc(member.name) + '. Create one explicitly below when ready.</p>';
  modal('Invite to update · ' + member.name,
    '<p class="modal-intro">Generate a private one-time link for <strong>' + esc(member.name) + '</strong> to submit their birthday, contact, cultural details, and photo for your approval.</p>' +
    '<div class="form-pair" style="align-items:end">' +
      '<label>Link expiry' + uiSelect('', expiryItems, '14', { id: 'claim-expiry-sel', searchable: false }) + '</label>' +
      act('create-claim-link', 'Create update link', 'link', 'primary', memberId) +
    '</div>' +
    linksHtml +
    '<div class="form-actions">' + act('member', 'Back to profile', 'users', 'outline', memberId) + '</div>');
}

export async function manageActiveLinksModal() {
  if (!state.user || !state.tree?.id || !isTreeOwner()) {
    toast('Open a tree you own to manage active links.');
    return;
  }
  const data = await api('/api/trees/' + encodeURIComponent(state.tree.id) + '/links');
  const shareUrl = data.share ? (location.origin + '/#share=' + encodeURIComponent(data.share.token)) : '';
  const shareSection = '<section class="settings-card"><h3>Read-only share link</h3>' +
    (data.share
      ? '<input class="share-url" type="text" readonly value="' + esc(shareUrl) + '">' +
        '<small class="field-note">' + esc(formatShortExpiry(data.share.expires)) + '</small>' +
        '<div class="form-actions">' + act('copy-text', 'Copy link', 'share', 'outline', shareUrl) + act('revoke-share-from-links', 'Revoke link', 'trash', 'danger') + '</div>'
      : '<p class="modal-intro" style="margin:0">No active read-only share link.</p>' +
        (isPremium() ? '<div class="form-actions">' + act('share-tree', 'Manage share link', 'share', 'outline') + '</div>' : '')) +
    '</section>';
  const invitesSection = '<section class="settings-card"><h3>Collaborator invite links (' + (data.invites?.length || 0) + ')</h3>' +
    (data.invites?.length
      ? '<div class="modal-list">' + data.invites.map(inv => {
          const u = location.origin + '/#invite=' + encodeURIComponent(inv.token);
          return '<div class="invite-row"><div><strong>' + esc(inv.role === 'editor' ? 'Co-Editor' : 'Viewer') + (inv.label ? ' · ' + esc(inv.label) : '') + '</strong>' +
            '<small style="display:block;color:var(--muted)">' + esc(formatShortExpiry(inv.expires)) + '</small>' +
            '<input class="share-url" type="text" readonly value="' + esc(u) + '"></div>' +
            '<div class="form-actions">' + act('copy-text', 'Copy', 'share', 'outline', u) + act('revoke-invite-from-links', 'Revoke', 'trash', 'danger', inv.token) + '</div></div>';
        }).join('') + '</div>'
      : '<p class="modal-intro" style="margin:0">No active collaborator invite links.</p>') +
    '</section>';
  const claimSection = '<section class="settings-card"><h3>Invite-to-update profile links (' + (data.claimLinks?.length || 0) + ')</h3>' +
    (data.claimLinks?.length
      ? '<div class="modal-list">' + data.claimLinks.map(c => {
          const u = location.origin + '/#claim=' + encodeURIComponent(c.token);
          return '<div class="invite-row"><div><strong>' + esc(c.memberName || 'Member') + '</strong>' +
            '<small style="display:block;color:var(--muted)">' + esc(formatShortExpiry(c.expires)) + '</small>' +
            '<input class="share-url" type="text" readonly value="' + esc(u) + '"></div>' +
            '<div class="form-actions">' + act('copy-text', 'Copy', 'share', 'outline', u) + act('revoke-claim-from-links', 'Revoke', 'trash', 'danger', c.token) + '</div></div>';
        }).join('') + '</div>'
      : '<p class="modal-intro" style="margin:0">No active Invite-to-update links. Open any member profile to create one explicitly.</p>') +
    '</section>';
  modal('Active links · ' + state.tree.name, '<div class="settings-grid">' + shareSection + invitesSection + claimSection + '</div>' +
    '<div class="form-actions">' + act('settings', 'Back to settings', '', 'outline') + '</div>');
}
