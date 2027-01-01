import { esc, icon } from '../core/icons.js';
import { getLang, t } from '../core/i18n.js';
import {
  DRAFT_MEMBER_LIMIT,
  activeMeId,
  canEditTree,
  croppedPhotoMap,
  demo,
  dialog,
  isAdFree,
  isAndroidPlayBilling,
  isDraft,
  isNativeApp,
  isPremium,
  isTreeOwner,
  memberCap,
  runtime,
  state,
  supportAddress,
  treeLimit
} from '../core/state.js';
import { api, mediaUrl, setNativeSessionToken, getNativeSessionToken, toast } from '../core/api.js';
import { formatDate, formatDateIST, initials } from '../core/format.js';
import { ancestorsOfMap, computeRelationsFrom, memberMap, relationLabel } from '../core/relations.js';
import { hasSavedDraft, importDraftIfNeeded, loadDraft, showDraftLimitGate, signInGate } from '../core/draft.js';
import {
  act,
  avatar,
  form,
  genderPills,
  googleButton,
  hydrateVoicePlayers,
  input,
  langToggleMarkup,
  modal,
  personRow,
  photoImage,
  themeToggleMarkup,
  tool,
  uiSelect
} from '../core/ui.js';
import { enterDraftMode, layout } from './tree.js';

export function startOtpCooldown() {
  clearInterval(runtime.otpCountdownTimer);
  const update = () => {
    const btn = dialog.querySelector('[data-action="resend-otp"]');
    if (!dialog.open || !btn) { clearInterval(runtime.otpCountdownTimer); runtime.otpCountdownTimer = null; return; }
    const remaining = Math.max(0, Math.ceil(((state.otpPending?.cooldownUntil || 0) - Date.now()) / 1000));
    btn.disabled = remaining > 0;
    btn.textContent = remaining > 0 ? t('resendCode') + ' (' + remaining + 's)' : t('resendCode');
    if (remaining <= 0) { clearInterval(runtime.otpCountdownTimer); runtime.otpCountdownTimer = null; }
  };
  update();
  if ((state.otpPending?.cooldownUntil || 0) > Date.now()) {
    runtime.otpCountdownTimer = setInterval(update, 500);
  }
}

export function authStepsMarkup(step) {
  const steps = [t('stepName'), t('stepEmail'), t('stepVerify')];
  return '<div class="auth-steps" aria-label="Sign up steps">' +
    steps.map((label, idx) => {
      const n = idx + 1;
      const cls = n < step ? 'done' : n === step ? 'active' : '';
      return '<span class="auth-step ' + cls + '">' + esc(label) + '</span>';
    }).join('') + '</div>';
}

export function authDialog(mode, token = '', opts = {}) {
  clearInterval(runtime.otpCountdownTimer);
  runtime.otpCountdownTimer = null;
  if (mode === 'otp-email' && !state.otpPending?.name) mode = 'otp-name';
  if (mode === 'otp-verify' && !state.otpPending?.email) mode = state.otpPending?.signup ? 'otp-email' : 'otp';
  const isOtpName = mode === 'otp-name';
  const isOtpEmail = mode === 'otp-email';
  const isOtp = mode === 'otp';
  const isOtpVerify = mode === 'otp-verify';
  const isLogin = mode === 'login';
  const signup = mode === 'register' || isOtpName || isOtpEmail || (isOtp && Boolean(opts.signup)) || (isOtpVerify && Boolean(state.otpPending?.signup));
  if (isOtp) state.otpPending = { ...(state.otpPending || {}), signup: Boolean(opts.signup) };
  if (isOtpName || isOtpEmail) state.otpPending = { ...(state.otpPending || {}), signup: true };
  const hasEmail = ['register', 'login', 'forgot', 'resend', 'otp', 'otp-email'].includes(mode);
  const hasPassword = ['register', 'login', 'reset'].includes(mode);
  const titles = {
    'otp-name': t('createAccount'),
    'otp-email': t('createAccount'),
    otp: signup ? t('createAccount') : t('emailOtpTitle'),
    'otp-verify': t('verifyCodeTitle'),
    login: t('welcomeBack'),
    register: t('createAccount'),
    forgot: 'Reset your password',
    resend: 'Resend verification',
    reset: 'Choose a new password'
  };
  const labels = {
    'otp-name': t('continueBtn'),
    'otp-email': t('sendCode'),
    otp: t('sendCode'),
    'otp-verify': t('verifyContinue'),
    login: t('signIn'),
    register: t('createAccount'),
    forgot: 'Send reset link',
    resend: 'Send verification link',
    reset: 'Save password'
  };
  const gBtn = googleButton();
  const langBar = (isLogin || mode === 'register' || isOtp || isOtpName)
    ? '<div class="landing-lang"><small>' + t('chooseLangLogin') + '</small>' + langToggleMarkup(getLang()) + '</div>' +
      (gBtn ? gBtn + '<div class="auth-divider"><span>' + t('orEmail') + '</span></div>' : '')
    : '';
  let fields = '';
  let formAction = 'auth-' + mode;
  let formExtras = '';
  let links = '';
  const draftNote = (hasSavedDraft() && (isOtpName || isOtp || mode === 'register'))
    ? '<p class="modal-intro draft-auth-note">' + t('saveDraftPrompt') + '</p>'
    : '';
  if (isOtpName) {
    fields = authStepsMarkup(1) + draftNote +
      '<p class="modal-intro">' + t('signupNamePrompt') + '</p>' +
      input(t('yourName'), 'name', state.otpPending?.name || '', { max: 100, auto: 'name', required: true, placeholder: 'e.g. Meera Nair' });
    formAction = 'auth-otp-name';
    links = act('otp', t('alreadyAccountSignIn'), '', 'text-button') +
      act('password-register', t('usePassword'), '', 'text-button');
  } else if (isOtpEmail) {
    fields = authStepsMarkup(2) +
      '<p class="modal-intro">Hi <strong>' + esc(state.otpPending.name) + '</strong>, ' + t('signupEmailPrompt') + '</p>' +
      '<input type="hidden" name="name" value="' + esc(state.otpPending.name) + '">' +
      input(t('emailAddr'), 'email', state.otpPending?.email || '', { type: 'email', max: 254, auto: 'email', required: true });
    formAction = 'auth-otp-send';
    formExtras = act('otp-name', t('backBtn'), '', 'outline');
    links = act('otp', t('alreadyAccountSignIn'), '', 'text-button') +
      act('password-register', t('usePassword'), '', 'text-button');
  } else if (isOtp) {
    fields = draftNote + '<p class="modal-intro">' + t('otpIntro') + '</p>';
    fields += input(t('emailAddr'), 'email', state.otpPending?.email || '', { type: 'email', max: 254, auto: 'email', required: true });
    formAction = 'auth-otp-send';
    links = act('otp-name', 'Create account', '', 'text-button') +
      act('password-login', t('usePassword'), '', 'text-button');
  } else if (isOtpVerify) {
    const pending = state.otpPending;
    fields = (pending.signup ? authStepsMarkup(3) : '') +
      '<p class="modal-intro">' + t('otpSentNote') + ' <strong class="otp-target">' + esc(pending.email) + '</strong></p>' +
      '<input type="hidden" name="email" value="' + esc(pending.email) + '">' +
      '<input type="hidden" name="name" value="' + esc(pending.name || '') + '">' +
      input(t('otpCodeLabel'), 'code', '', { type: 'text', min: 6, max: 6, inputMode: 'numeric', pattern: '[0-9]{6}', auto: 'one-time-code', className: 'otp-input', placeholder: '••••••', required: true });
    formAction = 'auth-otp-verify';
    links = '<button type="button" class="button text-button" data-action="resend-otp">' + t('resendCode') + '</button>' +
      act('otp-change', t('changeEmail'), '', 'text-button') +
      act(pending.signup ? 'otp-name' : 'password-login', pending.signup ? 'Edit name' : t('usePassword'), '', 'text-button');
  } else {
    fields = mode === 'register'
      ? (draftNote || '<p class="modal-intro">Create an account to save your private family tree.</p>') + input(t('yourName'), 'name', '', { max: 100, auto: 'name', required: true })
      : '';
    if (hasEmail) fields += input(t('emailAddr'), 'email', '', { type: 'email', max: 254, auto: 'email', required: true });
    if (hasPassword) fields += input(t('passwordLabel'), 'password', '', { type: 'password', min: isLogin ? 0 : 12, max: 128,
      auto: isLogin ? 'current-password' : 'new-password', required: true }) + (isLogin ? '' : '<small class="field-note">Use at least 12 characters.</small>');
    links = act(mode === 'register' ? 'otp-name' : 'otp', t('useEmailOtp'), '', 'text-button') +
      (isLogin
        ? act('password-register', 'Create account', '', 'text-button') +
          (state.emailEnabled ? act('forgot', 'Forgot password?', '', 'text-button') + act('resend', 'Resend verification', '', 'text-button') : '')
        : act('password-login', 'Back to sign in', '', 'text-button'));
  }
  modal(titles[mode], langBar + form(formAction, token, fields, labels[mode], formExtras) + '<div class="auth-links">' + links + '</div>', { focus: 'input:not([type="hidden"])' });
  if (isOtpVerify) startOtpCooldown();
}

export function openSaveAuth(notice = '') {
  authDialog(state.emailEnabled ? 'otp' : 'login', '', { signup: false });
  if (notice) toast(notice);
}

