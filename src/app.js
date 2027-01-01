import { esc, icon } from './core/icons.js';
import { applyLangSetting, ensureLang, getLang, t } from './core/i18n.js';
import {
  DRAFT_MEMBER_LIMIT,
  MAX_PHOTO_BYTES,
  activeMeId,
  croppedPhotoMap,
  demo,
  dialog,
  isDraft,
  isNativeApp,
  reducedMotion,
  runtime,
  state
} from './core/state.js';
import {
  api,
  applyTheme,
  initTheme,
  setNativeSessionToken,
  syncViewport,
  toast
} from './core/api.js';
import { maybeShowInterstitial, syncAds, syncDockedBannerClasses } from './core/ads.js';
import { inferAudioMime } from './core/format.js';
import { ancestorsOfMap, memberMap } from './core/relations.js';
import {
  clearDraft,
  draftAttachParent,
  draftInsertBetween,
  draftMaybeLinkCoParent,
  draftSyncChildren,
  draftSyncSpouse,
  loadDraft,
  saveDraft,
  showDraftLimitGate
} from './core/draft.js';
import {
  act,
  closeDialog,
  closeSelects,
  form,
  input,
  modal,
  showSplash,
  uiSelect
} from './core/ui.js';
import {
  aboutDialog,
  androidAppDialog,
  contactDialog,
  featureDetailModal,
  landingView
} from './views/landing.js';
import {
  drawConnectors,
  drawTree,
  enterDraftMode,
  fitTree,
  forest,
  layout,
  renderContent,
  reveal,
  setTreeZoom
} from './views/tree.js';
import {
  authDialog,
  confirmDelete,
  findMembers,
  install,
  loadAccount,
  loadTree,
  memberDialog,
  memberForm,
  openSaveAuth,
  showPhoto,
  showSettings,
  startOtpCooldown,
  supportDialog,
  treeForm,
  treeList,
  updateEditHeroLive,
  updateSearch
} from './views/modals.js';

const loadBilling = () => import('./features/billing.js');
const loadPoster = () => import('./features/poster.js');
const loadMilestones = () => import('./features/milestones.js');
const loadSharing = () => import('./features/sharing.js');
const loadRelationFinder = () => import('./features/relation-finder.js');
const loadCropper = () => import('./features/cropper.js');
const loadDateWheel = () => import('./features/date-wheel.js');

let dateWheelMod = null;
async function getDateWheel() {
  if (!dateWheelMod) dateWheelMod = await loadDateWheel();
  return dateWheelMod;
}

const openPlans = async () => (await loadBilling()).plans();

document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement && event.target.closest('.avatar')) event.target.hidden = true;
}, true);

function returnToProfileIfPending() {
  const ret = runtime.profileReturn;
  if (!ret?.id || !memberMap().has(ret.id)) {
    runtime.profileReturn = null;
    return false;
  }
  runtime.profileReturn = null;
  memberDialog(ret.id, ret.tab || 'overview');
  return true;
}

dialog.addEventListener('cancel', event => {
  if (document.querySelector('.ui-select.open, .ui-date.open')) {
    event.preventDefault();
    const openTrigger = document.querySelector('.ui-select.open .ui-select-trigger, .ui-date.open .ui-date-trigger');
    closeSelects();
    openTrigger?.focus({ preventScroll: true });
    return;
  }
  if (runtime.profileReturn && memberMap().has(runtime.profileReturn.id)) {
    event.preventDefault();
    returnToProfileIfPending();
    return;
  }
  if (runtime.activeOriginCard && dialog.classList.contains('feature-modal')) {
    event.preventDefault();
    closeDialog();
  }
});

const isMobilePopupMode = () => isNativeApp() || window.innerWidth <= 900 || Boolean(window.matchMedia?.('(pointer: coarse)').matches);
const isEditableFocused = () => Boolean(document.activeElement?.matches?.('input:not([type="file"]):not([type="hidden"]), textarea, select'));
let backdropDismissedKeyboardAt = 0;

dialog.addEventListener('pointerdown', event => {
  if (event.target !== dialog || !dialog.open) return;
  if (document.body.classList.contains('keyboard-open') || isEditableFocused()) {
    backdropDismissedKeyboardAt = Date.now();
    if (isEditableFocused()) document.activeElement.blur();
    setTimeout(syncViewport, 50);
  }
});

dialog.addEventListener('click', event => {
  if (event.target === dialog && dialog.open) {
    if (document.querySelector('.ui-select.open, .ui-date.open')) {
      closeSelects();
      return;
    }
    const recentlyDismissedKeyboard = Date.now() - backdropDismissedKeyboardAt < 600;
    if (isMobilePopupMode() || recentlyDismissedKeyboard || document.body.classList.contains('keyboard-open') || isEditableFocused()) {
      backdropDismissedKeyboardAt = 0;
      if (isEditableFocused()) {
        document.activeElement.blur();
        setTimeout(syncViewport, 50);
      }
      return;
    }
    closeDialog();
  }
});

dialog.addEventListener('scroll', () => {
  if (document.querySelector('.ui-select.open, .ui-date.open')) closeSelects();
}, { passive: true });

dialog.addEventListener('close', () => {
  runtime.profileReturn = null;
  runtime.profileMemberId = null;
  if (runtime.activeOriginCard) { runtime.activeOriginCard.style.opacity = ''; runtime.activeOriginCard = null; }
  const toastBox = document.querySelector('#toast');
  if (toastBox && toastBox.parentElement === dialog) document.body.appendChild(toastBox);
  if (runtime.activeRecorder && runtime.activeRecorder.state === 'recording') { try { runtime.activeRecorder.stop(); } catch {} }
  clearInterval(runtime.recordTimer);
  runtime.recordTimer = null;
  if (runtime.dialogReturn?.isConnected) runtime.dialogReturn.focus({ preventScroll: true });
  syncAds();
});

