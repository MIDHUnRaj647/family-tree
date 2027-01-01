export const app = document.querySelector('#app');
export const dialog = document.querySelector('#dialog');

export const sample = [
  ['robert', 'Robert Bennett', '1947', null, null, 'eleanor', 'male', 'Portland, Oregon', 'Robert started the Sunday lunch tradition that still brings the family together.'],
  ['eleanor', 'Eleanor Bennett', '1949', null, null, 'robert', 'female', 'Portland, Oregon', 'Eleanor keeps a handwritten journal of family recipes and stories.'],
  ['claire', 'Claire Bennett', '1973', 'robert', 'eleanor', null, 'female', 'Seattle, Washington'],
  ['james', 'James Bennett', '1976', 'robert', 'eleanor', null, 'male', 'Portland, Oregon'],
  ['laura', 'Laura Bennett', '1980', 'robert', 'eleanor', null, 'female', 'Bend, Oregon'],
  ['noah', 'Noah Bennett', '1999', 'claire', null, null, 'male', 'Seattle, Washington'],
  ['emma', 'Emma Bennett', '2001', 'claire', null, null, 'female', 'Seattle, Washington'],
  ['oliver', 'Oliver Bennett', '2006', 'james', null, null, 'male', 'Portland, Oregon'],
  ['maya', 'Maya Chen', '1992', 'laura', null, null, 'female', 'Bend, Oregon']
].map(([id, name, year, parentId, otherParentId, spouseId, gender, address, note], index) => ({
  id, name, birth: year + '-01-01', parentId, otherParentId, spouseId, gender, address, note,
  houseName: '', anniversary: '', nakshatra: '', occupation: '', phone: '',
  photos: [{ id, url: '/portraits.png', tile: index }], memories: [], voices: [], tributes: []
}));

export const demo = { id: 'demo', name: 'The Bennett Family', members: sample };

export const state = {
  user: null,
  limits: { trees: 1, members: 50, photos: 10, packTrees: 5, packMembers: 100, packPhotos: 50, packMemories: 50 },
  trees: [],
  tree: demo,
  view: 'tree',
  open: new Set(),
  zoom: 1,
  query: '',
  animated: new Set(),
  emailEnabled: false,
  billingEnabled: false,
  packBillingEnabled: false,
  playBilling: { enabled: false, packProductId: 'aalayam_heritage_pack', premiumProductId: 'aalayam_premium' },
  googleEnabled: false,
  previewDemo: false,
  sharedMode: false,
  draftMode: false,
  authTab: 'login',
  otpPending: null,
  treeMode: 'tree',
  focusMemberId: null,
  timelineFilter: 'all',
  timelineOrder: 'asc',
  ads: {
    enabled: true,
    interstitialsEnabled: false,
    admobBannerId: 'ca-app-pub-3940256099942544/6300978111',
    admobInterstitialId: 'ca-app-pub-3940256099942544/1033173712',
    admobTesting: true,
    adsenseClient: '',
    adsenseSlot: ''
  }
};

export const runtime = {
  installPrompt: null,
  dialogReturn: null,
  treeRequest: 0,
  revealTarget: null,
  playProductsCache: null,
  playProductsPromise: null,
  playRestoreRan: false,
  otpCountdownTimer: null,
  importingDraft: false,
  activeRecorder: null,
  recordedAudioBlob: null,
  recordTimer: null,
  recordStart: 0,
  activeOriginCard: null,
  activeRelPreset: null,
  lastMilestonePngBlob: null,
  lastMilestoneBlobUrl: '',
  activePosterBlobUrl: '',
  activePosterBlob: null,
  activePosterMime: 'image/png',
  activePosterExt: 'png',
  landingLoop: null,
  landingRaf: null,
  panState: null,
  pinchState: null,
  lastNativeBackAt: 0,
  profileTab: 'overview',
  profileMemberId: null,
  profileReturn: null
};

export const voiceBlobCache = new Map();
export const croppedPhotoMap = new WeakMap();
export const posterConfig = { style: 'cream', width: 3600, format: 'png', includePhotos: true };

export const DRAFT_STORAGE_KEY = 'kinfolk_draft_v1';
export const DRAFT_MEMBER_LIMIT = 5;
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.aalayam.familytree';
export const DEFAULT_SUPPORT_EMAIL = 'dhegodcoder@gmail.com';
export const INSTAGRAM_URL = 'https://instagram.com/aalayam.familytree';
export const DEFAULT_NATIVE_API_BASE = 'https://aalayam.midhunmoorthiyedam.in';
export const NATIVE_SESSION_KEY = 'kinfolk_native_session_v1';
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export const isDraft = () => !state.user && state.draftMode;
export const canEditTree = () => isDraft() || (Boolean(state.user) && !state.sharedMode && state.tree?.role !== 'viewer');
export const isTreeOwner = () => isDraft() || (Boolean(state.user) && !state.sharedMode && (state.tree?.role || 'owner') === 'owner');
export const activeMeId = () => {
  if (!state.tree) return null;
  if (state.user) return state.tree.meMemberId || null;
  return localStorage.getItem('kinfolk_me_' + (state.tree.id || 'demo')) || null;
};
export const supportAddress = () => state.supportEmail || DEFAULT_SUPPORT_EMAIL;
export const isNativeApp = () => Boolean(window.Capacitor?.isNativePlatform?.());
export const isAndroidPlayBilling = () => window.Capacitor?.getPlatform?.() === 'android' && Boolean(window.Capacitor?.Plugins?.PlayBilling);
export const isPremium = () => state.user?.plan === 'premium';
export const isAdFree = () => ['pack', 'premium'].includes(state.user?.plan);
export const treeLimit = () => state.user?.plan === 'premium' ? Infinity : state.user?.plan === 'pack' ? (state.limits.packTrees || 5) : (state.limits.trees || 1);
export const memberCap = () => state.user?.plan === 'premium' ? Infinity : state.user?.plan === 'pack' ? (state.limits.packMembers || 100) : (state.limits.members || 50);
export const tierRingClass = () => state.user?.plan === 'premium' ? 'tier-premium' : state.user?.plan === 'pack' ? 'tier-pack' : 'tier-free';
export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