export async function loadAccount(preferredId = '', opts = {}) {
  Object.assign(state, await api('/api/session', 'GET', undefined, opts));
  if (state.user) localStorage.setItem('kinfolk_has_session', '1');
  else localStorage.removeItem('kinfolk_has_session');
  if (!state.user && getNativeSessionToken()) setNativeSessionToken('');
  state.view = 'tree';
  state.open.clear();
  state.zoom = 1;
  if (!state.user) {
    state.trees = [];
    state.tree = state.draftMode ? loadDraft() : demo;
  } else {
    state.draftMode = false;
    const pendingInvite = sessionStorage.getItem('kinfolk_pending_invite');
    if (pendingInvite) {
      sessionStorage.removeItem('kinfolk_pending_invite');
      try {
        const joined = await api('/api/invite/' + encodeURIComponent(pendingInvite) + '/accept', 'POST', undefined, { silent: true });
        if (joined?.treeId) preferredId = joined.treeId;
      } catch {}
    }
    const importedId = await importDraftIfNeeded();
    if (importedId) preferredId = importedId;
    const { trees } = await api('/api/trees', 'GET', undefined, opts);
    state.trees = trees;
    const savedLastId = localStorage.getItem('kinfolk_last_tree_' + state.user.id) || '';
    const id = trees.find(tree => tree.id === preferredId)?.id || trees.find(tree => tree.id === savedLastId)?.id || trees[0]?.id;
    state.tree = id ? await api('/api/trees/' + id, 'GET', undefined, opts) : null;
    if (state.tree?.id) localStorage.setItem('kinfolk_last_tree_' + state.user.id, state.tree.id);
    if (importedId && state.tree?.members?.length) {
      for (const m of state.tree.members) {
        if (m.parentId) state.open.add(m.parentId);
        if (m.otherParentId) state.open.add(m.otherParentId);
      }
    }
  }
  layout();
  if (isAndroidPlayBilling() && state.user && state.playBilling?.enabled && !runtime.playRestoreRan) {
    runtime.playRestoreRan = true;
    import('../features/billing.js').then(m => m.restorePlayPurchases(true)).catch(() => {});
  }
}

export async function loadTree(id, reset = false) {
  const current = ++runtime.treeRequest;
  const tree = await api('/api/trees/' + id);
  if (current !== runtime.treeRequest) return;
  state.tree = tree;
  if (state.user?.id && tree?.id) localStorage.setItem('kinfolk_last_tree_' + state.user.id, tree.id);
  if (reset) {
    state.open.clear();
    state.zoom = 1;
    state.view = 'tree';
  }
  const members = memberMap();
  state.open = new Set([...state.open].filter(memberId => members.has(memberId)));
  layout();
  if (isAndroidPlayBilling() && state.user && state.playBilling?.enabled && !runtime.playRestoreRan) {
    runtime.playRestoreRan = true;
    import('../features/billing.js').then(m => m.restorePlayPurchases(true)).catch(() => {});
  }
}

export function treeList() {
  const cap = treeLimit();
  const countNote = state.user
    ? '<p class="modal-intro">' + (cap === Infinity ? state.trees.length + ' family trees · Unlimited' : state.trees.length + ' / ' + cap + (cap === 1 ? ' family tree' : ' family trees')) + '</p>'
    : (isDraft() ? '<p class="modal-intro">You are editing a local draft. Sign in to save or manage multiple trees.</p>' : '');
  const listTrees = state.user ? state.trees : isDraft() ? [state.tree] : [{ id: 'demo', name: demo.name }];
  const treeRoleBadge = tr => tr.role && tr.role !== 'owner' ? ' · ' + (tr.role === 'editor' ? 'Editor' : 'Viewer') : '';
  modal('Your family trees', countNote + '<div class="modal-list">' +
    listTrees.map(tree =>
      '<button type="button" class="person-row" data-action="select-tree" data-id="' + esc(tree.id) + '">' + icon('tree') +
      '<span><strong>' + esc(tree.name) + '</strong>' + (treeRoleBadge(tree) ? '<small>' + esc(treeRoleBadge(tree).slice(3)) + '</small>' : '') + '</span>' +
      icon(tree.id === state.tree?.id ? 'check' : 'chevron', 17) + '</button>').join('') +
    '</div><div class="form-actions">' + act('new-tree', 'Create family tree', 'plus', 'primary') +
    (state.user && state.trees.length > 1 && canEditTree() ? act('merge-tree', 'Merge another tree', 'merge', 'outline') : '') + '</div>');
}

export function treeForm(edit) {
  if (!state.user && !(isDraft() && edit)) {
    const preview = '<label>Family tree name<input type="text" tabindex="-1" value="My Extended Family" readonly></label>' +
      '<div class="form-actions"><span class="button primary">Create tree</span></div>';
    modal('Create a family tree', signInGate(preview,
      'Sign in to create multiple family trees',
      'Save your current tree and create additional family trees after signing in.',
      { btnLabel: 'Sign in to continue' }));
    return;
  }
  modal(edit ? 'Rename family tree' : 'Create a family tree', form(edit ? 'rename-tree' : 'new-tree', edit ? state.tree.id : '',
    input('Family tree name', 'name', edit ? state.tree.name : '', { max: 100, required: true }), edit ? 'Save name' : 'Create tree'), { focus: 'input' });
}

export function childPickerMarkup(id, membersList, selectedIds = [], excludedIds = new Set()) {
  if (!membersList.length) return '';
  const byId = new Map(membersList.map(m => [m.id, m]));
  const ancestors = id ? ancestorsOfMap(byId, id) : new Set();
  const selSet = new Set(selectedIds);
  const candidates = membersList.filter(m => m.id !== id && !excludedIds.has(m.id) && !ancestors.has(m.id));
  if (!candidates.length) return '';
  const rows = candidates.map(m => {
    const checked = selSet.has(m.id);
    const hasTwoOtherParents = Boolean(m.parentId && m.otherParentId && m.parentId !== id && m.otherParentId !== id);
    const disabled = hasTwoOtherParents && !checked;
    const sub = disabled ? 'Already has 2 parents' : (m.birth ? t('born') + ' ' + m.birth.slice(0, 4) : '');
    return '<label class="child-check-row' + (disabled ? ' is-disabled' : '') + '">' +
      '<input type="checkbox" name="childIds" value="' + esc(m.id) + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '>' +
      '<span><strong>' + esc(m.name) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>';
  }).join('');
  const count = candidates.filter(m => selSet.has(m.id)).length;
  return '<details class="more-fields children-picker-wrap" data-child-picker' + (count ? ' open' : '') + '>' +
    '<summary><span>Children in tree</span><span class="children-count-badge">' + (count ? count + ' selected' : 'Optional') + '</span></summary>' +
    '<div class="more-fields-body">' +
    (candidates.length > 6 ? '<input type="search" class="children-search" placeholder="Filter members…" autocomplete="off">' : '') +
    '<div class="children-check-list">' + rows + '</div>' +
    '</div></details>';
}