const actions = {
  view(button) { state.view = button.dataset.id; layout(); document.querySelector('h1').setAttribute('tabindex', '-1'); document.querySelector('h1').focus(); },
  menu(button) {
    const open = document.querySelector('.sidebar').classList.toggle('mobile-open');
    button.setAttribute('aria-expanded', String(open));
    syncAds();
  },
  async 'set-lang'(button) {
    const next = button.dataset.id;
    if (!(await applyLangSetting(next))) return;
    layout();
    if (window.Capacitor?.getPlatform?.() === 'android' && window.Capacitor?.Plugins?.PlayBilling && state.user && state.playBilling?.enabled && !runtime.playRestoreRan) {
      runtime.playRestoreRan = true;
      loadBilling().then(m => m.restorePlayPurchases(true)).catch(() => {});
    }
    const authForm = dialog.open && dialog.querySelector('[data-form^="auth-"]');
    if (authForm) {
      const formMode = authForm.dataset.form.slice(5);
      if (formMode === 'otp-send') authDialog(state.otpPending?.signup ? 'otp-email' : 'otp', '', { signup: Boolean(state.otpPending?.signup) });
      else authDialog(formMode);
    }
    else if (dialog.open && dialog.querySelector('.settings-grid')) showSettings();
    toast(next === 'ml' ? 'ഭാഷ: മലയാളം' : next === 'hi' ? 'भाषा: हिन्दी' : 'Language: English');
  },
  'auth-tab'(button) { state.authTab = button.dataset.id; layout(); },
  'preview-demo'() { state.previewDemo = true; layout(); },
  'android-app': androidAppDialog,
  about: aboutDialog,
  contact: contactDialog,
  'google-login'() {
    if (!state.googleEnabled) {
      toast('Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable Google sign-in.');
      return;
    }
    location.assign(apiBaseUrl() + '/api/auth/google');
  },
  'clear-search'() { state.query = ''; renderContent(); document.querySelector('#members-search-input')?.focus(); },
  roots() {
    const vp = document.querySelector('.tree-viewport');
    if (vp) vp.scrollTo({ left: (vp.scrollWidth - vp.clientWidth) / 2, top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  },
  'toggle-pw'(button) {
    const inp = button.closest('.pw-wrap')?.querySelector('input');
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    button.textContent = show ? 'Hide' : 'Show';
  },
  'set-theme'(button) {
    applyTheme(button.dataset.id === 'dark' ? 'dark' : 'light');
    layout();
    if (dialog.open && dialog.querySelector('.settings-grid')) showSettings();
  },
  theme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    layout();
    if (dialog.open && dialog.querySelector('.settings-grid')) showSettings();
  },
  login() { authDialog(state.emailEnabled ? 'otp' : 'login', '', { signup: false }); },
  register() { enterDraftMode(); },
  'save-account'() { openSaveAuth(); },
  'draft-photo-gate'() { openSaveAuth('Sign in to upload and save family profile photos.'); },
  'password-login'() { authDialog('login'); },
  'password-register'() { authDialog('register'); },
  'otp-name'() { authDialog('otp-name'); },
  'otp-email'() { authDialog('otp-email'); },
  otp() { authDialog('otp', '', { signup: false }); },
  'otp-change'() { authDialog(state.otpPending?.signup ? 'otp-email' : 'otp', '', { signup: Boolean(state.otpPending?.signup) }); },
  async 'resend-otp'(button) {
    if (!state.otpPending?.email || button.disabled) return;
    const message = dialog.querySelector('.form-message');
    button.disabled = true;
    try {
      const result = await api('/api/auth/otp-send', 'POST', { email: state.otpPending.email, name: state.otpPending.name || '' });
      state.otpPending.cooldownUntil = Date.now() + (result.cooldownSeconds || 45) * 1000;
      startOtpCooldown();
      if (message) { message.classList.add('is-success'); message.textContent = result.message; }
      toast('New code sent.');
    } catch (error) {
      startOtpCooldown();
      if (message) { message.classList.remove('is-success'); message.textContent = error.message; }
      else toast(error.message);
    }
  },
  forgot() { authDialog('forgot'); },
  resend() { authDialog('resend'); },
  settings: showSettings,
  'support-form': supportDialog,
  'feature-info'(button) { featureDetailModal(button.dataset.id, button); },
  plans: openPlans,
  install,
  'dismiss-dialog': closeDialog,
  'modal-back'() { if (!returnToProfileIfPending()) closeDialog(); },
  close() { if (!returnToProfileIfPending()) closeDialog(); },
  search: findMembers,
  trees: treeList,
  'new-tree'() {
    if (isDraft()) return treeForm(false);
    if (state.user && state.trees.length >= treeLimitCopy()) {
      const cap = treeLimitCopy();
      openPlans();
      toast('Your ' + (state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan') + ' allows up to ' + cap + (cap === 1 ? ' family tree.' : ' family trees.') + ' Upgrade to create more.');
      return;
    }
    treeForm(false);
  },
  'rename-tree'() { treeForm(true); },
  'tree-options'() {
    const owner = Boolean(isDraft() || (state.user && !state.sharedMode && (state.tree?.role || 'owner') === 'owner'));
    const editable = Boolean(isDraft() || (state.user && !state.sharedMode && state.tree?.role !== 'viewer'));
    const tools = act('find-relation', 'Relationship finder', 'search', 'outline') +
      act('tree-mode', 'Family timeline', 'clock', 'outline', 'timeline') +
      act('suggestions', 'Smart suggestions', 'spark', 'outline') +
      (!state.sharedMode ? act('milestones', 'Birthdays & milestones', 'calendar', 'outline') : '') +
      (!state.sharedMode ? act('print-tree', 'PNG/JPEG poster', 'print', 'outline') : '') +
      ((state.user || isDraft()) && !state.sharedMode && owner ? act('share-tree', 'Share read-only link', 'share', 'outline') : '') +
      (state.user && !state.sharedMode && owner ? act('manage-collabs', 'Invite collaborators', 'users', 'outline') : '') +
      (state.user && !state.sharedMode && owner ? act('review-claims', 'Pending updates' + (state.tree?.pendingClaimsCount ? ' (' + state.tree.pendingClaimsCount + ')' : ''), 'check', 'outline') : '') +
      (state.user && !state.sharedMode && editable && (state.trees?.length || 0) > 1 ? act('merge-tree', 'Merge another tree', 'merge', 'outline') : '');
    modal('Tree options', '<div class="form-actions">' + tools +
      (state.user && !state.sharedMode
        ? (owner ? act('rename-tree', 'Rename tree', 'pencil', 'outline') + act('confirm-tree', 'Delete tree', 'trash', 'danger', state.tree.id) : '')
        : isDraft()
          ? act('rename-tree', 'Rename tree', 'pencil', 'outline') + act('save-account', t('saveAndSync'), 'arrow', 'primary') + act('confirm-tree', 'Clear draft', 'trash', 'danger', state.tree.id)
          : act('register', 'Start your own tree', 'plus', 'primary')) + '</div>');
  },
  'tree-mode'(button) {
    const mode = button.dataset.id || 'tree';
    if (state.user && (mode === 'fan' || mode === 'map') && !['pack', 'premium'].includes(state.user?.plan)) {
      openPlans();
      toast('Fan Chart & Family Map views require Heritage Pack or Premium.');
      return;
    }
    closeSelects();
    if (dialog.open) dialog.close();
    const prevMode = state.treeMode;
    state.treeMode = mode;
    try {
      drawTree();
    } catch (error) {
      console.error('View mode render error:', error);
      state.treeMode = prevMode;
      toast('Could not render this view: ' + (error?.message || 'unexpected data error'));
      try { drawTree(); } catch {}
    }
  },
  'swap-relation-people'() {
    const aInput = dialog.querySelector('#rel-person-a');
    const bInput = dialog.querySelector('#rel-person-b');
    if (!aInput || !bInput) return;
    const aWrap = aInput.closest('.ui-select');
    const bWrap = bInput.closest('.ui-select');
    const oldA = aInput.value;
    const oldB = bInput.value;
    const oldALabel = aWrap?.querySelector('.ui-select-trigger span')?.textContent || '';
    const oldBLabel = bWrap?.querySelector('.ui-select-trigger span')?.textContent || '';
    aInput.value = oldB;
    bInput.value = oldA;
    if (aWrap?.querySelector('.ui-select-trigger span')) aWrap.querySelector('.ui-select-trigger span').textContent = oldBLabel;
    if (bWrap?.querySelector('.ui-select-trigger span')) bWrap.querySelector('.ui-select-trigger span').textContent = oldALabel;
    aInput.dispatchEvent(new Event('change', { bubbles: true }));
  },
  'timeline-filter'(button) {
    state.timelineFilter = button.dataset.id || 'all';
    drawTree();
  },
  'timeline-sort'() {
    state.timelineOrder = state.timelineOrder === 'desc' ? 'asc' : 'desc';
    drawTree();
  },
  async suggestions() { (await loadSharing()).suggestionsModal(); },
  'pick-me-prompt'() {
    const members = state.tree?.members || [];
    if (!members.length) return;
    modal('Who are you in this tree?', '<p class="modal-intro">Choose your profile so every card shows your exact relationship.</p><div class="modal-list">' +
      members.map(m => '<button type="button" class="person-row" data-action="set-me" data-id="' + esc(m.id) + '">' +
        '<span><strong>' + esc(m.name) + '</strong></span>' + icon('chevron', 16) + '</button>').join('') + '</div>');
  },
  async 'set-me'(button) {
    const id = button.dataset.id;
    const nextId = activeMeId() === id ? null : id;
    if (state.user && !state.sharedMode) {
      await api('/api/trees/' + state.tree.id + '/me', 'PATCH', { memberId: nextId || '' });
      state.tree.meMemberId = nextId;
    } else {
      const key = 'kinfolk_me_' + (state.tree?.id || 'demo');
      if (nextId) localStorage.setItem(key, nextId);
      else localStorage.removeItem(key);
    }
    if (dialog.open) dialog.close();
    layout();
    toast(nextId ? 'Relationship perspective updated!' : 'Perspective cleared.');
  },
  'focus-pedigree'(button) {
    state.focusMemberId = button.dataset.id;
    state.treeMode = 'pedigree';
    if (dialog.open) dialog.close();
    layout();
  },
  async 'fix-spouse'(button) {
    const [aId, bId] = String(button.dataset.id || '').split(':');
    const map = memberMap();
    const a = map.get(aId);
    const b = map.get(bId);
    if (!a || !b) return;
    if (isDraft()) {
      const draft = loadDraft();
      draftSyncSpouse(draft.members, aId, bId);
      saveDraft(draft);
      state.tree = loadDraft();
    } else {
      await api('/api/members/' + aId, 'PATCH', { ...a, spouseId: bId });
      await loadTree(state.tree.id);
    }
    (await loadSharing()).suggestionsModal();
    toast(a.name + ' & ' + b.name + ' linked as spouses.');
  },
  async 'milestone-card'(button) { await (await loadMilestones()).milestoneCardModal(button.dataset.id); },
  async 'share-wa-card'(button) { await (await loadMilestones()).shareWaCard(button.dataset.id); },
  async 'poster-download'() { await (await loadPoster()).downloadPoster(); },
  async 'poster-print'() { await (await loadPoster()).printPosterSheet(); },
  async 'poster-share'() { await (await loadPoster()).sharePoster(); },
  async 'manage-collabs'() { await (await loadSharing()).collaboratorsModal(openPlans); },
  async 'review-claims'() { await (await loadSharing()).claimsReviewModal(); },
  async 'merge-tree'() { await (await loadSharing()).mergeTreeModal(openPlans); },
  async 'copy-text'(button) {
    await navigator.clipboard?.writeText(button.dataset.id || '').catch(() => {});
    toast('Copied to clipboard.');
  },
  async 'revoke-invite'(button) {
    await api('/api/trees/' + state.tree.id + '/invites/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await (await loadSharing()).collaboratorsModal(openPlans);
    toast('Invite link revoked.');
  },
  async 'remove-collab'(button) {
    await api('/api/trees/' + state.tree.id + '/collaborators/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await (await loadSharing()).collaboratorsModal(openPlans);
    toast('Collaborator removed.');
  },
  async 'claim-link'(button) { await (await loadSharing()).inviteToUpdateModal(button.dataset.id, openPlans); },
  async 'create-claim-link'(button) {
    const memberId = button.dataset.id;
    const days = Number(dialog.querySelector('#claim-expiry-sel')?.value || 14);
    await api('/api/members/' + encodeURIComponent(memberId) + '/claim-link', 'POST', { expiresInDays: days });
    await (await loadSharing()).inviteToUpdateModal(memberId, openPlans);
    toast('Update link created.');
  },
  async 'revoke-claim-link'(button) {
    const [memberId, token] = String(button.dataset.id || '').split(':');
    await api('/api/trees/' + encodeURIComponent(state.tree.id) + '/claim-links/' + encodeURIComponent(token), 'DELETE');
    await (await loadSharing()).inviteToUpdateModal(memberId, openPlans);
    toast('Update link revoked.');
  },
  async 'manage-links'() { await (await loadSharing()).manageActiveLinksModal(); },
  async 'revoke-share-from-links'() {
    await api('/api/trees/' + state.tree.id + '/share', 'DELETE');
    state.tree.shareToken = null;
    state.tree.shareExpires = null;
    await (await loadSharing()).manageActiveLinksModal();
    toast('Share link revoked.');
  },
  async 'revoke-invite-from-links'(button) {
    await api('/api/trees/' + state.tree.id + '/invites/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await (await loadSharing()).manageActiveLinksModal();
    toast('Invite link revoked.');
  },
  async 'revoke-claim-from-links'(button) {
    await api('/api/trees/' + state.tree.id + '/claim-links/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await (await loadSharing()).manageActiveLinksModal();
    toast('Update link revoked.');
  },
  async 'approve-claim'(button) {
    await api('/api/claims/' + button.dataset.id + '/resolve', 'POST', { action: 'approve' });
    await loadTree(state.tree.id);
    await (await loadSharing()).claimsReviewModal();
    toast('Profile update published.');
  },
  async 'reject-claim'(button) {
    await api('/api/claims/' + button.dataset.id + '/resolve', 'POST', { action: 'reject' });
    await loadTree(state.tree.id);
    await (await loadSharing()).claimsReviewModal();
    toast('Update dismissed.');
  },
  'view-memory'(button) {
    const [memberId, memId] = button.dataset.id.split(':');
    const member = memberMap().get(memberId);
    const mem = member?.memories?.find(m => m.id === memId);
    if (!mem) return;
    const rawUrl = mem.url;
    const src = typeof rawUrl === 'string' && rawUrl.startsWith('/api/') ? apiBaseUrl() + rawUrl : rawUrl || '';
    modal(member.name + (mem.year ? ' · ' + mem.year : ''), '<img class="photo-large" src="' + esc(src) + '" alt="' + esc(mem.caption || member.name) + '">' +
      (mem.caption ? '<p class="modal-intro" style="margin-top:10px">' + esc(mem.caption) + '</p>' : '') +
      '<div class="form-actions">' + act('member', 'Back to profile', 'users', 'outline', memberId) + '</div>');
  },
  async 'delete-memory'(button) {
    const [memberId, memId] = button.dataset.id.split(':');
    await api('/api/memories/' + memId, 'DELETE');
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Memory removed.');
  },
  async 'delete-voice'(button) {
    const [memberId, voiceId] = button.dataset.id.split(':');
    await api('/api/voices/' + voiceId, 'DELETE');
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Voice story removed.');
  },
  'edit-voice'(button) {
    const [memberId, voiceId] = button.dataset.id.split(':');
    const member = memberMap().get(memberId);
    const voice = member?.voices?.find(v => v.id === voiceId);
    if (!voice) return;
    const langMatch = /\s*\[(English|Malayalam|Hindi|Other)\]\s*$/i.exec(voice.title || '');
    const baseTitle = langMatch ? voice.title.slice(0, langMatch.index).trim() : (voice.title || '');
    const curLang = langMatch ? langMatch[1] : 'English';
    modal('Edit voice story', form('edit-voice', memberId + ':' + voiceId,
      '<div class="form-pair">' +
        input('Story title', 'title', baseTitle, { max: 100, required: true }) +
        '<label>Language' + uiSelect('lang', [{ value: 'English', label: 'English' }, { value: 'Malayalam', label: 'മലയാളം (Malayalam)' }, { value: 'Hindi', label: 'हिन्दी (Hindi)' }, { value: 'Other', label: 'Other language' }], curLang, { searchable: false }) + '</label>' +
      '</div>' +
      '<label>Transcript or translation notes (optional)<textarea name="transcript" maxlength="2000" rows="3" placeholder="Optional transcript or notes…">' + esc(voice.transcript || '') + '</textarea></label>',
      'Save changes', act('member', t('cancel'), '', 'outline', memberId)));
  },
  'cancel-voice-preview'() {
    runtime.recordedAudioBlob = null;
    const previewEl = dialog.querySelector('#voice-preview');
    const saveBtn = dialog.querySelector('#voice-save-btn');
    const cancelBtn = dialog.querySelector('#voice-cancel-btn');
    const statusEl = dialog.querySelector('#voice-rec-status');
    const fileInput = dialog.querySelector('#voice-file-input');
    const titleInput = dialog.querySelector('#voice-title-input');
    const trInput = dialog.querySelector('#voice-transcript-input');
    const recBtnSpan = dialog.querySelector('[data-action="toggle-record"] span');
    if (previewEl) {
      previewEl.pause?.();
      if (previewEl.dataset.blobUrl) URL.revokeObjectURL(previewEl.dataset.blobUrl);
      delete previewEl.dataset.blobUrl;
      previewEl.removeAttribute('src');
      previewEl.hidden = true;
    }
    if (fileInput) fileInput.value = '';
    if (titleInput) titleInput.value = '';
    if (trInput) trInput.value = '';
    if (saveBtn) saveBtn.hidden = true;
    if (cancelBtn) cancelBtn.hidden = true;
    if (recBtnSpan) recBtnSpan.textContent = 'Record (up to 60s)';
    if (statusEl) statusEl.textContent = 'Up to 60s live recording or 2 MB audio file (WebM, MP4/M4A, MP3, WAV).';
  },
  async 'back-workspace'() {
    if (dialog.open) dialog.close();
    if (state.user) await loadAccount();
    else landingView();
  },
  async 'delete-tribute'(button) {
    const [memberId, tribId] = button.dataset.id.split(':');
    await api('/api/tributes/' + tribId, 'DELETE');
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Tribute removed.');
  },
  async 'toggle-record'(button) {
    const statusEl = dialog.querySelector('#voice-rec-status');
    const previewEl = dialog.querySelector('#voice-preview');
    const saveBtn = dialog.querySelector('#voice-save-btn');
    const cancelBtn = dialog.querySelector('#voice-cancel-btn');
    if (runtime.activeRecorder && runtime.activeRecorder.state === 'recording') {
      runtime.activeRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      toast('Microphone recording is not supported in this browser — use Upload audio instead.');
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast('Microphone access denied. Allow mic permission in browser/app settings, or use Upload audio.');
      return;
    }
    const chunks = [];
    runtime.recordedAudioBlob = null;
    runtime.recordStart = Date.now();
    runtime.activeRecorder = new MediaRecorder(stream);
    runtime.activeRecorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
    runtime.activeRecorder.onstop = () => {
      clearInterval(runtime.recordTimer);
      runtime.recordTimer = null;
      stream.getTracks().forEach(tr => tr.stop());
      const mime = runtime.activeRecorder?.mimeType || chunks[0]?.type || 'audio/webm';
      runtime.recordedAudioBlob = new Blob(chunks, { type: mime });
      const dur = Math.max(1, Math.round((Date.now() - runtime.recordStart) / 1000));
      runtime.recordedAudioBlob._durationSec = dur;
      if (previewEl) {
        if (previewEl.dataset.blobUrl) URL.revokeObjectURL(previewEl.dataset.blobUrl);
        const u = URL.createObjectURL(runtime.recordedAudioBlob);
        previewEl.dataset.blobUrl = u;
        previewEl.src = u;
        previewEl.load?.();
        previewEl.hidden = false;
      }
      if (saveBtn) saveBtn.hidden = false;
      if (cancelBtn) cancelBtn.hidden = false;
      if (statusEl) statusEl.textContent = 'Recorded ' + dur + 's · Ready to save';
      button.querySelector('span').textContent = 'Record again';
    };
    runtime.activeRecorder.start();
    button.querySelector('span').textContent = 'Stop recording';
    if (saveBtn) saveBtn.hidden = true;
    if (cancelBtn) cancelBtn.hidden = true;
    runtime.recordTimer = setInterval(() => {
      const sec = Math.floor((Date.now() - runtime.recordStart) / 1000);
      if (statusEl) statusEl.textContent = 'Recording… ' + sec + 's / 60s';
      if (sec >= 60 && runtime.activeRecorder?.state === 'recording') runtime.activeRecorder.stop();
    }, 500);
  },
  async 'save-recorded-voice'(button) {
    const memberId = button.dataset.id;
    if (!runtime.recordedAudioBlob) { toast('Record or choose an audio file first.'); return; }
    if (runtime.recordedAudioBlob.size > 2 * 1024 * 1024) { toast('Audio clip exceeds 2 MB limit.'); return; }
    const rawTitle = (dialog.querySelector('#voice-title-input')?.value || '').trim() || 'Voice story';
    const lang = (dialog.querySelector('#voice-lang-sel')?.value || '').trim();
    const title = (lang && !rawTitle.includes('[' + lang + ']')) ? (rawTitle + ' [' + lang + ']').slice(0, 120) : rawTitle;
    const transcript = (dialog.querySelector('#voice-transcript-input')?.value || '').trim().slice(0, 2000);
    const dur = Math.max(0, Math.round(runtime.recordedAudioBlob._durationSec || 0));
    const uploadMime = inferAudioMime(runtime.recordedAudioBlob);
    const uploadBody = runtime.recordedAudioBlob.type === uploadMime ? runtime.recordedAudioBlob : new Blob([runtime.recordedAudioBlob], { type: uploadMime });
    await api('/api/members/' + memberId + '/voices?title=' + encodeURIComponent(title) + '&duration=' + dur + '&transcript=' + encodeURIComponent(transcript), 'POST', uploadBody);
    runtime.recordedAudioBlob = null;
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Voice story saved!');
  },
  async 'find-relation'() { (await loadRelationFinder()).findRelationModal(openPlans); },
  async 'print-tree'() { (await loadPoster()).printTreePoster(); },
  async milestones() { (await loadMilestones()).milestonesModal(openPlans); },
  async 'share-tree'() { (await loadSharing()).shareTreeModal(openPlans); },
  async 'generate-share'() {
    const days = Number(dialog.querySelector('#share-expiry-sel')?.value ?? 30);
    const { shareToken, shareExpires } = await api('/api/trees/' + state.tree.id + '/share', 'POST', { expiresInDays: days });
    state.tree.shareToken = shareToken;
    state.tree.shareExpires = shareExpires || null;
    (await loadSharing()).shareTreeModal(openPlans);
    toast('Read-only share link ready.');
  },
  async 'copy-share'() {
    const url = location.origin + '/#share=' + encodeURIComponent(state.tree.shareToken || '');
    await navigator.clipboard?.writeText(url).catch(() => {});
    toast('Share link copied.');
  },
  async 'revoke-share'() {
    await api('/api/trees/' + state.tree.id + '/share', 'DELETE');
    state.tree.shareToken = null;
    state.tree.shareExpires = null;
    (await loadSharing()).shareTreeModal(openPlans);
    toast('Share link revoked.');
  },
  async 'select-tree'(button) {
    if (state.user) await loadTree(button.dataset.id, true);
    dialog.close();
  },
  add() { memberForm(''); },
  'add-parent'(button) { actions['quick-relative'](button, 'parent'); },
  'add-spouse'(button) { actions['quick-relative'](button, 'spouse'); },
  'add-child'(button) { actions['quick-relative'](button, 'child'); },
  'add-sibling'(button) { actions['quick-relative'](button, 'sibling'); },
  'rel-mode'(button) {
    if (!runtime.activeRelPreset) return;
    memberForm('', { ...runtime.activeRelPreset, mode: button.dataset.mode || 'create' });
  },
  'insert-source'(button) {
    if (!runtime.activeRelPreset) return;
    const insertAnchorId = dialog.querySelector('[name="insertAnchorId"]')?.value || runtime.activeRelPreset.insertAnchorId;
    memberForm('', { ...runtime.activeRelPreset, mode: 'insert', insertSource: button.dataset.source || 'new', insertAnchorId });
  },
  'quick-relative'(button, forcedKind) {
    const id = button.dataset.id;
    const member = memberMap().get(id);
    const kind = forcedKind || button.dataset.kind || 'child';
    if (!member) return;
    if (isDraft() && (state.tree?.members?.length || 0) >= DRAFT_MEMBER_LIMIT) {
      return showDraftLimitGate(openSaveAuth);
    }
    const hasTwoParents = Boolean(member.parentId && member.otherParentId);
    const presets = {
      child: { relKind: 'child', relTargetId: id, parentId: id, otherParentId: member.spouseId || '', gender: '', title: 'Add child of ' + member.name },
      spouse: { relKind: 'spouse', relTargetId: id, spouseId: id, gender: member.gender === 'male' ? 'female' : member.gender === 'female' ? 'male' : '', title: 'Add spouse / partner of ' + member.name },
      parent: { relKind: 'parent', relTargetId: id, linkChildId: id, mode: hasTwoParents ? 'insert' : 'create', gender: '', title: hasTwoParents ? 'Insert parent above ' + member.name : 'Add parent of ' + member.name },
      sibling: { relKind: 'sibling', relTargetId: id, parentId: member.parentId || '', otherParentId: member.otherParentId || '', gender: '', title: 'Add sibling of ' + member.name }
    };
    memberForm('', presets[kind] || presets.child);
  },
  'add-relative'(button) {
    const kind = document.querySelector('#relative-type')?.value || 'child';
    const mapped = { son: 'child', daughter: 'child', child: 'child', husband: 'spouse', wife: 'spouse', spouse: 'spouse', father: 'parent', mother: 'parent', parent: 'parent', brother: 'sibling', sister: 'sibling', sibling: 'sibling' };
    actions['quick-relative'](button, mapped[kind] || 'child');
  },
  edit(button) {
    memberForm(button.dataset.id, button.dataset.tab ? { initialTab: button.dataset.tab, focusField: button.dataset.field || '' } : {});
  },
  'toggle-completion'(button) {
    if (button.dataset.percent === '100') {
      toast('Profile is 100% complete (' + (button.dataset.plan || 'Current plan') + ').');
      return;
    }
    const card = dialog.querySelector('.completion-details-card');
    const ring = dialog.querySelector('.completion-ring-btn');
    if (!card) return;
    const willOpen = card.hidden;
    card.hidden = !willOpen;
    ring?.setAttribute('aria-expanded', String(willOpen));
  },
  'completion-jump'(button) {
    const { id, jumpType, tab, field, composer } = button.dataset;
    if (jumpType === 'edit') {
      memberForm(id, { initialTab: tab || 'basics', focusField: field || '' });
      return;
    }
    const tabBtn = dialog.querySelector('[data-profile-tab="' + CSS.escape(tab || 'overview') + '"]');
    if (tabBtn) activateModalTab(tabBtn, false);
    const card = dialog.querySelector('.completion-details-card');
    const ring = dialog.querySelector('.completion-ring-btn');
    if (card) card.hidden = true;
    ring?.setAttribute('aria-expanded', 'false');
    if (composer) {
      const targetPanel = dialog.querySelector('[data-profile-panel="' + CSS.escape(tab || 'stories') + '"]');
      const compEl = composer === 'add-memory'
        ? targetPanel?.querySelector('form[data-form="add-memory"]')?.closest('details.profile-composer')
        : targetPanel?.querySelector('.voice-recorder-box')?.closest('details.profile-composer');
      if (compEl) {
        compEl.open = true;
        compEl.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      }
    }
  },
  'edit-location'(button) { memberForm(button.dataset.id, { initialTab: 'contact' }); },
  'clear-picked-photo'(button) {
    const picker = button.closest('.form-photo-picker');
    const formEl = picker?.closest('form');
    const fileInput = picker?.querySelector('input[type="file"]');
    const preview = picker?.querySelector('.form-photo-preview');
    const status = picker?.querySelector('.form-photo-status') || picker?.closest('.edit-hero-wrap, .member-identity-row')?.querySelector('.form-photo-status');
    if (fileInput) {
      croppedPhotoMap.delete(fileInput);
      fileInput.value = '';
    }
    if (preview) preview.innerHTML = preview.dataset.default ? esc(preview.dataset.default) : icon('photos', 22);
    if (status) status.textContent = status.dataset.defaultHint || 'Optional · Max 2 MB';
    button.hidden = true;
    if (formEl) updateEditHeroLive(formEl);
  },
  member(button) { memberDialog(button.dataset.id); },
  reveal(button) { reveal(button.dataset.id); },
  photo(button) { showPhoto(button.dataset.id); },
  'confirm-tree'(button) { return confirmDelete('tree', button.dataset.id); },
  'confirm-member'(button) { return confirmDelete('member', button.dataset.id); },
  'confirm-photo'(button) { return confirmDelete('photo', button.dataset.id); },
  toggle(button) {
    const id = button.dataset.id;
    const rect = button.getBoundingClientRect();
    const viewport = button.closest('.tree-viewport');
    const cursor = { id, x: rect.left, y: rect.top, left: viewport.scrollLeft, top: viewport.scrollTop };
    if (state.open.has(id)) state.open.delete(id);
    else {
      state.open.add(id);
      state.animated = new Set(forest().branches.get(id).map(child => child.id));
    }
    drawTree(cursor);
  },
  expand() {
    const data = forest();
    state.open = new Set([...data.branches].filter(([, children]) => children.length).map(([id]) => id));
    state.animated = new Set([...data.members.keys()].filter(id => data.members.get(id).parentId));
    drawTree();
    document.querySelector('[data-action="collapse"]')?.focus();
  },
  collapse() { state.open.clear(); state.zoom = 1; drawTree(); document.querySelector('[data-action="expand"]')?.focus(); },
  'zoom-in'() {
    setTreeZoom(Math.round(((state.zoom || 1) + 0.1) * 100) / 100);
    document.querySelector('[data-action="zoom-in"]')?.focus({ preventScroll: true });
  },
  'zoom-out'() {
    setTreeZoom(Math.round(((state.zoom || 1) - 0.1) * 100) / 100);
    document.querySelector('[data-action="zoom-out"]')?.focus({ preventScroll: true });
  },
  fit() { fitTree(); document.querySelector('[data-action="fit"]')?.focus({ preventScroll: true }); },
  'confirm-account'() {
    modal('Delete account?',
      '<p class="modal-intro">This permanently deletes your Aalayam account, all family trees you own, member profiles, photos, memories, and voice stories. This cannot be undone.</p>' +
      form('delete-account', state.user?.id || 'me', '', 'Permanently delete account', act('close', t('cancel'), '', 'outline')),
      { focus: '[data-action="close"]' });
  },
  async logout() {
    runtime.playRestoreRan = false;
    try { await api('/api/auth/logout', 'POST'); }
    finally {
      setNativeSessionToken('');
      localStorage.removeItem('kinfolk_has_session');
    }
    dialog.close();
    await loadAccount();
    toast('Signed out.');
  },
  async 'checkout-pack'() { await (await loadBilling()).startCheckout('pack'); },
  async checkout() { await (await loadBilling()).startCheckout('premium'); },
  async 'restore-purchases'() { await (await loadBilling()).restorePlayPurchases(false); },
  async portal() { location.assign((await api('/api/billing/portal', 'POST')).url); }
};

function treeLimitCopy() {
  return state.user?.plan === 'premium' ? Infinity : state.user?.plan === 'pack' ? (state.limits.packTrees || 5) : (state.limits.trees || 1);
}

function apiBaseUrl() {
  const configured = localStorage.getItem('kinfolk_api_base') || window.KINFOLK_API_BASE || '';
  if (configured) return configured.replace(/\/+$/, '');
  return isNativeApp() ? 'https://aalayam.midhunmoorthiyedam.in' : '';
}

document.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  const action = actions[button?.dataset.action];
  if (!action || button.disabled) return;
  button.disabled = true;
  try { await action(button); }
  catch (error) { toast(error.message); }
  finally { button.disabled = false; }
});

document.addEventListener('input', event => {
  if (event.target.id === 'members-search-input') {
    state.query = event.target.value;
    const pos = event.target.selectionStart;
    renderContent();
    const el = document.querySelector('#members-search-input');
    if (el) { el.focus(); el.setSelectionRange?.(pos, pos); }
    return;
  }
  if (event.target.id !== 'member-search') return;
  state.query = event.target.value;
  updateSearch();
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !dialog.open && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) {
    event.preventDefault();
    findMembers();
  }
});

async function submit(type, id, inputData, message) {
  if (type === 'auth-otp-name') {
    const name = String(inputData.name || '').trim();
    if (!name) throw new Error('Enter your name.');
    state.otpPending = { ...(state.otpPending || {}), name: name.slice(0, 100), signup: true };
    authDialog('otp-email');
    return;
  }
  if (type.startsWith('auth-')) {
    const mode = type.slice(5);
    const result = await api('/api/auth/' + mode, 'POST', { ...inputData, token: id });
    if (mode === 'otp-send') {
      state.otpPending = {
        email: result.email || inputData.email,
        name: inputData.name || '',
        signup: Boolean(state.otpPending?.signup),
        cooldownUntil: Date.now() + (result.cooldownSeconds || 45) * 1000
      };
      authDialog('otp-verify');
      toast(result.message || 'Verification code sent.');
    } else if (result.user) {
      localStorage.setItem('kinfolk_has_session', '1');
      if (result.sessionToken) setNativeSessionToken(result.sessionToken);
      state.otpPending = null;
      clearInterval(runtime.otpCountdownTimer);
      runtime.otpCountdownTimer = null;
      if (dialog.open) dialog.close();
      state.previewDemo = false;
      showSplash(result.user.name, Boolean(result.isNew || mode === 'register'));
      await loadAccount();
      toast((result.isNew || mode === 'register') ? 'Your account is ready.' : 'Signed in.');
    } else if (mode === 'reset') {
      authDialog('login');
      toast('Password updated. Sign in with your new password.');
    } else {
      message.textContent = result.message;
    }
    return;
  }
  if (type === 'beta-signup') {
    const res = await api('/api/beta-signup', 'POST', inputData);
    const betaForm = dialog.querySelector('form[data-form="beta-signup"]');
    betaForm?.reset();
    message.classList.add('is-success');
    message.textContent = res.message || 'You’re on the Android beta list!';
    toast('Beta request submitted!');
    return;
  }
  if (type === 'support') {
    await api('/api/support', 'POST', inputData);
    const supportForm = dialog.querySelector('form[data-form="support"]');
    supportForm?.reset();
    message.classList.add('is-success');
    message.textContent = 'Message sent! Thank you for reaching out.';
    toast('Support message sent.');
    return;
  }
  if (type === 'server-url') {
    const url = (inputData.apiBase || '').trim().replace(/\/+$/, '');
    if (url) localStorage.setItem('kinfolk_api_base', url);
    else localStorage.removeItem('kinfolk_api_base');
    setNativeSessionToken('');
    dialog.close();
    await loadAccount();
    toast('Server URL updated.');
    return;
  }
  if (type === 'new-tree' || type === 'rename-tree') {
    if (isDraft() && type === 'rename-tree') {
      const draft = loadDraft();
      draft.name = (inputData.name || '').trim().slice(0, 100) || 'My Family Tree';
      saveDraft(draft);
      state.tree = draft;
      dialog.close();
      layout();
      toast('Tree renamed.');
      return;
    }
    const tree = await api('/api/trees' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', inputData);
    dialog.close();
    await loadAccount(tree.id);
    toast(id ? 'Tree renamed.' : 'Family tree created.');
    if (!id) memberForm('');
    return;
  }
  if (type === 'link-relative') {
    const kind = String(inputData.kind || '');
    const anchorId = id;
    const targetId = String(inputData.targetId || '');
    const linkSpouseWithParentId = String(inputData.linkSpouseWithParentId || '') || null;
    let replaceParentId = null;
    let insertAnchorMemberId = anchorId;
    const insertMiddleId = targetId;
    if (kind === 'insert-between') {
      const dir = String(inputData.insertDirection || 'parent');
      const selectedAnchor = String(inputData.insertAnchorId || '');
      if (dir === 'parent') {
        replaceParentId = selectedAnchor;
        insertAnchorMemberId = anchorId;
      } else {
        replaceParentId = anchorId;
        insertAnchorMemberId = selectedAnchor;
      }
    }
    if (isDraft()) {
      const draft = loadDraft();
      const byId = new Map(draft.members.map(m => [m.id, m]));
      const anchor = byId.get(anchorId);
      const target = byId.get(targetId);
      if (!anchor || !target || anchorId === targetId) throw new Error('Choose two different members.');
      if (kind === 'parent') {
        if (ancestorsOfMap(byId, targetId).has(anchorId)) throw new Error('This change would create a circular relationship.');
        if (anchor.spouseId === targetId) throw new Error('Spouse cannot also be listed as a parent.');
        draftAttachParent(anchor, targetId);
        if (linkSpouseWithParentId) draftMaybeLinkCoParent(draft.members, targetId, linkSpouseWithParentId);
        state.open.add(targetId);
      } else if (kind === 'child') {
        if (ancestorsOfMap(byId, anchorId).has(targetId)) throw new Error('This change would create a circular relationship.');
        if (target.spouseId === anchorId) throw new Error('Spouse cannot also be listed as a child.');
        draftAttachParent(target, anchorId);
        state.open.add(anchorId);
      } else if (kind === 'spouse') {
        if (anchor.parentId === targetId || anchor.otherParentId === targetId || target.parentId === anchorId || target.otherParentId === anchorId) {
          throw new Error('A parent and child cannot be linked as spouses.');
        }
        draftSyncSpouse(draft.members, anchorId, targetId);
      } else if (kind === 'sibling') {
        const aParents = [anchor.parentId, anchor.otherParentId].filter(Boolean);
        const tParents = [target.parentId, target.otherParentId].filter(Boolean);
        if (!aParents.some(p => tParents.includes(p))) {
          if (aParents.length && !tParents.length) {
            if (ancestorsOfMap(byId, aParents[0]).has(targetId)) throw new Error('This change would create a circular relationship.');
            target.parentId = anchor.parentId;
            target.otherParentId = anchor.otherParentId;
          } else if (tParents.length && !aParents.length) {
            if (ancestorsOfMap(byId, tParents[0]).has(anchorId)) throw new Error('This change would create a circular relationship.');
            anchor.parentId = target.parentId;
            anchor.otherParentId = target.otherParentId;
          } else if (!aParents.length && !tParents.length) {
            throw new Error('Add a parent to either member first so they can share a parent branch.');
          } else {
            throw new Error('Both members already have different parents listed. Edit their profiles to adjust parents.');
          }
        }
      } else if (kind === 'insert-between') {
        draftInsertBetween(draft.members, insertMiddleId, replaceParentId, insertAnchorMemberId);
        state.open.add(replaceParentId);
        state.open.add(insertMiddleId);
      }
      saveDraft(draft);
      state.tree = loadDraft();
      dialog.close();
      reveal(kind === 'insert-between' ? insertMiddleId : targetId);
      toast('Relationship linked.');
      return;
    }
    await api('/api/trees/' + state.tree.id + '/relations', 'POST', {
      kind,
      memberId: kind === 'insert-between' ? insertAnchorMemberId : anchorId,
      targetId,
      replaceParentId,
      linkSpouseWithParentId
    });
    if (kind === 'parent') state.open.add(targetId);
    else if (kind === 'child') state.open.add(anchorId);
    else if (kind === 'insert-between') {
      if (replaceParentId) state.open.add(replaceParentId);
      state.open.add(targetId);
    }
    dialog.close();
    await loadTree(state.tree.id);
    reveal(kind === 'insert-between' ? targetId : (kind === 'parent' ? targetId : anchorId));
    toast('Relationship linked.');
    return;
  }
  if (type === 'save-member') {
    const insertDirection = String(inputData.insertDirection || '');
    const insertTargetId = String(inputData.insertTargetId || '');
    const insertAnchorId = String(inputData.insertAnchorId || '');
    const insertBetween = insertDirection && insertTargetId && insertAnchorId
      ? (insertDirection === 'parent' ? { parentId: insertAnchorId, childId: insertTargetId } : { parentId: insertTargetId, childId: insertAnchorId })
      : null;
    const rawChildIds = Array.isArray(inputData.childIds) ? inputData.childIds : [];
    const hasChildIdsField = Boolean(inputData.hasChildIdsField);
    const linkSpouseWithParentId = String(inputData.linkSpouseWithParentId || '') || '';
    if (isDraft()) {
      const draft = loadDraft();
      if (!id && draft.members.length >= DRAFT_MEMBER_LIMIT) {
        dialog.close();
        showDraftLimitGate(openSaveAuth);
        return;
      }
      const name = String(inputData.name || '').trim();
      if (!name) throw new Error('Enter a name.');
      const birth = String(inputData.birth || '').trim();
      const death = String(inputData.death || '').trim();
      if (birth && death && birth > death) throw new Error('The death date must come after the birth date.');
      let parentId = inputData.parentId || (insertBetween ? insertBetween.parentId : null) || null;
      let otherParentId = inputData.otherParentId || null;
      const spouseId = inputData.spouseId || null;
      if (otherParentId && !parentId) { parentId = otherParentId; otherParentId = null; }
      if (parentId && otherParentId && parentId === otherParentId) throw new Error('Choose two different parents.');
      if (spouseId && spouseId === id) throw new Error('A member cannot be their own spouse.');
      if (spouseId && (spouseId === parentId || spouseId === otherParentId)) throw new Error('Spouse cannot also be listed as a parent.');
      const byId = new Map(draft.members.map(m => [m.id, m]));
      for (const p of [parentId, otherParentId].filter(Boolean)) {
        const pending = [p];
        const checked = new Set();
        while (pending.length) {
          const cur = pending.pop();
          if (id && cur === id) throw new Error('This change would create a circular relationship.');
          if (checked.has(cur)) continue;
          checked.add(cur);
          const m = byId.get(cur);
          if (m?.parentId) pending.push(m.parentId);
          if (m?.otherParentId) pending.push(m.otherParentId);
        }
      }
      const savedId = id || ('draft_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7));
      const nextMember = {
        id: savedId,
        name: name.slice(0, 120),
        birth,
        death,
        address: String(inputData.address || '').trim().slice(0, 500),
        note: String(inputData.note || '').trim().slice(0, 3000),
        houseName: String(inputData.houseName || '').trim().slice(0, 120),
        anniversary: String(inputData.anniversary || '').trim(),
        nakshatra: String(inputData.nakshatra || '').trim().slice(0, 60),
        occupation: String(inputData.occupation || '').trim().slice(0, 100),
        phone: String(inputData.phone || '').trim().slice(0, 40),
        parentId,
        otherParentId,
        spouseId,
        gender: String(inputData.gender || '').toLowerCase(),
        photos: [],
        memories: [],
        voices: [],
        tributes: []
      };
      if (id) {
        const idx = draft.members.findIndex(m => m.id === id);
        if (idx === -1) throw new Error('Member not found.');
        draft.members[idx] = nextMember;
      } else {
        draft.members.push(nextMember);
      }
      draftSyncSpouse(draft.members, savedId, spouseId);
      if (linkSpouseWithParentId && !spouseId) draftMaybeLinkCoParent(draft.members, savedId, linkSpouseWithParentId);
      if (insertBetween) draftInsertBetween(draft.members, savedId, insertBetween.parentId, insertBetween.childId);
      const combinedChildren = [...new Set([...(inputData.linkChildId ? [inputData.linkChildId] : []), ...rawChildIds])]
        .filter(cid => cid && cid !== insertBetween?.childId);
      if (id ? hasChildIdsField : combinedChildren.length) {
        draftSyncChildren(draft.members, savedId, combinedChildren, [parentId, otherParentId, spouseId].filter(Boolean), Boolean(id));
      }
      const returnProfile = runtime.profileReturn?.id ? { ...runtime.profileReturn } : null;
      saveDraft(draft);
      state.tree = loadDraft();
      if (parentId) state.open.add(parentId);
      if (otherParentId) state.open.add(otherParentId);
      if (insertBetween) { state.open.add(insertBetween.parentId); state.open.add(savedId); }
      if (inputData.linkChildId || combinedChildren.length) state.open.add(savedId);
      if (returnProfile) {
        layout();
        memberDialog(id ? savedId : returnProfile.id, returnProfile.tab || 'overview');
      } else {
        dialog.close();
        reveal(savedId);
      }
      toast(id ? 'Member updated.' : draft.members.length === 1 ? 'Added! Tap their card to add parents, spouse, or children.' : 'Member added.');
      return;
    }
    const treeId = state.tree.id;
    const { photo, hasChildIdsField: _omitFlag, insertDirection: _d, insertTargetId: _t, insertAnchorId: _a, ...memberInput } = inputData;
    if (memberInput.otherParentId && !memberInput.parentId) {
      memberInput.parentId = memberInput.otherParentId;
      memberInput.otherParentId = '';
    }
    if (insertBetween) {
      memberInput.insertBetween = insertBetween;
      if (!memberInput.parentId) memberInput.parentId = insertBetween.parentId;
    }
    if (id && !hasChildIdsField) delete memberInput.childIds;
    else memberInput.childIds = rawChildIds;
    if (!linkSpouseWithParentId) delete memberInput.linkSpouseWithParentId;
    const rawPhotoFile = photo instanceof File && photo.size > 0 ? photo : null;
    const photoFile = rawPhotoFile ? (croppedPhotoMap.get(dialog.querySelector('form[data-form="save-member"] input[name="photo"]')) || rawPhotoFile) : null;
    const result = await api(id ? '/api/members/' + id : '/api/trees/' + treeId + '/members', id ? 'PATCH' : 'POST', memberInput);
    const savedId = id || result.id;
    if (!id && state.user) state.user.memberCount = (state.user.memberCount ?? state.tree.members.length) + 1;
    let photoSkipped = false;
    if (photoFile) {
      const membersWithPhoto = (state.tree?.members || []).filter(m => m.photos?.length && m.id !== savedId).length;
      const photoCap = state.user.plan === 'premium' ? Infinity : state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos;
      if (membersWithPhoto >= photoCap) {
        photoSkipped = true;
      } else {
        message.textContent = 'Uploading profile photo…';
        const { jpeg } = await loadCropper();
        await api('/api/members/' + savedId + '/photos', 'POST', await jpeg(photoFile));
      }
    }
    const returnProfile = runtime.profileReturn?.id ? { ...runtime.profileReturn } : null;
    if (insertBetween) { state.open.add(insertBetween.parentId); state.open.add(savedId); }
    if (inputData.linkChildId || rawChildIds.length) state.open.add(savedId);
    if (returnProfile && !photoSkipped) {
      await loadTree(treeId);
      memberDialog(id ? savedId : returnProfile.id, returnProfile.tab || 'overview');
    } else {
      if (!returnProfile) dialog.close();
      await loadTree(treeId);
      if (returnProfile && photoSkipped) {
        await openPlans();
      } else {
        reveal(savedId);
      }
    }
    if (photoSkipped) {
      if (!returnProfile) openPlans();
      toast('Member saved, but your plan photo limit (' + (state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos) + ') is full.');
    } else {
      toast(photoFile ? (id ? 'Member & photo updated.' : 'Member & photo added.') : (id ? 'Member updated.' : 'Member added.'));
    }
    if (!id) maybeShowInterstitial();
    return;
  }
  if (type === 'upload') {
    const inputEl = dialog.querySelector('form[data-form="upload"] input[name="photos"]');
    const file = (inputEl && croppedPhotoMap.get(inputEl)) || inputData.photos?.[0];
    if (!file) return;
    const membersWithPhoto = (state.tree?.members || []).filter(m => m.photos?.length && m.id !== id).length;
    const photoCap = state.user.plan === 'premium' ? Infinity : state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos;
    if (membersWithPhoto >= photoCap) {
      openPlans();
      throw new Error('Your ' + (state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan') + ' allows profile photos for up to ' + photoCap + ' members per tree. Upgrade your plan to add more.');
    }
    message.textContent = 'Uploading profile photo…';
    const { jpeg } = await loadCropper();
    await api('/api/members/' + id + '/photos', 'POST', await jpeg(file));
    await loadTree(state.tree.id);
    if (dialog.open) memberDialog(id);
    toast('Profile photo updated.');
    return;
  }
  if (type === 'delete-account') {
    await api('/api/account', 'DELETE');
    setNativeSessionToken('');
    localStorage.removeItem('kinfolk_has_session');
    clearDraft();
    runtime.playRestoreRan = false;
    state.user = null;
    state.trees = [];
    state.tree = demo;
    state.previewDemo = false;
    state.sharedMode = false;
    state.draftMode = false;
    state.open.clear();
    dialog.close();
    layout();
    toast('Your account and family data have been permanently deleted.');
    return;
  }
  if (type === 'delete-tree') {
    if (isDraft()) {
      clearDraft();
      state.draftMode = false;
      dialog.close();
      await loadAccount();
      toast('Draft cleared.');
      return;
    }
    await api('/api/trees/' + id, 'DELETE');
    dialog.close();
    await loadAccount();
    toast('Tree deleted.');
  } else if (type === 'delete-member') {
    runtime.profileReturn = null;
    if (isDraft()) {
      const draft = loadDraft();
      for (const m of draft.members) {
        if (m.spouseId === id) m.spouseId = null;
        if (m.parentId === id) { m.parentId = m.otherParentId || null; m.otherParentId = null; }
        else if (m.otherParentId === id) { m.otherParentId = null; }
      }
      draft.members = draft.members.filter(m => m.id !== id);
      saveDraft(draft);
      state.tree = loadDraft();
      dialog.close();
      layout();
      toast('Member deleted.');
      return;
    }
    await api('/api/members/' + id, 'DELETE');
    dialog.close();
    await loadTree(state.tree.id);
    toast('Member deleted.');
  } else if (type === 'delete-photo') {
    const [memberId, photoId] = id.split(':');
    await api('/api/photos/' + photoId, 'DELETE');
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Photo deleted.');
  } else if (type === 'add-memory') {
    const memInputEl = dialog.querySelector('form[data-form="add-memory"] input[name="photo"]');
    const rawFile = inputData.photo instanceof File && inputData.photo.size > 0 ? inputData.photo : null;
    const file = (memInputEl && croppedPhotoMap.get(memInputEl)) || rawFile;
    if (!file) throw new Error('Choose a photo to add.');
    message.textContent = 'Uploading memory…';
    const { jpeg } = await loadCropper();
    const qs = 'caption=' + encodeURIComponent(String(inputData.caption || '').trim()) + '&year=' + encodeURIComponent(String(inputData.year || '').trim());
    await api('/api/members/' + id + '/memories?' + qs, 'POST', await jpeg(file));
    await loadTree(state.tree.id);
    memberDialog(id);
    toast('Added to memory album.');
  } else if (type === 'edit-voice') {
    const [memberId, voiceId] = id.split(':');
    const rawTitle = String(inputData.title || '').trim() || 'Voice story';
    const lang = String(inputData.lang || '').trim();
    const title = (lang && !rawTitle.includes('[' + lang + ']')) ? (rawTitle + ' [' + lang + ']').slice(0, 120) : rawTitle.slice(0, 120);
    const transcript = String(inputData.transcript || '').trim().slice(0, 2000);
    await api('/api/voices/' + encodeURIComponent(voiceId), 'PATCH', { title, transcript });
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Voice story updated.');
  } else if (type === 'add-tribute') {
    await api('/api/members/' + id + '/tributes', 'POST', { message: inputData.message });
    await loadTree(state.tree.id);
    memberDialog(id);
    toast('Tribute posted.');
  } else if (type === 'create-invite') {
    await api('/api/trees/' + id + '/invites', 'POST', inputData);
    await (await loadSharing()).collaboratorsModal(openPlans);
    toast('Invite link created.');
  } else if (type === 'merge-tree') {
    await api('/api/trees/' + id + '/merge', 'POST', inputData);
    dialog.close();
    await loadTree(id, true);
    toast('Trees merged successfully!');
  } else if (type === 'claim-submit') {
    const { photo, ...rest } = inputData;
    const claimInputEl = dialog.querySelector('form[data-form="claim-submit"] input[name="photo"]');
    const chosenPhoto = (claimInputEl && croppedPhotoMap.get(claimInputEl)) || (photo instanceof File && photo.size > 0 ? photo : null);
    let photoBase64 = '';
    if (chosenPhoto) {
      message.textContent = 'Preparing photo…';
      const { jpeg } = await loadCropper();
      const blob = await jpeg(chosenPhoto);
      photoBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read photo.'));
        reader.readAsDataURL(blob);
      });
    }
    const res = await api('/api/claim/' + encodeURIComponent(id), 'POST', { ...rest, photoBase64 });
    modal('Profile update submitted', '<p class="modal-intro">' + esc(res.message) + '</p>' +
      '<div class="form-actions">' + act('close', 'Done', 'check', 'primary') + '</div>');
    toast('Submitted for owner review!');
  }
}

function activateModalTab(tabBtn, focusPanelInput = false) {
  if (!tabBtn) return;
  closeSelects();
  const list = tabBtn.closest('[role="tablist"]');
  const syncRoving = attr => {
    const val = tabBtn.dataset[attr];
    list?.querySelectorAll('[role="tab"]').forEach(btn => {
      const active = btn === tabBtn;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    return val;
  };
  if (tabBtn.dataset.profileTab) {
    const target = syncRoving('profileTab');
    runtime.profileTab = target;
    const body = tabBtn.closest('.modal-body');
    body?.querySelectorAll('[data-profile-panel]').forEach(panel => {
      panel.hidden = panel.dataset.profilePanel !== target;
    });
    return;
  }
  if (tabBtn.dataset.memberTab) {
    const target = syncRoving('memberTab');
    const formEl = tabBtn.closest('form');
    const panels = [...(formEl?.querySelectorAll('[data-member-panel]') || [])];
    const targetPanel = panels.find(panel => panel.dataset.memberPanel === target);
    if (targetPanel) targetPanel.hidden = false;
    if (focusPanelInput) {
      const focusField = targetPanel?.querySelector(
        'input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not(.ui-select-search), textarea'
      );
      focusField?.focus({ preventScroll: true });
    }
    panels.forEach(panel => {
      panel.hidden = panel !== targetPanel;
    });
  }
}

document.addEventListener('invalid', event => {
  const panel = event.target?.closest?.('.member-tab-panel[hidden]');
  const formEl = panel?.closest('form');
  const tabName = panel?.dataset.memberPanel;
  const tabBtn = tabName ? formEl?.querySelector('[data-member-tab="' + tabName + '"]') : null;
  if (tabBtn) activateModalTab(tabBtn, false);
}, true);

document.addEventListener('submit', async event => {
  const formElement = event.target.closest('form[data-form]');
  if (!formElement) return;
  event.preventDefault();
  const type = formElement.dataset.form;
  const id = formElement.dataset.id;
  const formData = new FormData(formElement);
  const inputData = Object.fromEntries(formData);
  if (type === 'upload') inputData.photos = formData.getAll('photos');
  if (type === 'save-member') {
    inputData.childIds = formData.getAll('childIds').filter(Boolean);
    inputData.hasChildIdsField = Boolean(formElement.querySelector('[data-child-picker]'));
  }
  const button = formElement.querySelector('[type="submit"]');
  const message = formElement.querySelector('.form-message');
  if (button?.disabled) return;
  message?.classList.remove('is-success');
  if (message) message.textContent = '';
  const origHtml = button ? button.innerHTML : '';
  if (button) {
    button.disabled = true;
    button.textContent = type === 'support' || type === 'auth-otp-send' || type === 'beta-signup' ? 'Sending…' : type === 'auth-otp-verify' ? 'Verifying…' : 'Saving…';
  }
  try { await submit(type, id, inputData, message || {}); }
  catch (error) {
    if (message?.isConnected) message.textContent = error.message;
    else toast(error.message);
  } finally {
    if (button?.isConnected) { button.disabled = false; button.innerHTML = origHtml; }
  }
});

document.addEventListener('mousedown', event => {
  if (event.target.closest?.('[data-member-tab], [data-action="rel-mode"]')) {
    event.preventDefault();
  }
});

document.addEventListener('keydown', event => {
  const tabBtn = event.target?.closest?.('[role="tablist"] [role="tab"]');
  if (!tabBtn) return;
  const list = tabBtn.closest('[role="tablist"]');
  const tabs = [...list.querySelectorAll('[role="tab"]')].filter(el => !el.hidden);
  const idx = tabs.indexOf(tabBtn);
  if (idx < 0 || tabs.length < 2) return;
  let nextIdx = -1;
  if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = tabs.length - 1;
  if (nextIdx < 0) return;
  event.preventDefault();
  const nextTab = tabs[nextIdx];
  if (nextTab.dataset.action === 'rel-mode') {
    const mode = nextTab.dataset.mode;
    actions['rel-mode']?.(nextTab);
    dialog.querySelector('[data-action="rel-mode"][data-mode="' + mode + '"]')?.focus({ preventScroll: true });
    return;
  }
  activateModalTab(nextTab, false);
  nextTab.focus({ preventScroll: true });
});

document.addEventListener('click', async event => {
  const tabBtn = event.target.closest('[data-profile-tab], [data-member-tab]');
  if (tabBtn) {
    activateModalTab(tabBtn, Boolean(tabBtn.dataset.memberTab));
    return;
  }
  const trigger = event.target.closest('.ui-select-trigger');
  if (trigger) {
    const wrap = trigger.closest('.ui-select');
    const menu = wrap.querySelector('.ui-select-menu');
    const willOpen = !wrap.classList.contains('open');
    closeSelects(wrap);
    wrap.classList.toggle('open', willOpen);
    trigger.setAttribute('aria-expanded', String(willOpen));
    menu.hidden = !willOpen;
    if (willOpen) {
      const search = menu.querySelector('.ui-select-search');
      if (search) { search.value = ''; menu.querySelectorAll('.ui-select-option').forEach(o => { o.hidden = false; }); }
      if (wrap.closest('dialog')) {
        const rect = trigger.getBoundingClientRect();
        const menuW = Math.max(190, rect.width);
        const menuH = Math.min(230, menu.scrollHeight || 230);
        const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, rect.left));
        const fitsBelow = rect.bottom + 6 + menuH <= window.innerHeight - 12;
        const fitsAbove = rect.top - 6 - menuH >= 12;
        const top = fitsBelow
          ? rect.bottom + 6
          : fitsAbove
            ? rect.top - 6 - menuH
            : Math.max(12, window.innerHeight - menuH - 12);
        menu.style.position = 'fixed';
        menu.style.left = Math.round(left) + 'px';
        menu.style.top = Math.round(top) + 'px';
        menu.style.right = 'auto';
        menu.style.bottom = 'auto';
        menu.style.width = Math.round(menuW) + 'px';
      }
      if (search) search.focus({ preventScroll: true });
      if (window.gsap && !reducedMotion()) {
        window.gsap.fromTo(menu, { opacity: 0, y: -6, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    }
    return;
  }
  const option = event.target.closest('.ui-select-option');
  if (option) {
    if (option.classList.contains('is-locked') || option.getAttribute('aria-disabled') === 'true') {
      toast(option.dataset.lockedMsg || 'This option is only available in Heritage Pack & Premium.');
      return;
    }
    const wrap = option.closest('.ui-select');
    const hidden = wrap.querySelector('input[type="hidden"]');
    const triggerLabel = wrap.querySelector('.ui-select-trigger span');
    hidden.value = option.dataset.value;
    triggerLabel.textContent = option.querySelector('span').textContent;
    hidden.dispatchEvent(new Event('change', { bubbles: true }));
    wrap.querySelectorAll('.ui-select-option').forEach(item => {
      const isSelected = item === option;
      item.classList.toggle('selected', isSelected);
      item.setAttribute('aria-selected', String(isSelected));
      const existingCheck = item.querySelector('svg');
      if (isSelected && !existingCheck) item.insertAdjacentHTML('beforeend', icon('check', 15));
      else if (!isSelected && existingCheck) existingCheck.remove();
    });
    closeSelects();
    if (wrap.closest('[data-lang-picker]')) {
      await applyLangSetting(hidden.value);
      layout();
      showSettings();
    }
    return;
  }
  const fieldLbl = event.target.closest('.ui-field-label');
  if (fieldLbl) {
    fieldLbl.closest('.ui-field')?.querySelector('.ui-date-trigger')?.click();
    return;
  }
  const dateTrigger = event.target.closest('.ui-date-trigger');
  if (dateTrigger) {
    const wrap = dateTrigger.closest('.ui-date');
    const menu = wrap.querySelector('.ui-date-menu');
    const willOpen = !wrap.classList.contains('open');
    closeSelects(wrap);
    wrap.classList.toggle('open', willOpen);
    dateTrigger.setAttribute('aria-expanded', String(willOpen));
    menu.hidden = !willOpen;
    if (willOpen) {
      const val = wrap.querySelector('input[type="hidden"]').value;
      const isYearOnly = /^\d{4}$/.test(val);
      const base = val ? new Date((isYearOnly ? val + '-01-01' : val) + 'T00:00:00Z') : new Date();
      const dw = await getDateWheel();
      dw.renderCalendar(wrap, base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), Boolean(val), isYearOnly);
      if (window.innerWidth > 760) {
        const rect = dateTrigger.getBoundingClientRect();
        const menuW = menu.offsetWidth || 304;
        const menuH = menu.offsetHeight || 380;
        const preferRight = Boolean(wrap.closest('.form-pair > :last-child'));
        const rawLeft = preferRight ? (rect.right - menuW) : rect.left;
        const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, rawLeft));
        const fitsBelow = rect.bottom + 6 + menuH <= window.innerHeight - 12;
        const fitsAbove = rect.top - 6 - menuH >= 12;
        const top = fitsBelow
          ? rect.bottom + 6
          : fitsAbove
            ? rect.top - 6 - menuH
            : Math.max(12, window.innerHeight - menuH - 12);
        menu.classList.toggle('flip-up', !fitsBelow && fitsAbove);
        menu.style.position = 'fixed';
        menu.style.left = Math.round(left) + 'px';
        menu.style.top = Math.round(top) + 'px';
        menu.style.right = 'auto';
        menu.style.bottom = 'auto';
      } else {
        menu.classList.remove('flip-up');
      }
      menu.querySelector('[data-wheel="year"]')?.focus({ preventScroll: true });
      if (window.gsap && !reducedMotion()) {
        window.gsap.fromTo(menu, { opacity: 0, y: -6, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    }
    return;
  }
  const calBtn = event.target.closest('[data-cal]');
  const wheelOpt = event.target.closest('.ui-date-opt');
  if (calBtn || wheelOpt) {
    const dw = await getDateWheel();
    if (dw.handleDateWheelClick(calBtn, wheelOpt)) return;
  }
  if (!event.target.closest('.ui-select') && !event.target.closest('.ui-date')) closeSelects();
  if (!event.target.closest('#sidebar') && !event.target.closest('[data-action="menu"]')) {
    const sb = document.querySelector('#sidebar.mobile-open');
    if (sb) {
      sb.classList.remove('mobile-open');
      document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded', 'false');
      syncAds();
    }
  }
});

document.addEventListener('input', event => {
  if (event.target.classList?.contains('ui-date-year-jump')) {
    if (dateWheelMod && dateWheelMod.handleDateWheelInput(event.target)) return;
    getDateWheel().then(dw => dw.handleDateWheelInput(event.target)).catch(() => {});
    return;
  }
  if (event.target.classList?.contains('children-search')) {
    const query = event.target.value.trim().toLowerCase();
    event.target.closest('.children-picker-wrap')?.querySelectorAll('.child-check-row').forEach(row => {
      row.hidden = query ? !row.textContent.toLowerCase().includes(query) : false;
    });
    return;
  }
  if (event.target.closest?.('form[data-form="save-member"]')) {
    updateEditHeroLive(event.target.closest('form[data-form="save-member"]'));
  }
  if (!event.target.classList?.contains('ui-select-search')) return;
  const query = event.target.value.trim().toLowerCase();
  event.target.closest('.ui-select-menu').querySelectorAll('.ui-select-option').forEach(opt => {
    opt.hidden = !opt.textContent.toLowerCase().includes(query);
  });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const openTrigger = document.querySelector('.ui-select.open .ui-select-trigger, .ui-date.open .ui-date-trigger');
    if (openTrigger) {
      event.preventDefault();
      event.stopPropagation();
      closeSelects();
      openTrigger.focus({ preventScroll: true });
    }
    return;
  }
  if (event.target.classList?.contains('ui-date-year-jump') || event.target.closest?.('.ui-date-col')) {
    if (dateWheelMod) dateWheelMod.handleDateWheelKeydown(event);
  }
});

document.addEventListener('change', async event => {
  if (event.target.matches('[data-memorial-toggle]')) {
    const checked = event.target.checked;
    const panel = event.target.closest('.member-tab-panel') || event.target.closest('form');
    const wrap = panel?.querySelector('.memorial-date-wrap');
    if (wrap) {
      wrap.hidden = !checked;
      if (!checked) {
        const dateWrap = wrap.querySelector('.ui-date');
        const hiddenInput = wrap.querySelector('input[name="death"]');
        const trig = wrap.querySelector('.ui-date-trigger');
        if (hiddenInput) hiddenInput.value = '';
        if (trig) {
          trig.classList.add('empty-val');
          const span = trig.querySelector('span');
          if (span) span.textContent = t('selectDate');
        }
        if (dateWrap) dateWrap.dataset.dirty = '';
      }
    }
    return;
  }
  if (event.target.name === 'childIds') {
    const picker = event.target.closest('[data-child-picker]');
    const badge = picker?.querySelector('.children-count-badge');
    if (badge) {
      const count = picker.querySelectorAll('input[name="childIds"]:checked').length;
      badge.textContent = count ? count + ' selected' : 'Optional';
    }
    const formEl = event.target.closest('form[data-form="save-member"]');
    if (formEl) updateEditHeroLive(formEl);
    return;
  }
  const saveMemberForm = event.target.closest?.('form[data-form="save-member"]');
  if (saveMemberForm && event.target.type !== 'file') updateEditHeroLive(saveMemberForm);
  if (event.target.id === 'voice-file-input') {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      event.target.value = '';
      toast('Audio file must be 2 MB or smaller.');
      return;
    }
    const mime = inferAudioMime(file);
    runtime.recordedAudioBlob = file.type === mime ? file : new Blob([file], { type: mime });
    runtime.recordedAudioBlob._fileName = file.name;
    const previewEl = dialog.querySelector('#voice-preview');
    const saveBtn = dialog.querySelector('#voice-save-btn');
    const cancelBtn = dialog.querySelector('#voice-cancel-btn');
    const statusEl = dialog.querySelector('#voice-rec-status');
    if (previewEl) {
      if (previewEl.dataset.blobUrl) URL.revokeObjectURL(previewEl.dataset.blobUrl);
      const u = URL.createObjectURL(runtime.recordedAudioBlob);
      previewEl.dataset.blobUrl = u;
      previewEl.onloadedmetadata = () => {
        if (Number.isFinite(previewEl.duration) && previewEl.duration > 0) {
          const secs = Math.max(1, Math.round(previewEl.duration));
          if (runtime.recordedAudioBlob) runtime.recordedAudioBlob._durationSec = secs;
          if (statusEl) statusEl.textContent = file.name + ' (' + secs + 's) · Ready to save';
        }
      };
      previewEl.src = u;
      previewEl.load?.();
      previewEl.hidden = false;
    }
    if (saveBtn) saveBtn.hidden = false;
    if (cancelBtn) cancelBtn.hidden = false;
    if (statusEl) statusEl.textContent = file.name + ' · Ready to save';
    return;
  }
  if (event.target.type !== 'file') return;
  const fileInput = event.target;
  const file = fileInput.files?.[0];
  const picker = fileInput.closest('.form-photo-picker');
  const formEl = fileInput.closest('form');
  const isProfileCropTarget = Boolean(picker || formEl?.dataset.form === 'upload' || formEl?.dataset.form === 'claim-submit' || formEl?.dataset.form === 'add-memory');
  if (file && file.size > MAX_PHOTO_BYTES) {
    croppedPhotoMap.delete(fileInput);
    fileInput.value = '';
    if (picker) {
      const preview = picker.querySelector('.form-photo-preview');
      const status = picker.querySelector('.form-photo-status') || picker.closest('.edit-hero-wrap, .member-identity-row')?.querySelector('.form-photo-status');
      const clearBtn = picker.querySelector('.photo-clear-btn');
      if (preview) preview.innerHTML = preview.dataset.default ? esc(preview.dataset.default) : icon('photos', 22);
      if (status) status.textContent = 'File too large · Max 2 MB allowed';
      if (clearBtn) clearBtn.hidden = true;
    } else {
      const zone = fileInput.closest('.dropzone');
      const note = zone?.querySelector('.dropzone-text small');
      const iconBox = zone?.querySelector('.dropzone-icon');
      if (iconBox) iconBox.innerHTML = icon('photos', 22);
      zone?.classList.remove('has-file');
      if (note) note.textContent = 'File too large · Max 2 MB allowed';
    }
    toast('Photo must be 2 MB or smaller.');
    return;
  }
  let chosenFile = file;
  if (file && isProfileCropTarget) {
    const isAlbum = formEl?.dataset.form === 'add-memory';
    try {
      const { openPhotoCropper } = await loadCropper();
      const cropped = await openPhotoCropper(file, isAlbum
        ? { title: 'Adjust album photo', intro: 'Drag the photo and use the slider to frame your memory photo.', shape: 'square' }
        : { title: 'Adjust profile photo', intro: 'Drag the photo and use the slider to center the face inside the circle.', shape: 'circle' });
      if (!cropped) {
        if (!croppedPhotoMap.has(fileInput)) fileInput.value = '';
        return;
      }
      croppedPhotoMap.set(fileInput, cropped);
      chosenFile = cropped;
    } catch (err) {
      croppedPhotoMap.delete(fileInput);
      fileInput.value = '';
      toast(err.message);
      return;
    }
  }
  if (picker) {
    const preview = picker.querySelector('.form-photo-preview');
    const status = picker.querySelector('.form-photo-status') || picker.closest('.edit-hero-wrap, .member-identity-row')?.querySelector('.form-photo-status');
    const clearBtn = picker.querySelector('.photo-clear-btn');
    if (chosenFile && preview) {
      const url = URL.createObjectURL(chosenFile);
      preview.innerHTML = '<img src="' + url + '" alt="Selected profile preview">';
      if (status) status.textContent = chosenFile.name + ' (' + Math.max(1, Math.round(chosenFile.size / 1024)) + ' KB · cropped)';
      if (clearBtn) clearBtn.hidden = false;
    }
    if (formEl) updateEditHeroLive(formEl);
    return;
  }
  if (formEl?.classList.contains('profile-avatar-upload') && chosenFile) {
    toast('Uploading profile photo…');
    formEl.requestSubmit();
    return;
  }
  const zone = fileInput.closest('.dropzone');
  const note = zone?.querySelector('.dropzone-text small');
  const iconBox = zone?.querySelector('.dropzone-icon');
  if (!note) return;
  const count = fileInput.files?.length || 0;
  if (chosenFile && iconBox) {
    const url = URL.createObjectURL(chosenFile);
    iconBox.innerHTML = '<img class="dropzone-preview-img" src="' + url + '" alt="Selected photo">';
    zone.classList.add('has-file');
    note.textContent = chosenFile.name + ' · Cropped & ready to upload';
  } else {
    if (iconBox) iconBox.innerHTML = icon('photos', 22);
    zone.classList.remove('has-file');
    note.textContent = count ? count + (count === 1 ? ' photo selected' : ' photos selected') : t('photoHint');
  }
});

document.addEventListener('dragover', event => {
  const zone = event.target.closest?.('.dropzone');
  if (!zone) return;
  event.preventDefault();
  zone.classList.add('dragover');
});
document.addEventListener('dragleave', event => {
  const zone = event.target.closest?.('.dropzone');
  if (zone) zone.classList.remove('dragover');
});
document.addEventListener('drop', event => {
  const zone = event.target.closest?.('.dropzone');
  if (!zone) return;
  event.preventDefault();
  zone.classList.remove('dragover');
  const fileInput = zone.querySelector('input[type="file"]');
  if (fileInput && event.dataTransfer?.files?.length) {
    fileInput.files = event.dataTransfer.files;
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
  }
});

document.addEventListener('touchstart', event => {
  if (event.touches.length !== 2) {
    runtime.pinchState = null;
    return;
  }
  const viewport = event.target.closest?.('.tree-viewport');
  const diagram = viewport?.querySelector('.diagram');
  if (!viewport || !diagram) return;
  const [t1, t2] = event.touches;
  const startDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  if (startDist < 8) return;
  event.preventDefault();
  const startZoom = state.zoom || 1;
  const dRect = diagram.getBoundingClientRect();
  const midX = (t1.clientX + t2.clientX) / 2;
  const midY = (t1.clientY + t2.clientY) / 2;
  runtime.pinchState = {
    viewport,
    startDist,
    startZoom,
    docX: (midX - dRect.left) / startZoom,
    docY: (midY - dRect.top) / startZoom
  };
}, { passive: false });

document.addEventListener('touchmove', event => {
  if (!runtime.pinchState || event.touches.length < 2) return;
  const [t1, t2] = event.touches;
  const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  if (dist < 4) return;
  event.preventDefault();
  const ratio = dist / runtime.pinchState.startDist;
  const nextZoom = Math.min(2.0, Math.max(0.2, Math.round(runtime.pinchState.startZoom * ratio * 100) / 100));
  const midX = (t1.clientX + t2.clientX) / 2;
  const midY = (t1.clientY + t2.clientY) / 2;
  setTreeZoom(nextZoom, midX, midY, { docX: runtime.pinchState.docX, docY: runtime.pinchState.docY }, false);
}, { passive: false });

document.addEventListener('touchend', event => {
  if (!runtime.pinchState) return;
  if (event.touches.length < 2) {
    runtime.pinchState = null;
    requestAnimationFrame(drawConnectors);
  }
});

document.addEventListener('touchcancel', () => {
  if (!runtime.pinchState) return;
  runtime.pinchState = null;
  requestAnimationFrame(drawConnectors);
});

document.addEventListener('wheel', event => {
  if (!(event.ctrlKey || event.metaKey)) return;
  const viewport = event.target.closest?.('.tree-viewport');
  if (!viewport) return;
  event.preventDefault();
  const factor = event.deltaY < 0 ? 1.08 : 0.92;
  const nextZoom = Math.round((state.zoom || 1) * factor * 100) / 100;
  setTreeZoom(nextZoom, event.clientX, event.clientY);
}, { passive: false });

document.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.pointerType === 'touch') return;
  if (event.target.closest('button, a, input, select, textarea, .ui-select, .ui-date')) return;
  const viewport = event.target.closest?.('.tree-viewport');
  if (!viewport) return;
  runtime.panState = { viewport, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
  viewport.classList.add('grabbing');
});

document.addEventListener('pointermove', event => {
  if (!runtime.panState) return;
  runtime.panState.viewport.scrollLeft = runtime.panState.left - (event.clientX - runtime.panState.x);
  runtime.panState.viewport.scrollTop = runtime.panState.top - (event.clientY - runtime.panState.y);
});

const endPan = () => {
  if (!runtime.panState) return;
  runtime.panState.viewport.classList.remove('grabbing');
  runtime.panState = null;
};
document.addEventListener('pointerup', endPan);
document.addEventListener('pointercancel', endPan);
window.addEventListener('blur', endPan);

window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); runtime.installPrompt = event; });
window.addEventListener('appinstalled', () => { runtime.installPrompt = null; toast('Aalayam installed.'); });
window.addEventListener('online', () => { layout(); toast('Back online.'); });
window.addEventListener('offline', () => { layout(); toast('You’re offline. Connect to make changes.'); });

let resizeRaf = 0;
window.addEventListener('resize', () => {
  syncViewport();
  if (!resizeRaf) {
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      drawConnectors();
    });
  }
});
window.addEventListener('beforeprint', drawConnectors);
window.visualViewport?.addEventListener('resize', syncViewport);
window.visualViewport?.addEventListener('scroll', syncViewport);
syncDockedBannerClasses();