export function memberForm(id, preset = {}) {
  if (!canEditTree()) return enterDraftMode();
  if (!id && isDraft() && (state.tree?.members?.length || 0) >= DRAFT_MEMBER_LIMIT) {
    return showDraftLimitGate(openSaveAuth);
  }
  const membersList = state.tree?.members || [];
  const membersById = memberMap();
  const current = membersById.get(id);
  const memberItems = emptyLabel => [{ value: '', label: emptyLabel },
    ...membersList.filter(member => member.id !== id).map(member => ({ value: member.id, label: member.name }))];
  const genderValue = current ? (current.gender || '') : (preset.gender || '');
  const isFirstMember = !current && !membersList.length;
  if (isFirstMember) {
    modal(preset.title || 'Add first family member',
      '<p class="modal-intro">Start with the first person — you can add parents, a spouse, and children right from their card.</p>' +
      form('save-member', '',
        input(t('fullName'), 'name', '', { max: 120, required: true, placeholder: 'e.g. Meera Nair' }) +
        genderPills(genderValue),
        t('addMember')),
      { focus: 'input' });
    return;
  }
  const relTarget = preset.relTargetId ? membersById.get(preset.relTargetId) : null;
  const relKind = preset.relKind || '';
  let modeTabsMarkup = '';
  let coParentSpouseBox = '';
  let insertOptions = [];
  let mode = preset.mode || 'create';
  if (relTarget && relKind) {
    runtime.activeRelPreset = { ...preset };
    const existingParents = [relTarget.parentId, relTarget.otherParentId].map(pid => membersById.get(pid)).filter(Boolean);
    const existingChildren = membersList.filter(m => m.parentId === relTarget.id || m.otherParentId === relTarget.id);
    const canCreate = relKind === 'parent' ? existingParents.length < 2 : true;
    const canLink = canCreate && membersList.length > 1;
    insertOptions = relKind === 'parent' ? existingParents : relKind === 'child' ? existingChildren : [];
    const canInsert = insertOptions.length > 0;
    if (mode === 'create' && !canCreate) mode = canInsert ? 'insert' : 'create';
    if (mode === 'link' && !canLink) mode = canCreate ? 'create' : 'insert';
    if (mode === 'insert' && !canInsert) mode = canCreate ? 'create' : 'link';
    const tabs = [];
    if (canCreate) tabs.push({ id: 'create', label: 'Create new' });
    if (canLink) tabs.push({ id: 'link', label: 'Link existing' });
    if (canInsert) tabs.push({ id: 'insert', label: 'Insert between' });
    if (tabs.length > 1) {
      modeTabsMarkup = '<div class="rel-mode-tabs" role="tablist" aria-label="How to connect relative">' +
        tabs.map(tb => '<button type="button" role="tab" aria-selected="' + (mode === tb.id) + '" tabindex="' + (mode === tb.id ? '0' : '-1') +
          '" class="rel-mode-tab' + (mode === tb.id ? ' active' : '') + '" data-action="rel-mode" data-mode="' + tb.id + '">' + tb.label + '</button>').join('') +
        '</div>';
    }
    if (relKind === 'parent' && existingParents.length === 1 && !existingParents[0].spouseId && mode !== 'insert') {
      const p1 = existingParents[0];
      coParentSpouseBox = '<label class="rel-check-row"><input type="checkbox" name="linkSpouseWithParentId" value="' + esc(p1.id) + '" checked>' +
        '<span>Also link as spouse of <strong>' + esc(p1.name) + '</strong></span></label>';
    }
    if (mode === 'link') {
      const targetAncestors = ancestorsOfMap(membersById, relTarget.id);
      const existingParentIds = new Set(existingParents.map(p => p.id));
      const existingChildIds = new Set(existingChildren.map(c => c.id));
      const eligible = membersList.filter(m => {
        if (m.id === relTarget.id) return false;
        if (relKind === 'parent') {
          if (existingParentIds.has(m.id) || relTarget.spouseId === m.id) return false;
          return !ancestorsOfMap(membersById, m.id).has(relTarget.id);
        }
        if (relKind === 'child') {
          if (existingChildIds.has(m.id) || relTarget.spouseId === m.id || targetAncestors.has(m.id)) return false;
          return !(m.parentId && m.otherParentId);
        }
        if (relKind === 'spouse') {
          return !existingParentIds.has(m.id) && !existingChildIds.has(m.id) && relTarget.spouseId !== m.id;
        }
        if (relKind === 'sibling') {
          const tHasParents = existingParents.length > 0;
          const mParents = [m.parentId, m.otherParentId].filter(Boolean);
          if (mParents.some(p => existingParentIds.has(p))) return false;
          return tHasParents ? mParents.length === 0 : mParents.length > 0;
        }
        return true;
      });
      const roleWord = relKind === 'parent' ? 'parent' : relKind === 'child' ? 'child' : relKind === 'spouse' ? 'spouse / partner' : 'sibling';
      const emptyMsg = relKind === 'sibling' && !existingParents.length
        ? 'No member with parents found yet. Add a parent to either person first so they share a parent branch.'
        : 'No eligible members in this tree to link as ' + roleWord + '.';
      const linkBody = eligible.length
        ? '<input type="hidden" name="kind" value="' + esc(relKind) + '">' +
          '<p class="modal-intro">Choose an existing member from your tree to link as <strong>' + esc(roleWord) + '</strong> of <strong>' + esc(relTarget.name) + '</strong>.</p>' +
          '<div class="ui-field"><span class="ui-field-label">Existing family member</span>' +
          uiSelect('targetId', eligible.map(m => ({ value: m.id, label: m.name + (m.birth ? ' (' + m.birth.slice(0, 4) + ')' : '') })), eligible[0].id, { searchable: eligible.length > 5 }) + '</div>' +
          coParentSpouseBox
        : '<p class="modal-intro">' + esc(emptyMsg) + '</p>';
      modal(preset.title || ('Link ' + roleWord), modeTabsMarkup + (eligible.length
        ? form('link-relative', relTarget.id, linkBody, 'Link ' + roleWord)
        : linkBody + '<div class="form-actions">' + act('close', t('cancel'), '', 'outline') + '</div>'));
      return;
    }
    if (mode === 'insert') {
      const insertSource = preset.insertSource || 'new';
      const selAnchorId = preset.insertAnchorId || insertOptions[0].id;
      const anchorSelectLabel = relKind === 'parent' ? 'Insert below parent' : 'Insert above child';
      const anchorField = insertOptions.length > 1
        ? '<div class="ui-field"><span class="ui-field-label">' + anchorSelectLabel + '</span>' +
          uiSelect('insertAnchorId', insertOptions.map(m => ({ value: m.id, label: m.name })), selAnchorId, { searchable: false }) + '</div>'
        : '<input type="hidden" name="insertAnchorId" value="' + esc(selAnchorId) + '">' +
          '<p class="modal-intro">Insert an intermediate generation between <strong>' +
          esc(relKind === 'parent' ? insertOptions[0].name : relTarget.name) + '</strong> and <strong>' +
          esc(relKind === 'parent' ? relTarget.name : insertOptions[0].name) + '</strong>.</p>';
      const excludedExisting = new Set([relTarget.id, ...insertOptions.map(o => o.id)]);
      const eligibleExisting = membersList.filter(m => {
        if (excludedExisting.has(m.id)) return false;
        const mAnc = ancestorsOfMap(membersById, m.id);
        if (relKind === 'parent') return !mAnc.has(relTarget.id);
        return !ancestorsOfMap(membersById, relTarget.id).has(m.id);
      });
      const sourceTabs = eligibleExisting.length
        ? '<div class="insert-source-row">' +
          '<button type="button" class="button ' + (insertSource === 'new' ? 'primary' : 'outline') + '" data-action="insert-source" data-source="new">Create new person</button>' +
          '<button type="button" class="button ' + (insertSource === 'existing' ? 'primary' : 'outline') + '" data-action="insert-source" data-source="existing">Use existing person</button>' +
          '</div>'
        : '';
      if (insertSource === 'existing' && eligibleExisting.length) {
        const existingFormBody = '<input type="hidden" name="kind" value="insert-between">' +
          '<input type="hidden" name="insertDirection" value="' + esc(relKind) + '">' +
          anchorField +
          '<div class="ui-field"><span class="ui-field-label">Person to place in between</span>' +
          uiSelect('targetId', eligibleExisting.map(m => ({ value: m.id, label: m.name })), eligibleExisting[0].id, { searchable: eligibleExisting.length > 5 }) + '</div>';
        modal('Insert generation', modeTabsMarkup + sourceTabs + form('link-relative', relTarget.id, existingFormBody, 'Insert between'));
        return;
      }
      const insertCreateBody = '<input type="hidden" name="insertDirection" value="' + esc(relKind) + '">' +
        '<input type="hidden" name="insertTargetId" value="' + esc(relTarget.id) + '">' +
        anchorField +
        input(t('fullName'), 'name', '', { max: 120, required: true }) +
        genderPills(genderValue) +
        '<div class="form-pair">' + input(t('birthDate'), 'birth', '', { type: 'date' }) +
        input(t('deathDate'), 'death', '', { type: 'date' }) + '</div>';
      modal('Insert generation', modeTabsMarkup + sourceTabs + form('save-member', '', insertCreateBody, 'Insert member'), { focus: 'input[name="name"]' });
      return;
    }
  } else {
    runtime.activeRelPreset = null;
  }
  const cap = isDraft() ? DRAFT_MEMBER_LIMIT : memberCap();
  const used = membersList.length;
  const planLabel = isDraft() ? t('draftWs') : state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan';
  const usageNote = !current && cap !== Infinity
    ? '<div class="member-usage-pill' + (used >= cap ? ' at-limit' : '') + '"><span><strong>' + used + ' / ' + cap + '</strong> members in this tree · ' + planLabel + '</span>' +
      (isDraft() ? act('save-account', t('saveAndSync'), 'arrow', 'outline') : (used >= cap ? act('plans', 'Upgrade', 'crown', 'outline') : '')) + '</div>'
    : '';
  const photoCap = state.user ? (state.user.plan === 'premium' ? Infinity : state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos) : 0;
  const membersWithPhoto = membersList.filter(m => m.photos?.length && m.id !== id).length;
  const existingPhoto = current?.photos?.[0];
  const photoHint = isDraft()
    ? 'Sign in to save profile photos'
    : photoCap === Infinity
      ? 'Optional · Max 2 MB'
      : membersWithPhoto + ' / ' + photoCap + ' photo slots';
  const photoAvatarHtml = '<div class="avatar large form-photo-preview" data-default="' + esc(current ? initials(current.name) : '') + '">' +
    (existingPhoto ? photoImage(existingPhoto, current.name) : icon('photos', 22)) + '</div>';
  const inlinePhotoPicker = isDraft()
    ? '<div class="form-photo-picker form-photo-inline is-draft">' +
        '<button type="button" class="inline-photo-trigger" data-action="draft-photo-gate" aria-label="Sign in to add profile photo">' +
          photoAvatarHtml +
          '<span class="inline-photo-badge">' + icon('lock', 12) + '</span>' +
        '</button>' +
      '</div>'
    : '<div class="form-photo-picker form-photo-inline">' +
        '<label class="inline-photo-trigger" title="' + esc(existingPhoto ? 'Change profile photo' : 'Add profile photo') + '">' +
          photoAvatarHtml +
          '<span class="inline-photo-badge">' + icon('pencil', 12) + '</span>' +
          '<input class="sr-only" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/*">' +
        '</label>' +
        '<button type="button" class="button subtle photo-clear-btn" data-action="clear-picked-photo" hidden aria-label="Remove selected photo">' + icon('close', 13) + '</button>' +
      '</div>';

  const initParentId = current ? (current.parentId || '') : (preset.parentId || '');
  const initOtherParentId = current ? (current.otherParentId || '') : (preset.otherParentId || '');
  const initSpouseId = current ? (current.spouseId || '') : (preset.spouseId || '');
  const preselectedChildren = current
    ? membersList.filter(m => m.parentId === id || m.otherParentId === id).map(m => m.id)
    : [...new Set([...(preset.linkChildId ? [preset.linkChildId] : []), ...(preset.childIds || [])])];
  const excludedChildren = new Set([initParentId, initOtherParentId, initSpouseId].filter(Boolean));
  const childrenPicker = childPickerMarkup(id, membersList, preselectedChildren, excludedChildren);

  const hasDeath = Boolean(current?.death);
  const familyCount = [initSpouseId, initParentId, initOtherParentId].filter(Boolean).length + preselectedChildren.length;
  const heritageCount = [current?.anniversary, current?.nakshatra, current?.houseName, current?.occupation].filter(Boolean).length;
  const contactCount = [current?.phone, current?.address, current?.note].filter(Boolean).length;
  const activeTab = ['basics', 'family', 'heritage', 'contact'].includes(preset.initialTab) ? preset.initialTab : 'basics';

  const tabBtn = (tabId, label) => '<button type="button" role="tab" id="member-tab-' + tabId + '" aria-controls="member-panel-' + tabId +
    '" aria-selected="' + (activeTab === tabId) + '" tabindex="' + (activeTab === tabId ? '0' : '-1') +
    '" class="rel-mode-tab' + (activeTab === tabId ? ' active' : '') + '" data-member-tab="' + tabId + '">' + label + '</button>';

  const memberTabsMarkup = '<div class="rel-mode-tabs member-form-tabs" role="tablist" aria-label="Member details sections">' +
    tabBtn('basics', 'Basics') +
    tabBtn('family', 'Family' + (familyCount ? ' (' + familyCount + ')' : '')) +
    tabBtn('heritage', 'Heritage' + (heritageCount ? ' (' + heritageCount + ')' : '')) +
    tabBtn('contact', 'Contact' + (contactCount ? ' (' + contactCount + ')' : '')) +
  '</div>';

  const headerMeta = '';
  const hasProfileReturn = Boolean(runtime.profileReturn?.id || (dialog.open && dialog.classList.contains('profile-modal') && runtime.profileMemberId));
  const emptyHeroTitle = current ? t('editMember') : (preset.title || t('addNewMember'));
  const editComp = computeMemberCompletion(current || { name: '', gender: genderValue, photos: [], memories: [], voices: [] }, {
    spouse: initSpouseId ? { id: initSpouseId } : null,
    parents: [initParentId, initOtherParentId].filter(Boolean).map(pid => ({ id: pid })),
    children: preselectedChildren.map(cid => ({ id: cid }))
  });
  const editRingC = 226.19;
  const editRingOffset = +(editRingC * (1 - editComp.percent / 100)).toFixed(2);
  const editCoverEyebrow = current ? 'Editing profile' : (preset.title || t('addNewMember'));
  const editBackBtn = hasProfileReturn ? tool('modal-back', 'Back to profile', 'back') : '';
  const editHeroMarkup = '<div class="edit-hero-wrap" data-empty-title="' + esc(emptyHeroTitle) + '">' +
    '<div class="profile-hero-cover edit-hero-cover">' +
      '<div class="edit-cover-left">' + editBackBtn + '<span class="modal-eyebrow">' + esc(editCoverEyebrow) + '</span></div>' +
      '<div class="profile-cover-actions">' +
        '<span class="hero-cover-pill edit-completion-pill' + (editComp.percent === 100 ? ' is-complete' : '') + '" title="' + esc(editComp.planName) + '">' +
          '<span class="completion-dot"></span><span class="edit-pct-text">' + editComp.percent + '%</span>' +
        '</span>' +
        '<button type="button" class="hero-cover-icon" data-action="dismiss-dialog" aria-label="Close dialog" title="Close">' + icon('close', 17) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="profile-hero-avatar-ring edit-hero-avatar-ring">' +
      '<svg class="avatar-progress-ring' + (editComp.percent === 100 ? ' is-complete' : '') + '" data-ring-c="' + editRingC + '" viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle class="completion-track" cx="40" cy="40" r="36"/>' +
        '<circle class="completion-fill" cx="40" cy="40" r="36" stroke-dasharray="' + editRingC + '" stroke-dashoffset="' + editRingOffset + '"/>' +
      '</svg>' +
      inlinePhotoPicker +
    '</div>' +
    '<div class="edit-hero-identity">' +
      '<h2 id="dialog-title" class="profile-hero-name edit-hero-name">' + esc(current?.name || emptyHeroTitle) + '</h2>' +
      '<small class="form-photo-status edit-photo-status" data-default-hint="' + esc(photoHint) + '">' + esc(photoHint) + '</small>' +
    '</div>' +
  '</div>';

  const basicsPanel = '<div class="member-tab-panel" role="tabpanel" id="member-panel-basics" aria-labelledby="member-tab-basics" data-member-panel="basics"' + (activeTab === 'basics' ? '' : ' hidden') + '>' +
    input(t('fullName'), 'name', current?.name, { max: 120, required: true, placeholder: 'e.g. Meera Nair' }) +
    genderPills(genderValue) +
    input(t('birthDate'), 'birth', current?.birth, { type: 'date' }) +
    '<label class="rel-check-row memorial-toggle-row"><input type="checkbox" data-memorial-toggle' + (hasDeath ? ' checked' : '') + '>' +
      '<span>Passed away (In loving memory)</span></label>' +
    '<div class="memorial-date-wrap"' + (hasDeath ? '' : ' hidden') + '>' +
      input(t('deathDate'), 'death', current?.death, { type: 'date' }) +
    '</div>' +
  '</div>';

  const familyPanel = '<div class="member-tab-panel" role="tabpanel" id="member-panel-family" aria-labelledby="member-tab-family" data-member-panel="family"' + (activeTab === 'family' ? '' : ' hidden') + '>' +
    '<label>' + t('spouseSec') + uiSelect('spouseId', memberItems(t('noSpouse')), initSpouseId) + '</label>' +
    '<div class="form-pair">' +
      '<label>' + t('parentInTree') + uiSelect('parentId', memberItems(t('noParent')), initParentId) + '</label>' +
      '<label>' + t('secondParent') + uiSelect('otherParentId', memberItems(t('noSecondParent')), initOtherParentId) + '</label>' +
    '</div>' +
    childrenPicker +
  '</div>';

  const heritagePanel = '<div class="member-tab-panel" role="tabpanel" id="member-panel-heritage" aria-labelledby="member-tab-heritage" data-member-panel="heritage"' + (activeTab === 'heritage' ? '' : ' hidden') + '>' +
    '<div class="form-pair">' +
      input(t('anniversaryLabel'), 'anniversary', current?.anniversary, { type: 'date' }) +
      input(t('nakshatraLabel'), 'nakshatra', current?.nakshatra, { max: 60, placeholder: 'e.g. Rohini / രോഹിണി' }) +
    '</div>' +
    '<div class="form-pair">' +
      input(t('houseNameLabel'), 'houseName', current?.houseName, { max: 120 }) +
      input(t('occupationLabel'), 'occupation', current?.occupation, { max: 100 }) +
    '</div>' +
  '</div>';

  const contactPanel = '<div class="member-tab-panel" role="tabpanel" id="member-panel-contact" aria-labelledby="member-tab-contact" data-member-panel="contact"' + (activeTab === 'contact' ? '' : ' hidden') + '>' +
    '<div class="form-pair">' +
      input(t('phoneLabel'), 'phone', current?.phone, { type: 'tel', max: 40 }) +
      input(t('addressLabel'), 'address', current?.address, { max: 500, auto: 'off' }) +
    '</div>' +
    '<label>' + t('notesLabel') + '<textarea name="note" maxlength="3000" rows="3" placeholder="Stories, milestones, or personal notes…">' + esc(current?.note) + '</textarea></label>' +
  '</div>';

  const bodyFields = editHeroMarkup + modeTabsMarkup + usageNote +
    (preset.linkChildId ? '<input type="hidden" name="linkChildId" value="' + esc(preset.linkChildId) + '">' : '') +
    coParentSpouseBox +
    memberTabsMarkup +
    basicsPanel +
    familyPanel +
    heritagePanel +
    contactPanel;

  const focusSelector = preset.focusField
    ? (preset.focusField === 'birth'
        ? '[name="birth"] ~ .ui-date-trigger, .ui-field input[name="birth"] + .ui-date-trigger'
        : preset.focusField === 'gender'
          ? 'input[name="gender"]'
          : preset.focusField === 'note'
            ? 'textarea[name="note"]'
            : '[name="' + CSS.escape(preset.focusField) + '"]')
    : (activeTab === 'contact' ? 'input[name="address"]' : 'input[name="name"]');

  modal(current ? t('editMember') : (preset.title || t('addNewMember')),
    form('save-member', id, bodyFields,
      current ? t('saveChanges') : t('addMember'), act('close', t('cancel'), '', 'outline'), { stickyFooter: true }),
    { focus: focusSelector, className: 'member-form-modal', hideHead: true });
}