document.addEventListener('focusin', event => {
  const target = event.target;
  const openDate = document.querySelector('.ui-date.open');
  if (openDate && target instanceof Node && !openDate.contains(target)) {
    closeSelects();
  }
  if (!(target instanceof HTMLElement) || !target.matches('input:not([type="file"]):not([type="hidden"]), textarea, select')) return;
  syncViewport();
  setTimeout(() => {
    syncViewport();
    if (document.activeElement === target) {
      target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
    }
  }, 240);
});
document.addEventListener('focusout', () => setTimeout(syncViewport, 120));

window.aalayamHandleNativeBack = function aalayamHandleNativeBack() {
  if (document.querySelector('.ui-select.open, .ui-date.open')) {
    closeSelects();
    return true;
  }
  if (dialog.open) {
    const otpVerifyForm = dialog.querySelector('form[data-form="auth-otp-verify"]');
    if (otpVerifyForm && state.otpPending) {
      authDialog(state.otpPending.signup ? 'otp-email' : 'otp', '', { signup: Boolean(state.otpPending.signup) });
      return true;
    }
    if (returnToProfileIfPending()) return true;
    closeDialog();
    return true;
  }
  const sidebarEl = document.querySelector('.sidebar.mobile-open');
  if (sidebarEl) {
    sidebarEl.classList.remove('mobile-open');
    document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded', 'false');
    return true;
  }
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch?.(() => {});
    return true;
  }
  if (state.view === 'tree' && state.treeMode !== 'tree') {
    state.treeMode = 'tree';
    state.focusMemberId = null;
    layout();
    return true;
  }
  if (state.view !== 'tree') {
    state.view = 'tree';
    layout();
    return true;
  }
  if (!state.user && (state.previewDemo || state.draftMode)) {
    state.previewDemo = false;
    state.draftMode = false;
    layout();
    return true;
  }
  if (location.pathname !== '/' && location.pathname !== '/index.html') {
    return false;
  }
  const now = Date.now();
  if (now - runtime.lastNativeBackAt < 2000) {
    runtime.lastNativeBackAt = 0;
    return 'exit';
  }
  runtime.lastNativeBackAt = now;
  toast('Press back again to exit');
  return true;
};