export function updateEditHeroLive(formEl) {
  if (!formEl || formEl.dataset.form !== 'save-member') return;
  const wrap = formEl.querySelector('.edit-hero-wrap');
  if (!wrap) return;
  const id = formEl.dataset.id || '';
  const current = id ? memberMap().get(id) : null;
  const nameVal = (formEl.querySelector('input[name="name"]')?.value || '').trim();
  const titleEl = wrap.querySelector('.edit-hero-name');
  if (titleEl) titleEl.textContent = nameVal || wrap.dataset.emptyTitle || t('addNewMember');
  const preview = wrap.querySelector('.form-photo-preview');
  const nextInitials = initials(nameVal || '');
  if (preview) {
    preview.dataset.default = nextInitials;
    if (!preview.querySelector('img, .sprite')) {
      preview.innerHTML = nextInitials ? esc(nextInitials) : icon('photos', 22);
    }
  }
  const photoInput = formEl.querySelector('input[name="photo"]');
  const hasPhoto = Boolean(current?.photos?.length || photoInput?.files?.length || (photoInput && croppedPhotoMap.has(photoInput)));
  const draftMember = {
    name: nameVal,
    gender: formEl.querySelector('input[name="gender"]:checked')?.value || '',
    birth: (formEl.querySelector('input[name="birth"]')?.value || '').trim(),
    photos: hasPhoto ? [{ id: 'pending' }] : [],
    nakshatra: (formEl.querySelector('input[name="nakshatra"]')?.value || '').trim(),
    anniversary: (formEl.querySelector('input[name="anniversary"]')?.value || '').trim(),
    houseName: (formEl.querySelector('input[name="houseName"]')?.value || '').trim(),
    occupation: (formEl.querySelector('input[name="occupation"]')?.value || '').trim(),
    phone: (formEl.querySelector('input[name="phone"]')?.value || '').trim(),
    address: (formEl.querySelector('input[name="address"]')?.value || '').trim(),
    note: (formEl.querySelector('textarea[name="note"]')?.value || '').trim(),
    memories: current?.memories || [],
    voices: current?.voices || []
  };
  const hasSpouse = Boolean(formEl.querySelector('input[name="spouseId"]')?.value);
  const hasParent = Boolean(formEl.querySelector('input[name="parentId"]')?.value || formEl.querySelector('input[name="otherParentId"]')?.value);
  const hasChild = Boolean(formEl.querySelectorAll('input[name="childIds"]:checked').length || formEl.querySelector('input[name="linkChildId"]')?.value);
  const comp = computeMemberCompletion(draftMember, {
    spouse: hasSpouse ? { id: '1' } : null,
    parents: hasParent ? [{ id: '1' }] : [],
    children: hasChild ? [{ id: '1' }] : []
  });
  const pill = wrap.querySelector('.edit-completion-pill');
  const ring = wrap.querySelector('.avatar-progress-ring');
  const fill = ring?.querySelector('.completion-fill');
  if (pill) {
    pill.classList.toggle('is-complete', comp.percent === 100);
    const span = pill.querySelector('.edit-pct-text');
    if (span) span.textContent = comp.percent + '%';
  }
  if (ring && fill) {
    ring.classList.toggle('is-complete', comp.percent === 100);
    const r = Number(ring.dataset.ringC || 226.19);
    fill.setAttribute('stroke-dashoffset', (r * (1 - comp.percent / 100)).toFixed(2));
  }
}