async function routeLink() {
  const value = location.hash.slice(1);
  const cleanUrl = () => location.pathname + location.search;
  if (value === 'google-unavailable') { history.replaceState(null, '', cleanUrl()); toast('Google sign-in is not configured in .env yet.'); return; }
  if (value === 'google-error') { history.replaceState(null, '', cleanUrl()); toast('Google sign-in could not be completed. Please try again.'); return; }
  if (value.startsWith('share=')) {
    const shareToken = value.slice(6).trim();
    const hadPriorTree = Boolean(state.tree || document.querySelector('#app .tree-panel'));
    if (dialog.open) dialog.close();
    state.sharedMode = false;
    state.previewDemo = false;
    state.tree = null;
    state.open.clear();
    state.zoom = 1;
    state.view = 'tree';
    landingView();
    const handleShareError = err => {
      state.sharedMode = false;
      state.previewDemo = false;
      state.tree = null;
      state.open.clear();
      history.replaceState(null, '', cleanUrl());
      landingView();
      if (!hadPriorTree) {
        toast(err?.message || 'This shared link is invalid, expired, or has been revoked.');
        return;
      }
      modal('Share link unavailable', '<p class="modal-intro">' + esc(err?.message || 'This shared link is invalid, expired, or has been revoked.') + '</p>' +
        '<div class="form-actions">' + (state.user ? act('back-workspace', 'Back to my workspace', '', 'primary') : act('register', 'Start your own tree', 'plus', 'primary') + act('close', 'Close', '', 'outline')) + '</div>');
    };
    if (!shareToken) {
      handleShareError({ message: 'This family share link is incomplete or invalid.' });
      return;
    }
    try {
      const shared = await api('/api/share/' + encodeURIComponent(shareToken));
      state.sharedMode = true;
      state.previewDemo = false;
      state.tree = shared;
      state.open.clear();
      state.zoom = 1;
      state.view = 'tree';
      layout();
    } catch (error) {
      handleShareError(error);
    }
    return;
  }
  if (value.startsWith('invite=')) {
    const invToken = value.slice(7);
    history.replaceState(null, '', cleanUrl());
    if (invToken) await (await loadSharing()).inviteLandingModal(invToken, loadAccount);
    return;
  }
  if (value.startsWith('claim=')) {
    const claimToken = value.slice(6);
    history.replaceState(null, '', cleanUrl());
    if (claimToken) await (await loadSharing()).claimLandingModal(claimToken);
    return;
  }
  if (!/^(verify=|reset=|plans$|billing-success$)/.test(value)) return;
  history.replaceState(null, '', cleanUrl());
  if (value.startsWith('verify=')) {
    try {
      await api('/api/auth/verify', 'POST', { token: value.slice(7) });
      toast('Email verified. Sign in to continue.');
      authDialog('login');
    } catch (error) { toast(error.message); authDialog('resend'); }
  } else if (value.startsWith('reset=')) authDialog('reset', value.slice(6));
  else {
    await openPlans();
    if (value === 'billing-success') {
      toast('Checkout completed. Checking your subscription…');
      for (let attempt = 0; attempt < 8 && state.user?.plan !== 'premium'; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 1400));
        const result = await api('/api/session');
        if (result.user?.plan === 'premium') {
          state.user = result.user;
          layout();
          if (dialog.open) await openPlans();
          toast('Your Premium plan is active.');
          return;
        }
      }
    }
  }
}

async function start() {
  initTheme();
  try {
    await ensureLang(getLang());
    await loadAccount('', { silent: true });
    await routeLink().catch(error => toast(error.message));
  } catch {
    layout();
    toast('Aalayam could not connect. You can explore the sample tree.');
  } finally {
    document.documentElement.classList.remove('app-boot-loading');
  }
  if ('serviceWorker' in navigator && !isNativeApp()) navigator.serviceWorker.register('/sw.js').catch(console.error);
}

window.addEventListener('hashchange', () => routeLink().catch(error => toast(error.message)));
syncViewport();
start();