export function computeMemberCompletion(member, rels = {}) {
  const planName = !state.user
    ? (isDraft() ? 'Local draft' : 'Tree preview')
    : isPremium()
      ? 'Aalayam Premium'
      : isAdFree()
        ? 'Heritage Pack'
        : 'Free plan';
  const hasUser = Boolean(state.user);
  const items = [
    { key: 'name', label: t('fullName'), section: 'Basics', done: Boolean(member.name?.trim()), jumpType: 'edit', tab: 'basics', field: 'name' },
    { key: 'gender', label: t('gender'), section: 'Basics', done: Boolean(member.gender), jumpType: 'edit', tab: 'basics', field: 'gender' },
    { key: 'birth', label: t('birthDate'), section: 'Basics', done: Boolean(member.birth), jumpType: 'edit', tab: 'basics', field: 'birth' },
    ...(hasUser ? [{ key: 'photo', label: 'Profile photo', section: 'Basics', done: Boolean(member.photos?.length), jumpType: 'edit', tab: 'basics', field: 'photo' }] : []),
    { key: 'family', label: 'Family connection (Spouse, Parent, or Child)', section: 'Family', done: Boolean(rels.spouse || rels.parents?.length || rels.children?.length), jumpType: 'profile-tab', tab: 'family' },
    { key: 'nakshatra', label: t('nakshatraLabel'), section: 'Heritage', done: Boolean(member.nakshatra?.trim()), jumpType: 'edit', tab: 'heritage', field: 'nakshatra' },
    ...(rels.spouse ? [{ key: 'anniversary', label: t('anniversaryLabel'), section: 'Heritage', done: Boolean(member.anniversary), jumpType: 'edit', tab: 'heritage', field: 'anniversary' }] : []),
    { key: 'houseName', label: t('houseNameLabel'), section: 'Heritage', done: Boolean(member.houseName?.trim()), jumpType: 'edit', tab: 'heritage', field: 'houseName' },
    { key: 'occupation', label: t('occupationLabel'), section: 'Heritage', done: Boolean(member.occupation?.trim()), jumpType: 'edit', tab: 'heritage', field: 'occupation' },
    { key: 'phone', label: t('phoneLabel'), section: 'Contact', done: Boolean(member.phone?.trim()), jumpType: 'edit', tab: 'contact', field: 'phone' },
    { key: 'address', label: t('addressLabel'), section: 'Contact', done: Boolean(member.address?.trim()), jumpType: 'edit', tab: 'contact', field: 'address' },
    { key: 'note', label: t('notesLabel'), section: 'Contact', done: Boolean(member.note?.trim()), jumpType: 'edit', tab: 'contact', field: 'note' },
    ...((hasUser && isAdFree()) ? [{ key: 'memories', label: 'Memory album photo', section: 'Stories', done: Boolean(member.memories?.length), jumpType: 'profile-tab', tab: 'stories', composer: 'add-memory' }] : []),
    ...((hasUser && isPremium()) ? [{ key: 'voices', label: 'Elder voice story', section: 'Stories', done: Boolean(member.voices?.length), jumpType: 'profile-tab', tab: 'stories', composer: 'voice' }] : [])
  ];
  const completed = items.filter(it => it.done).length;
  const missing = items.filter(it => !it.done);
  const total = items.length;
  const percent = total ? Math.round((completed / total) * 100) : 100;
  return { percent, completed, total, missing, planName };
}

export function relationship(label, members, kind = '') {
  return members.length ? '<section class="profile-section"><h3>' + label + '</h3><div class="modal-list">' +
    members.map(m => personRow(m, kind ? relationLabel(m, kind) : '')).join('') + '</div></section>' : '';
}

export function memberDialog(id, tab) {
  const members = memberMap();
  const member = members.get(id);
  if (!member) return;
  const editable = canEditTree();
  const owner = isTreeOwner();
  const meId = activeMeId();
  const isMe = meId === id;
  const spouse = member.spouseId ? members.get(member.spouseId) : [...members.values()].find(p => p.spouseId === id);
  const parents = [member.parentId, member.otherParentId].map(parent => members.get(parent)).filter(Boolean);
  const children = [...members.values()].filter(person => person.parentId === id || person.otherParentId === id);
  const siblings = (member.parentId || member.otherParentId) ? [...members.values()].filter(person => person.id !== id && (
    (member.parentId && (person.parentId === member.parentId || person.otherParentId === member.parentId)) ||
    (member.otherParentId && (person.parentId === member.otherParentId || person.otherParentId === member.otherParentId))
  )) : [];
  const birth = member.birth ? t('born') + ' ' + (editable ? formatDate(member.birth) : member.birth.slice(0, 4)) : '';
  const death = member.death ? t('died') + ' ' + formatDate(member.death) : '';
  const profilePhoto = member.photos?.[0];
  const culturalPills = [
    member.houseName ? '🏠 ' + member.houseName : '',
    member.nakshatra ? '✦ ' + member.nakshatra : '',
    member.anniversary ? '💍 ' + formatDate(member.anniversary) : '',
    member.occupation ? '💼 ' + member.occupation : '',
    member.phone ? '📞 ' + member.phone : ''
  ].filter(Boolean);
  const memorialBanner = member.death
    ? '<div class="memorial-banner">' + icon('flame', 16) + '<span>' + esc(t('inMemory')) + ' · ' + esc([birth, death].filter(Boolean).join(' · ')) + '</span></div>'
    : '';
  const mems = member.memories || [];
  const voices = member.voices || [];
  const tributes = member.tributes || [];
  const relativesCount = (spouse ? 1 : 0) + parents.length + siblings.length + children.length;
  const storiesCount = mems.length + voices.length + tributes.length;
  const showStoriesTab = Boolean(state.user || isDraft() || storiesCount > 0);
  const validTabs = ['overview', 'family', ...(showStoriesTab ? ['stories'] : [])];
  const activeTab = validTabs.includes(tab)
    ? tab
    : (runtime.profileMemberId === id && dialog.open && validTabs.includes(runtime.profileTab) ? runtime.profileTab : 'overview');
  runtime.profileMemberId = id;
  runtime.profileTab = activeTab;

  const quickRelButtons = editable
    ? '<div class="quick-rel-bar compact-quick-rel"><small>' + esc(t('quickAddHint')) + '</small><div class="quick-rel-actions">' +
      act('add-parent', t('addParent'), 'plus', 'outline quick-rel-btn', id) +
      act('add-spouse', t('addSpouse'), 'plus', 'outline quick-rel-btn', id) +
      act('add-child', t('addChild'), 'plus', 'outline quick-rel-btn', id) +
      act('add-sibling', t('addSibling'), 'plus', 'outline quick-rel-btn', id) +
      '</div></div>'
    : '';

  const treeMemoryCount = [...members.values()].reduce((s, m) => s + (m.memories?.length || 0), 0);
  const memCap = state.user?.plan === 'pack' ? (state.limits.packMemories || 50) : Infinity;
  const memoriesSection = state.user
    ? '<section class="profile-section"><h3>Memory album (' + mems.length + ')' +
      (memCap !== Infinity ? ' <small style="font-weight:500;color:var(--muted)">· ' + treeMemoryCount + ' / ' + memCap + ' tree photos</small>' : '') + '</h3>' +
      (mems.length ? '<div class="memory-grid">' + mems.map(mem =>
        '<div class="memory-tile"><button type="button" class="memory-thumb" data-action="view-memory" data-id="' + esc(id + ':' + mem.id) + '">' +
        '<img src="' + esc(mediaUrl(mem.url)) + '" alt="' + esc(mem.caption || member.name) + '" loading="lazy">' +
        (mem.caption || mem.year ? '<span>' + esc([mem.year, mem.caption].filter(Boolean).join(' · ')) + '</span>' : '') + '</button>' +
        (editable ? '<button type="button" class="memory-del" data-action="delete-memory" data-id="' + esc(id + ':' + mem.id) + '" aria-label="Delete memory">×</button>' : '') +
        '</div>').join('') + '</div>' : '<p class="modal-intro">Save weddings, old family scans, and reunion snapshots.</p>') +
      (editable ? (isAdFree()
        ? '<details class="profile-composer"><summary class="button outline compact-btn">' + icon('plus', 15) + '<span>Add memory photo</span></summary>' +
          '<form class="compact-media-form" data-form="add-memory" data-id="' + esc(id) + '">' +
          '<div class="form-pair"><input name="caption" type="text" maxlength="200" placeholder="Caption (e.g. Onam 1998)">' +
          '<input name="year" type="text" maxlength="12" placeholder="Year (e.g. 1998)"></div>' +
          '<label class="dropzone" id="memory-dropzone"><input class="sr-only" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/*" required>' +
          '<span class="dropzone-icon">' + icon('photos', 20) + '</span>' +
          '<span class="dropzone-text"><strong>Choose memory photo</strong><small>JPG, PNG, or WebP · Max 2 MB · Tap to preview &amp; crop</small></span></label>' +
          '<div class="form-actions"><button type="submit" class="button primary">Add to album</button></div><p class="form-message" role="status"></p></form></details>'
        : '<div class="plan-upgrade-inline"><small>Multi-photo Memory Albums are included in Heritage Pack (₹99 once) &amp; Premium.</small>' + act('plans', 'Upgrade to add memories', 'crown', 'outline') + '</div>') : '') +
      '</section>'
    : '';
  const voiceSection = state.user
    ? '<section class="profile-section"><h3>Elder voice stories (' + voices.length + ')</h3>' +
      (voices.length ? '<div class="voice-list">' + voices.map(v => {
        const recDate = v.createdAt ? 'Recorded ' + formatDateIST(v.createdAt) : '';
        const metaParts = [v.durationSec ? v.durationSec + 's' : '', recDate].filter(Boolean);
        return '<div class="voice-item"><div class="voice-head"><div><strong>' + esc(v.title) + '</strong>' +
          (metaParts.length ? '<small style="display:block">' + esc(metaParts.join(' · ')) + '</small>' : '') +
          '</div>' +
          (editable ? '<span class="voice-head-actions">' +
            '<button type="button" class="button text-button" data-action="edit-voice" data-id="' + esc(id + ':' + v.id) + '">Edit</button>' +
            '<button type="button" class="button text-button" data-action="delete-voice" data-id="' + esc(id + ':' + v.id) + '">Remove</button>' +
            '</span>' : '') +
          '</div><audio class="voice-audio-player" controls playsinline preload="metadata" data-voice-src="' + esc(mediaUrl(v.url)) + '"></audio>' +
          (v.transcript ? '<p class="voice-transcript">' + esc(v.transcript) + '</p>' : '') + '</div>';
      }).join('') + '</div>'
        : '<p class="modal-intro">Record (up to 60s) or upload short audio stories and blessings from elders.</p>') +
      (editable ? (isPremium()
        ? '<details class="profile-composer"><summary class="button outline compact-btn">' + icon('mic', 15) + '<span>Record or upload voice story</span></summary>' +
          '<div class="voice-recorder-box" data-member-id="' + esc(id) + '">' +
          '<div class="form-pair">' +
            '<input id="voice-title-input" type="text" maxlength="100" placeholder="Story title (e.g. Childhood in Thrissur)">' +
            uiSelect('', [{ value: 'English', label: 'English' }, { value: 'Malayalam', label: 'മലയാളം (Malayalam)' }, { value: 'Hindi', label: 'हिन्दी (Hindi)' }, { value: 'Other', label: 'Other language' }], 'English', { id: 'voice-lang-sel', searchable: false, ariaLabel: 'Voice language' }) +
          '</div>' +
          '<textarea id="voice-transcript-input" maxlength="2000" rows="2" placeholder="Optional transcript or translation notes…"></textarea>' +
          '<div class="form-actions">' +
            '<button type="button" class="button outline" data-action="toggle-record" data-id="' + esc(id) + '">' + icon('mic', 15) + '<span>Record (up to 60s)</span></button>' +
            '<label class="button outline">' + icon('plus', 15) + '<span>Upload audio</span><input class="sr-only" id="voice-file-input" type="file" accept="audio/*" data-member-id="' + esc(id) + '"></label>' +
            '<button type="button" class="button outline" id="voice-cancel-btn" data-action="cancel-voice-preview" data-id="' + esc(id) + '" hidden>Cancel</button>' +
            '<button type="button" class="button primary" id="voice-save-btn" data-action="save-recorded-voice" data-id="' + esc(id) + '" hidden>Save recording</button>' +
          '</div><small class="field-note" id="voice-rec-status">Up to 60s live recording or 2 MB audio file (WebM, MP4/M4A, MP3, WAV).</small><audio id="voice-preview" controls playsinline preload="metadata" hidden></audio></div></details>'
        : '<div class="plan-upgrade-inline"><small>Elder Voice Stories (60s audio recordings) are included in Aalayam Premium.</small>' + act('plans', 'Upgrade to Premium', 'crown', 'outline') + '</div>') : '') +
      '</section>'
    : '';
  const tributesSection = state.user
    ? '<section class="profile-section"><h3>' + (member.death ? 'Remembrances & tributes' : 'Family notes & tributes') + ' (' + tributes.length + ')</h3>' +
      (tributes.length ? '<div class="tribute-list">' + tributes.map(tr =>
        '<div class="tribute-card"><p>“' + esc(tr.message) + '”</p>' +
        '<div class="tribute-meta"><span>— ' + esc(tr.authorName) + '</span>' +
        ((editable || tr.authorId === state.user?.id) ? '<button type="button" class="button text-button" data-action="delete-tribute" data-id="' + esc(id + ':' + tr.id) + '">Remove</button>' : '') +
        '</div></div>').join('') + '</div>' : '<p class="modal-intro">Share a loving memory, blessing, or tribute for ' + esc(member.name) + '.</p>') +
      '<details class="profile-composer"><summary class="button outline compact-btn">' + icon('heart', 15) + '<span>Write tribute</span></summary>' +
      '<form class="compact-media-form" data-form="add-tribute" data-id="' + esc(id) + '">' +
      '<textarea name="message" maxlength="1000" rows="2" required placeholder="Write a tribute or memory…"></textarea>' +
      '<div class="form-actions"><button type="submit" class="button outline">' + icon('heart', 15) + '<span>Post tribute</span></button></div>' +
      '<p class="form-message" role="status"></p></form></details></section>'
    : '';

  const avatarBlock = '<div class="profile-avatar-wrap">' +
    (profilePhoto
      ? '<button type="button" class="profile-avatar-btn" data-action="photo" data-id="' + esc(id + ':' + profilePhoto.id) + '" aria-label="View profile photo">' + avatar(member, 'large') + '</button>'
      : avatar(member, 'large')) +
    (state.user && editable
      ? '<form class="profile-avatar-upload" data-form="upload" data-id="' + esc(id) + '">' +
        '<label class="inline-photo-badge profile-photo-badge" title="' + esc(profilePhoto ? 'Change profile photo' : 'Add profile photo') + '" aria-label="' + esc(profilePhoto ? 'Change profile photo' : 'Add profile photo') + '">' +
        icon('pencil', 12) + '<input class="sr-only" name="photos" type="file" accept="image/*" required></label></form>'
      : '') +
    '</div>';

  const completion = !state.sharedMode ? computeMemberCompletion(member, { spouse, parents, children }) : null;
  const ringC = 251.33;
  const ringOffset = completion ? +(ringC * (1 - completion.percent / 100)).toFixed(2) : 0;
  const completionPillMarkup = completion
    ? '<button type="button" class="completion-ring-btn hero-cover-pill' + (completion.percent === 100 ? ' is-complete' : '') +
      '" data-action="toggle-completion" data-percent="' + completion.percent + '" data-plan="' + esc(completion.planName) +
      '" aria-expanded="false" aria-label="Profile completeness: ' + completion.percent + '% (' + esc(completion.planName) + ')' +
      (completion.percent < 100 ? '. Tap to see incomplete fields' : '') + '">' +
      '<span class="completion-dot"></span><span>' + completion.percent + '%</span>' +
      (completion.percent < 100 ? icon('down', 13) : icon('check', 13)) + '</button>'
    : '';
  const avatarRingSvg = completion
    ? '<svg class="avatar-progress-ring' + (completion.percent === 100 ? ' is-complete' : '') + '" viewBox="0 0 88 88" aria-hidden="true">' +
      '<circle class="completion-track" cx="44" cy="44" r="40"/>' +
      '<circle class="completion-fill" cx="44" cy="44" r="40" stroke-dasharray="' + ringC + '" stroke-dashoffset="' + ringOffset + '"/>' +
      '</svg>'
    : '';
  const avatarHeroWrap = '<div class="profile-hero-avatar-ring">' + avatarRingSvg + avatarBlock + '</div>';
  const planScopeNote = !state.user
    ? (isDraft() ? 'Sign in to also include profile photo, memory album & voice stories.' : '')
    : isPremium()
      ? 'Includes all fields, memory album, and elder voice stories.'
      : isAdFree()
        ? 'Includes memory album · Upgrade to Premium for elder voice stories.'
        : 'Based on Free plan · Memory album unlocks on Heritage Pack & Voice stories on Premium.';
  const completionDetailsMarkup = (completion && completion.percent < 100)
    ? '<div class="completion-details-card" hidden role="region" aria-label="Incomplete profile fields">' +
      '<div class="completion-details-head"><div><strong>' + completion.completed + ' / ' + completion.total + ' completed</strong>' +
      '<small class="completion-plan-badge">' + esc(completion.planName) + '</small></div>' +
      '<button type="button" class="icon-button completion-close-btn" data-action="toggle-completion" aria-label="Hide incomplete fields">' + icon('close', 14) + '</button></div>' +
      (planScopeNote ? '<p class="completion-plan-note">' + esc(planScopeNote) + '</p>' : '') +
      '<div class="completion-missing-list">' + completion.missing.map(item =>
        editable
          ? '<button type="button" class="completion-missing-item" data-action="completion-jump" data-id="' + esc(id) +
            '" data-jump-type="' + esc(item.jumpType) + '" data-tab="' + esc(item.tab) +
            '" data-field="' + esc(item.field || '') + '" data-composer="' + esc(item.composer || '') + '">' +
            '<span>' + esc(item.label) + '</span><small>' + esc(item.section) + ' ›</small></button>'
          : '<div class="completion-missing-item is-readonly"><span>' + esc(item.label) + '</span><small>' + esc(item.section) + '</small></div>'
      ).join('') + '</div></div>'
    : '';

  const relToMe = isMe ? 'You' : (meId ? computeRelationsFrom(meId, { labelsOnly: true }).get(id)?.label : '');
  const headerMeta = [
    (relToMe ? '<span class="hero-rel-chip">' + esc(relToMe) + '</span>' : ''),
    (!member.death && [birth, death].filter(Boolean).length ? '<span>' + icon('calendar', 14) + esc([birth, death].filter(Boolean).join(' · ')) + '</span>' : ''),
    (member.address ? '<span>' + icon('pin', 14) + esc(member.address) + '</span>' : '')
  ].filter(Boolean).join('');

  const coverActions = '<div class="profile-cover-actions">' +
    (editable ? '<button type="button" class="hero-cover-pill hero-edit-pill" data-action="edit" data-id="' + esc(id) + '">' + icon('pencil', 13) + '<span>Edit</span></button>' : '') +
    (state.user && editable && profilePhoto ? '<button type="button" class="hero-cover-icon hero-danger-icon" data-action="confirm-photo" data-id="' + esc(id + ':' + profilePhoto.id) + '" aria-label="Remove profile photo" title="Remove profile photo">' + icon('trash', 15) + '</button>' : '') +
    '<button type="button" class="hero-cover-icon" data-action="dismiss-dialog" aria-label="Close dialog" title="Close">' + icon('close', 17) + '</button>' +
  '</div>';

  const headerMarkup = '<div class="profile-hero-wrap' + (member.death ? ' memorial-header' : '') + '">' +
    '<div class="profile-hero-cover">' +
      (completionPillMarkup || '<span></span>') +
      coverActions +
    '</div>' +
    avatarHeroWrap +
    '<div class="profile-hero-identity">' +
      memorialBanner +
      '<h2 id="dialog-title" class="profile-hero-name">' + esc(member.name) + '</h2>' +
      '<div class="profile-hero-rule" aria-hidden="true"></div>' +
      (headerMeta ? '<div class="profile-hero-meta">' + headerMeta + '</div>' : '') +
    '</div>' +
    '</div>' + completionDetailsMarkup;

  const pTabBtn = (tabId, label) => '<button type="button" role="tab" id="profile-tab-' + tabId + '" aria-controls="profile-panel-' + tabId +
    '" aria-selected="' + (activeTab === tabId) + '" tabindex="' + (activeTab === tabId ? '0' : '-1') +
    '" class="rel-mode-tab' + (activeTab === tabId ? ' active' : '') + '" data-profile-tab="' + tabId + '">' + label + '</button>';

  const profileTabsMarkup = '<div class="rel-mode-tabs profile-tabs" role="tablist" aria-label="Profile sections">' +
    pTabBtn('overview', 'Overview') +
    pTabBtn('family', 'Family' + (relativesCount ? ' (' + relativesCount + ')' : '')) +
    (showStoriesTab ? pTabBtn('stories', 'Stories' + (storiesCount ? ' (' + storiesCount + ')' : '')) : '') +
  '</div>';

  const overviewPanel = '<div class="profile-tab-panel" role="tabpanel" id="profile-panel-overview" aria-labelledby="profile-tab-overview" data-profile-panel="overview"' + (activeTab === 'overview' ? '' : ' hidden') + '>' +
    (culturalPills.length
      ? '<div class="cultural-pills">' + culturalPills.map(p => '<span>' + esc(p) + '</span>').join('') + '</div>'
      : (editable ? '<button type="button" class="profile-hint-btn" data-action="edit" data-id="' + esc(id) + '">+ Add house, birth star, anniversary, or phone</button>' : '')) +
    (member.note ? '<p class="profile-note">' + esc(member.note) + '</p>' : '') +
    '<div class="profile-actions">' +
      act('reveal', t('showInTree'), 'tree', 'outline compact-btn', id) +
      act('set-me', isMe ? 'You (unset)' : t('setAsMe'), 'users', (isMe ? 'primary' : 'outline') + ' compact-btn', id) +
      act('focus-pedigree', 'Ancestors', 'layers', 'outline compact-btn', id) +
      (state.user && owner ? act('claim-link', 'Invite to update', 'link', 'outline compact-btn', id) : '') +
    '</div>' +
    (editable ? '<div class="danger-area">' + act('confirm-member', t('deleteMember'), 'trash', 'danger compact-btn', id) + '</div>' : '') +
  '</div>';

  const familyGroups = [
    relationship(t('spouseSec'), spouse ? [spouse] : [], 'spouse'),
    relationship(t('parents'), parents, 'parent'),
    relationship(t('siblings'), siblings, 'sibling'),
    relationship(t('children'), children, 'child')
  ].filter(Boolean).join('');

  const familyPanel = '<div class="profile-tab-panel" role="tabpanel" id="profile-panel-family" aria-labelledby="profile-tab-family" data-profile-panel="family"' + (activeTab === 'family' ? '' : ' hidden') + '>' +
    quickRelButtons +
    (familyGroups || '<p class="modal-intro profile-empty-hint">No relatives linked yet. Use the quick buttons above to connect family members.</p>') +
  '</div>';

  const storiesPanel = showStoriesTab
    ? '<div class="profile-tab-panel" role="tabpanel" id="profile-panel-stories" aria-labelledby="profile-tab-stories" data-profile-panel="stories"' + (activeTab === 'stories' ? '' : ' hidden') + '>' +
      (isDraft()
        ? '<section class="profile-section">' +
          signInGate(
            '<div class="collective-gate-preview">' +
              '<div class="memory-grid"><div class="memory-tile"><div class="memory-placeholder"></div></div><div class="memory-tile"><div class="memory-placeholder"></div></div><div class="memory-tile"><div class="memory-placeholder"></div></div></div>' +
              '<div class="voice-item"><strong>Elder voice story · 42s</strong><div class="voice-wave-mock"></div></div>' +
            '</div>',
            'Unlock memory albums, voice stories & tributes',
            'Sign in free once to save multi-photo albums, record 60-second elder voice stories, and post family tributes.',
            { btnLabel: 'Sign in to unlock all' }
          ) + '</section>'
        : (memoriesSection + voiceSection + tributesSection)) +
      '</div>'
    : '';

  modal(member.name, headerMarkup + profileTabsMarkup + overviewPanel + familyPanel + storiesPanel, {
    className: 'profile-modal',
    hideHead: true
  });
  hydrateVoicePlayers();
}

export function showPhoto(value) {
  const [memberId, id] = value.split(':');
  const member = memberMap().get(memberId);
  const photo = member?.photos.find(item => item.id === id);
  if (!photo) return;
  modal(member.name + ' · Photo', photoImage(photo, 'Family photo for ' + member.name, 'photo-large') +
    '<div class="form-actions">' + act('member', 'Member profile', 'users', 'outline', memberId) +
    (state.user ? act('confirm-photo', 'Delete photo', 'trash', 'danger', value) : '') + '</div>');
}

export function findMembers() {
  state.query = '';
  modal(t('findMember'), '<label>' + t('searchPlaceholder') + '<input id="member-search" type="search" autocomplete="off" placeholder="Robert Bennett"></label>' +
    '<div id="search-results" class="modal-list"></div>', { focus: '#member-search' });
  updateSearch();
}

export function updateSearch() {
  const query = state.query.trim().toLowerCase();
  const matches = (state.tree?.members || []).filter(member => (member.name + ' ' + member.address).toLowerCase().includes(query)).slice(0, 40);
  const out = document.querySelector('#search-results');
  if (out) out.innerHTML = matches.map(m => personRow(m)).join('') || '<p class="modal-intro">' + t('noMatches') + '</p>';
}

export function planUsageHtml() {
  const account = state.user;
  if (!account) return '';
  const plan = account.plan || 'free';
  const tCap = treeLimit() === Infinity ? 'Unlimited' : treeLimit();
  const mCap = memberCap() === Infinity ? 'Unlimited' : memberCap();
  const pCap = plan === 'premium' ? 'Unlimited' : plan === 'pack' ? (state.limits.packPhotos || 50) : (state.limits.photos || 10);
  const aCap = plan === 'premium' ? 'Unlimited' : plan === 'pack' ? (state.limits.packMemories || 50) : 0;
  const activeMembers = state.tree?.members?.length || 0;
  const activePhotos = (state.tree?.members || []).filter(m => m.photos?.length).length;
  const activeAlbums = (state.tree?.members || []).reduce((s, m) => s + (m.memories?.length || 0), 0);
  const activeVoices = (state.tree?.members || []).reduce((s, m) => s + (m.voices?.length || 0), 0);
  const treesUsed = account.treeCount ?? state.trees?.length ?? 0;
  const isYearly = account.planCycle === 'yearly';
  const amountText = account.planAmount ? '₹' + account.planAmount + (isYearly ? '/year' : '/month') : (isYearly ? '₹499/year' : '₹99/month');
  const startedText = account.planUpdatedAt ? formatDateIST(account.planUpdatedAt) : '';
  const renewTs = account.planRenewsAt || (plan === 'premium' ? ((Number(account.planUpdatedAt || 0) < 1e11 ? Number(account.planUpdatedAt || 0) * 1000 : Number(account.planUpdatedAt || 0)) || Date.now()) + (isYearly ? 365 : 30) * 86_400_000 : null);
  const renewText = renewTs ? formatDateIST(renewTs) : '';
  const renewLine = plan === 'premium'
    ? 'Premium active · ' + (isYearly ? 'Yearly' : 'Monthly') + ' (' + amountText + ')'
    : plan === 'pack'
      ? 'One-time Heritage Pack (₹99 once · Lifetime, no renewal)'
      : 'Free plan (₹0 · Ad-supported, no renewal)';
  const billingDetails = plan === 'premium'
    ? '<div class="plan-billing-details">' +
        '<span>Cycle: <strong>' + (isYearly ? 'Yearly' : 'Monthly') + ' (' + esc(amountText) + ')</strong></span>' +
        (startedText ? '<span>Started: <strong>' + esc(startedText) + '</strong></span>' : '') +
        (renewText ? '<span>Next renewal: <strong>' + esc(renewText) + '</strong></span>' : '') +
        '<span>Payment: <strong>' + esc(account.planPaymentMethod || 'Razorpay / Stripe / Play') + '</strong></span>' +
      '</div>' +
      '<small class="field-note" style="margin:2px 0 0">' +
      (account.canManageBilling ? 'Manage or cancel anytime via Manage billing below.' : 'Renews automatically until cancelled in Google Play Subscriptions, Razorpay, or by contacting support.') +
      '</small>'
    : '';
  return '<div class="plan-usage-summary">' +
    '<div class="plan-usage-status">' + esc(renewLine) + '</div>' +
    billingDetails +
    '<div class="plan-usage-meters">' +
      '<span>Trees: <strong>' + treesUsed + ' / ' + tCap + '</strong></span>' +
      (state.tree ? '<span>Members (tree): <strong>' + activeMembers + ' / ' + mCap + '</strong></span>' : '') +
      (state.tree ? '<span>Profile photos: <strong>' + activePhotos + ' / ' + pCap + '</strong></span>' : '') +
      (state.tree && aCap !== 0 ? '<span>Album photos: <strong>' + activeAlbums + ' / ' + aCap + '</strong></span>' : '') +
      (state.tree ? '<span>Voice stories: <strong>' + (plan === 'premium' ? activeVoices + ' / Unlimited' : 'Premium only') + '</strong></span>' : '') +
    '</div></div>';
}

export function showSettings() {
  const account = state.user;
  modal(t('settings'), '<div class="settings-grid">' +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('users', 20) + '</span><div><h3>' + t('account') + '</h3><p>' +
    (account ? esc(account.name) + ' · ' + esc(account.email) : isDraft() ? t('localDraftNote') : 'Create an account to save a private family tree.') + '</p></div></div>' +
    '<div class="settings-card-actions">' +
    (account ? act('logout', t('signOut'), 'logout', 'outline') + act('confirm-account', 'Delete account', 'trash', 'danger') : act('login', t('signIn'), '', 'outline') + (isDraft() ? act('save-account', t('saveAndSync'), 'arrow', 'primary') : act('register', t('createAccount'), 'plus', 'primary'))) +
    '</div></section>' +
    (!account ? '<section class="settings-card">' + signInGate(
      '<div class="settings-card-head"><span class="stat-icon green">' + icon('share', 20) + '</span><div><h3>Cloud Sync &amp; Share Links</h3><p>Back up your tree across Web &amp; Android and share with relatives.</p></div></div>' +
      '<div class="settings-card-actions"><span class="button outline">Sync now</span><span class="button outline">Share link</span></div>',
      'Cloud sync & sharing',
      'Sign in to back up your family tree across devices and invite relatives.',
      { compact: true, btnLabel: t('signInToUnlock') }
    ) + '</section>' : '') +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon sand">' + icon('settings', 20) + '</span><div><h3>' + t('language') + ' & Theme</h3><p>' + t('chooseLang') + '</p></div></div>' +
    '<div class="settings-row">' + langToggleMarkup(getLang()) + themeToggleMarkup() +
    '</div></section>' +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon rose">' + icon('crown', 20) + '</span><div><h3>' + t('plan') + '</h3><p>' +
    (account?.plan === 'premium' ? t('premiumTitle') + ' (₹99/month or ₹499/year) · ' + t('adFree') : account?.plan === 'pack' ? 'Heritage Pack (₹99 once) · ' + t('adFree') : t('adSupported')) + '</p></div></div>' +
    planUsageHtml() +
    '<div class="settings-card-actions">' + act('plans', t('viewPlans'), 'crown', 'outline') + (account?.canManageBilling ? act('portal', 'Manage billing', '', 'outline') : '') + '</div></section>' +
    (account && state.tree?.id && isTreeOwner() ? '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('link', 20) + '</span><div><h3>Active share &amp; update links</h3><p>View expiry dates or revoke active read-only, collaborator, and Invite-to-update links for ' + esc(state.tree.name) + '.</p></div></div>' +
    '<div class="settings-card-actions">' + act('manage-links', 'Manage active links', 'link', 'outline') + '</div></section>' : '') +
    (!isNativeApp() ? '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('phone', 20) + '</span><div><h3>' + t('mobileApp') + '</h3><p>Android Closed Beta · iPhone Web App (iOS coming soon)</p></div></div>' +
    '<div class="settings-card-actions">' + act('install', t('installKinfolk'), 'phone', 'outline') + act('android-app', 'Join Android Beta', 'arrow', 'outline') + '</div></section>' : '') +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon sand">' + icon('pencil', 20) + '</span><div><h3>Support &amp; Privacy</h3><p>Contact our team or review our privacy policy</p></div></div>' +
    '<div class="settings-card-actions">' + act('support-form', 'Send feedback / Support', 'pencil', 'outline') + '<a class="button outline" href="/privacy.html">Privacy Policy</a></div></section>' +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('spark', 20) + '</span><div><h3>' + esc(t('whatsNew')) + '</h3><p>See release notes and every feature added in each version.</p></div></div>' +
    '<div class="settings-card-actions"><a class="button outline" href="/updates.html">' + icon('arrow', 16) + '<span>View release history</span></a></div></section>' +
    '</div>');
}

export function supportDialog() {
  const account = state.user;
  modal('Support & Feedback', '<p class="modal-intro">Send a message directly to our team at <a href="mailto:' + esc(supportAddress()) + '"><strong>' + esc(supportAddress()) + '</strong></a> or via the form below — we’ll reply by email.</p>' +
    '<form data-form="support" data-id="">' +
    '<label>Topic' + uiSelect('category', [
      { value: 'Feedback', label: 'Feedback & Suggestions' },
      { value: 'Support', label: 'Help & Support' },
      { value: 'Bug Report', label: 'Report a Bug' },
      { value: 'Billing', label: 'Billing & Plans' }
    ], 'Feedback', { searchable: false }) + '</label>' +
    (!account ? input('Your email', 'email', '', { type: 'email', max: 254, required: true, auto: 'email' }) : '') +
    input('Subject', 'subject', '', { max: 120, required: true }) +
    '<label>Message<textarea name="message" maxlength="3000" rows="4" required placeholder="Tell us how we can help or share feedback…"></textarea></label>' +
    '<p class="form-message" role="status"></p>' +
    '<div class="form-actions">' + act('settings', 'Back to settings', '', 'outline') +
    '<button type="submit" class="button primary">' + icon('arrow', 16) + '<span>Send message</span></button></div>' +
    '</form>', { focus: 'input[name="subject"], input[name="email"]' });
}

export async function install() {
  if (runtime.installPrompt) {
    await runtime.installPrompt.prompt();
    runtime.installPrompt = null;
    return;
  }
  modal('Install Aalayam', '<p class="modal-intro">Open Aalayam in Safari on iPhone, then tap Share and Add to Home Screen. On Android, open Chrome’s menu and tap Install app or Add to Home screen.</p><p class="modal-intro">Connect to the internet to access your saved family trees.</p>');
}

export async function confirmDelete(kind, id) {
  const text = {
    tree: 'This permanently deletes the tree, its members, and their photos.',
    member: 'This removes the profile and its photos. Children stay in the tree and keep their other parent if they have one.',
    photo: 'This permanently removes the profile photo from this member.'
  };
  const title = kind === 'photo' ? 'Remove profile photo?' : 'Delete ' + kind + '?';
  const btnLabel = kind === 'photo' ? 'Remove photo' : 'Delete ' + kind;
  modal(title, '<p class="modal-intro">' + text[kind] + '</p>' +
    form('delete-' + kind, id, '', btnLabel, act('close', t('cancel'), '', 'outline')), { focus: '[data-action="close"]' });
}
