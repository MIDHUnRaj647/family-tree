'use strict';

const paths = {
  brand: '<path d="M2.8 10.5C7 7.6 10 5.4 12 3.8c2 1.6 5 3.8 9.2 6.7"/><circle cx="12" cy="2.5" r=".7" fill="currentColor" stroke="none"/><circle cx="9.3" cy="14.3" r="3.3"/><circle cx="14.7" cy="14.3" r="3.3"/><circle cx="12" cy="17.8" r="3.3"/>',
  tree: '<rect x="9" y="2.5" width="6" height="5" rx="1.2"/><rect x="2.5" y="16.5" width="6" height="5" rx="1.2"/><rect x="15.5" y="16.5" width="6" height="5" rx="1.2"/><path d="M12 7.5v4m-6.5 5v-5h13v5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
  photos: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  crown: '<path d="m3 6 4.5 5L12 4l4.5 7L21 6l-2 12H5L3 6Zm3 15h12"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M9 4h6l.7 2.3 2.2 1 2.3-.5 2 3.6-1.6 1.7v2l1.6 1.7-2 3.6-2.3-.5-2.2 1-.7 2.1H9l-.7-2.1-2.2-1-2.3.5-2-3.6 1.6-1.7v-2l-1.6-1.7 2-3.6 2.3.5 2.2-1L9 4Z" transform="translate(1 0) scale(.92)"/>',
  search: '<circle cx="10.6" cy="10.6" r="6.3"/><path d="m16 16 4.4 4.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  fit: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  pencil: '<path d="m4 16-1 5 5-1L20 8a2.8 2.8 0 1 0-4-4L4 16ZM14 6l4 4"/>',
  trash: '<path d="M3 6h18m-11 4v7m4-7v7M6 6l1 15h10l1-15M9 6V3h6v3"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
  logout: '<path d="M10 4H4v16h6m4-13 5 5-5 5m-5-5h10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  leaf: '<path d="M20 4c-10-.4-16 3-16 9a6 6 0 0 0 6 6c6 0 9.4-6 10-15ZM3 21l10-10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4m0-11-6.8 4"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5ZM9 4v13.5M15 6.5V20"/>',
  spark: '<path d="m12 3 1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3Z"/><path d="M19 3v3m1.5-1.5h-3M5 17v3m1.5-1.5h-3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.5-1.5"/>',
  merge: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2.5c0 2 2 3 6 3m6-5.5v2.5c0 2-2 3-6 3v2"/>',
  heart: '<path d="M12 20s-7-4.5-9-9a5.2 5.2 0 0 1 9-3.4A5.2 5.2 0 0 1 21 11c-2 4.5-9 9-9 9Z"/>',
  flame: '<path d="M12 3c2.5 3.5 5 6 5 9.5a5 5 0 0 1-10 0c0-2.1 1-4.1 2.2-5.7.2 1.7 1.3 2.7 2.4 2.7 0-2.4.1-4.4.4-6.5Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const icon = (name, size = 20) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const i18n = {
  en: {
    workspace: 'WORKSPACE', myWorkspace: 'My workspace', familyTree: 'Family tree', members: 'Members', photos: 'Photos',
    settings: 'Settings', treeTab: 'Tree', addMember: 'Add member', createTree: 'Create family tree',
    treeTitle: 'Family tree', membersTitle: 'Family members', photosTitle: 'Family photos',
    treeSub: 'Explore your roots, connect generations, and preserve your family’s story.',
    membersSub: 'Find the people and relationships that make up this family.',
    photosSub: 'Browse and revisit the moments saved in your family tree.',
    statMembers: 'Family members', statGenerations: 'Generations', statPhotos: 'Family photos',
    privateWs: 'Private workspace', sampleWs: 'Sample workspace', yourWs: 'YOUR FAMILY WORKSPACE', sampleTree: 'SAMPLE FAMILY TREE',
    expandAll: 'Expand all', collapseAll: 'Collapse all', treeOptions: 'Tree options', openBranch: 'Open a branch to explore the next generation.',
    findMember: 'Find a member', signIn: 'Sign in', signOut: 'Sign out', createAccount: 'Create your family tree', guestAccess: 'Guest access',
    signInSub: 'Sign in to your account', premiumPlan: 'Premium plan', freePlan: 'Free plan',
    husband: 'Husband', wife: 'Wife', spouse: 'Spouse / Partner', father: 'Father', mother: 'Mother', parent: 'Parent',
    son: 'Son', daughter: 'Daughter', child: 'Child', brother: 'Brother', sister: 'Sister', sibling: 'Sibling',
    parents: 'Parents', siblings: 'Siblings', children: 'Children', spouseSec: 'Spouse / Partner',
    addRelative: 'Add relative', showInTree: 'Show in tree', editProfile: 'Edit profile', deleteMember: 'Delete member',
    language: 'Language', chooseLang: 'App language', account: 'Account', plan: 'Plan', viewPlans: 'View plans',
    mobileApp: 'Mobile app', installKinfolk: 'Install Aalayam', allMembers: 'All members', photoCollection: 'Photo collection',
    privateNote: 'Your family tree is private to your account.', sampleNote: 'You’re viewing a fictional family.',
    startOwnTree: 'Start your own tree', rootGen: 'ROOT GENERATION',
    kinfolkPremium: 'Aalayam Premium', premiumDesc: 'Unlimited trees, co-editor invites, elder voice stories, albums, share links & ad-free.',
    managePlan: 'Manage plan', explorePremium: 'Explore Premium', sampleTreeNote: 'Sample tree',
    collapseBranch: 'Collapse branch', childOne: 'child', childMany: 'children',
    born: 'Born', died: 'Died', viewProfile: 'View profile', familyMember: 'Family member',
    noPhotosAdded: 'No photos have been added.', chooseDropPhotos: 'Choose or drop photos',
    photoHint: 'JPEG, PNG, or WebP · Max 2 MB', unlimitedPhotos: 'Unlimited photo count',
    uploadPhotosBtn: 'Upload selected photos', searchPlaceholder: 'Search names or locations',
    noMatches: 'No matching members.', selectDate: 'Select date', today: 'Today', clear: 'Clear',
    dateDone: 'Done', yearLabel: 'Year', monthLabel: 'Month', dayLabel: 'Day',
    timelineTab: 'Timeline', timelineAll: 'All', timelineBirths: 'Births', timelineWeddings: 'Weddings',
    timelineMemories: 'Memories', timelineVoices: 'Voice stories', timelineMemorials: 'Memorials', timelineOldest: 'Oldest first', timelineNewest: 'Newest first',
    timelineBorn: 'Born', timelineMarried: 'Wedding anniversary', timelineEmpty: 'Add birth, wedding, or memorial dates to see your family’s chronological timeline.',
    editMember: 'Edit family member', addNewMember: 'Add a family member', fullName: 'Full name',
    birthDate: 'Birth date', deathDate: 'Death date', gender: 'Gender',
    unspecified: 'Unspecified', male: 'Male', female: 'Female', other: 'Other',
    noSpouse: 'No spouse / partner', parentInTree: 'Parent in tree', noParent: 'No parent (root member)',
    secondParent: 'Second parent', noSecondParent: 'No second parent',
    addressLabel: 'Address or location', notesLabel: 'Notes', saveChanges: 'Save changes',
    adFree: 'Ad-free', adSupported: 'Free (Ad-supported)',
    adBannerCopy: 'Aalayam Free is supported by ads. Upgrade to Premium for an ad-free family archive.',
    removeAds: 'Remove ads', cancel: 'Cancel', renameTree: 'Rename tree', deleteTree: 'Delete tree',
    yourTrees: 'Your family trees', noMembersYet: 'No family members yet',
    noMembersSub: 'Add your first family member to start the directory.',
    noPhotosYet: 'No family photos yet', noPhotosSub: 'Open a member profile to upload family photos.',
    viewMembers: 'View members', freeTitle: 'Free', premiumTitle: 'Premium',
    includesAds: 'Includes ads.', noAdsExp: 'Ad-free experience (no ads).',
    heroTag: 'PRIVATE FAMILY ARCHIVE',
    heroTitle: 'Preserve your family’s living story across generations.',
    heroDesc: 'Build your private family tree free with Aalayam. Map every relationship — parents, spouses, siblings, and children — with profile photos, memories, and instant sync in English, Malayalam, and Hindi across Web & Android (iOS coming soon).',
    exploreSample: 'Explore sample family',
    continueGoogle: 'Continue with Google',
    orEmail: 'or continue with email',
    welcomeBack: 'Welcome back',
    welcomeNew: 'Welcome',
    emailOtpTitle: 'Quick sign in',
    otpIntro: 'Enter your email and we’ll send a 6-digit code — no password needed.',
    sendCode: 'Send 6-digit code',
    verifyCodeTitle: 'Check your email',
    otpSentNote: 'Enter the 6-digit code sent to',
    otpCodeLabel: '6-digit code',
    verifyContinue: 'Verify & continue',
    resendCode: 'Resend code',
    changeEmail: 'Use a different email',
    useEmailOtp: 'Sign in with email code',
    usePassword: 'Use password instead',
    yourNameOpt: 'Your name (optional)',
    chooseLangLogin: 'Choose your language',
    draftWs: 'Local draft',
    draftBannerTag: 'GUEST DRAFT · THIS DEVICE',
    saveAndSync: 'Save & sync tree',
    continueTree: 'Continue your family tree',
    localDraftNote: 'Saved locally on this device · Sign in to sync',
    addParent: 'Parent',
    addSpouse: 'Spouse',
    addChild: 'Child',
    addSibling: 'Sibling',
    quickAddHint: 'Add a relative directly:',
    saveDraftPrompt: 'Sign in or enter your email to save and sync your draft family tree across devices.',
    signInRequired: 'Sign in required',
    signInToUnlock: 'Sign in to unlock',
    stepName: '1. Name',
    stepEmail: '2. Email',
    stepVerify: '3. Verify',
    signupNamePrompt: 'Step 1: Enter your full name to get started.',
    signupEmailPrompt: 'Enter your email address to receive a 6-digit verification code.',
    continueBtn: 'Continue',
    backBtn: 'Back',
    alreadyAccountSignIn: 'Already have an account? Sign in',
    houseNameLabel: 'Ancestral house / Tharavadu / Village',
    anniversaryLabel: 'Wedding anniversary',
    nakshatraLabel: 'Birth star / Nakshatra',
    occupationLabel: 'Occupation',
    phoneLabel: 'Phone / WhatsApp',
    setAsMe: 'Set as me',
    youBadge: 'You',
    inMemory: 'In loving memory',
    whatsNew: 'What’s new',
    yourName: 'Your name', emailAddr: 'Email address', passwordLabel: 'Password',
    featRelTitle: 'All Relationships', featRelDesc: 'Husband, Wife, Son, Daughter, Father, Mother, Brother & Sister.',
    featFreeTitle: 'Generous Free Plan', featFreeDesc: 'Up to 50 members and 10 member profile photos per tree free.',
    featPlatTitle: 'Web & Android', featPlatDesc: 'Seamless on Browser & Android (closed beta) with dark & light themes. iOS coming soon.'
  },
  ml: {
    workspace: 'വർക്ക്സ്പേസ്', myWorkspace: 'എന്റെ വർക്ക്സ്പേസ്', familyTree: 'കുടുംബ വൃക്ഷം', members: 'അംഗങ്ങൾ', photos: 'ഫോട്ടോകൾ',
    settings: 'ക്രമീകരണങ്ങൾ', treeTab: 'വൃക്ഷം', addMember: 'അംഗത്തെ ചേർക്കുക', createTree: 'കുടുംബ വൃക്ഷം സൃഷ്ടിക്കുക',
    treeTitle: 'കുടുംബ വൃക്ഷം', membersTitle: 'കുടുംബാംഗങ്ങൾ', photosTitle: 'കുടുംബ ഫോട്ടോകൾ',
    treeSub: 'നിങ്ങളുടെ വേരുകൾ അറിയുക, തലമുറകളെ ബന്ധിപ്പിക്കുക, കുടുംബ ചരിത്രം സംരക്ഷിക്കുക.',
    membersSub: 'ഈ കുടുംബത്തിലെ അംഗങ്ങളെയും ബന്ധങ്ങളെയും കണ്ടെത്തുക.',
    photosSub: 'നിങ്ങളുടെ കുടുംബ വൃക്ഷത്തിൽ സൂക്ഷിച്ച നിമിഷങ്ങൾ കാണുക.',
    statMembers: 'കുടുംബാംഗങ്ങൾ', statGenerations: 'തലമുറകൾ', statPhotos: 'ഫോട്ടോകൾ',
    privateWs: 'സ്വകാര്യ വർക്ക്സ്പേസ്', sampleWs: 'മാതൃകാ വർക്ക്സ്പേസ്', yourWs: 'നിങ്ങളുടെ കുടുംബ വർക്ക്സ്പേസ്', sampleTree: 'മാതൃകാ കുടുംബ വൃക്ഷം',
    expandAll: 'എല്ലാം തുറക്കുക', collapseAll: 'എല്ലാം ചുരുക്കുക', treeOptions: 'വൃക്ഷ ക്രമീകരണങ്ങൾ', openBranch: 'അടുത്ത തലമുറ കാണാൻ ഒരു ശാഖ തുറക്കുക.',
    findMember: 'അംഗത്തെ തിരയുക', signIn: 'സൈൻ ഇൻ', signOut: 'സൈൻ ഔട്ട്', createAccount: 'നിങ്ങളുടെ കുടുംബ വൃക്ഷം സൃഷ്ടിക്കുക', guestAccess: 'അതിഥി പ്രവേശനം',
    signInSub: 'അക്കൗണ്ടിലേക്ക് സൈൻ ഇൻ ചെയ്യുക', premiumPlan: 'പ്രീമിയം പ്ലാൻ', freePlan: 'സൗജന്യ പ്ലാൻ',
    husband: 'ഭർത്താവ്', wife: 'ഭാര്യ', spouse: 'പങ്കാളി', father: 'പിതാവ്', mother: 'മാതാവ്', parent: 'രക്ഷിതാവ്',
    son: 'മകൻ', daughter: 'മകൾ', child: 'കുട്ടി', brother: 'സഹോദരൻ', sister: 'സഹോദരി', sibling: 'സഹോദരങ്ങൾ',
    parents: 'മാതാപിതാക്കൾ', siblings: 'സഹോദരങ്ങൾ', children: 'മക്കൾ', spouseSec: 'ഭർത്താവ് / ഭാര്യ',
    addRelative: 'ബന്ധുവിനെ ചേർക്കുക', showInTree: 'വൃക്ഷത്തിൽ കാണിക്കുക', editProfile: 'പ്രൊഫൈൽ തിരുത്തുക', deleteMember: 'അംഗത്തെ നീക്കം ചെയ്യുക',
    language: 'ഭാഷ', chooseLang: 'ആപ്പ് ഭാഷ', account: 'അക്കൗണ്ട്', plan: 'പ്ലാൻ', viewPlans: 'പ്ലാനുകൾ കാണുക',
    mobileApp: 'മൊബൈൽ ആപ്പ്', installKinfolk: 'Aalayam ഇൻസ്റ്റാൾ ചെയ്യുക', allMembers: 'എല്ലാ അംഗങ്ങളും', photoCollection: 'ഫോട്ടോ ശേഖരം',
    privateNote: 'നിങ്ങളുടെ കുടുംബ വൃക്ഷം നിങ്ങളുടെ അക്കൗണ്ടിൽ സുരക്ഷിതമാണ്.', sampleNote: 'നിങ്ങൾ ഒരു മാതൃകാ കുടുംബമാണ് കാണുന്നത്.',
    startOwnTree: 'സ്വന്തം വൃക്ഷം തുടങ്ങുക', rootGen: 'ആദ്യ തലമുറ',
    kinfolkPremium: 'Aalayam പ്രീമിയം', premiumDesc: 'പരിധിയില്ലാത്ത വൃക്ഷങ്ങൾ, ശബ്ദ കഥകൾ, ആൽബങ്ങൾ, സഹകരണവും പരസ്യരഹിത അനുഭവവും.',
    managePlan: 'പ്ലാൻ നിയന്ത്രിക്കുക', explorePremium: 'പ്രീമിയം കാണുക', sampleTreeNote: 'മാതൃകാ വൃക്ഷം',
    collapseBranch: 'ശാഖ ചുരുക്കുക', childOne: 'കുട്ടി', childMany: 'മക്കൾ',
    born: 'ജനനം', died: 'മരണം', viewProfile: 'പ്രൊഫൈൽ കാണുക', familyMember: 'കുടുംബാംഗം',
    noPhotosAdded: 'ഫോട്ടോകൾ ഒന്നും ചേർത്തിട്ടില്ല.', chooseDropPhotos: 'ഫോട്ടോകൾ തിരഞ്ഞെടുക്കുക',
    photoHint: 'JPEG, PNG, അല്ലെങ്കിൽ WebP · പരമാവധി 2 MB', unlimitedPhotos: 'പരിധിയില്ലാത്ത ഫോട്ടോകൾ',
    uploadPhotosBtn: 'തിരഞ്ഞെടുത്ത ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്യുക', searchPlaceholder: 'പേര് അല്ലെങ്കിൽ സ്ഥലം തിരയുക',
    noMatches: 'പൊരുത്തപ്പെടുന്ന അംഗങ്ങളില്ല.', selectDate: 'തീയതി തിരഞ്ഞെടുക്കുക', today: 'ഇന്ന്', clear: 'മായ്ക്കുക',
    dateDone: 'ശരി', yearLabel: 'വർഷം', monthLabel: 'മാസം', dayLabel: 'ദിവസം',
    timelineTab: 'ടൈംലൈൻ', timelineAll: 'എല്ലാം', timelineBirths: 'ജനനം', timelineWeddings: 'വിവാഹം',
    timelineMemories: 'ഓർമ്മകൾ', timelineMemorials: 'സ്മരണകൾ', timelineOldest: 'ആദ്യം പഴയത്', timelineNewest: 'ആദ്യം പുതിയത്',
    timelineBorn: 'ജനനം', timelineMarried: 'വിവാഹ വാർഷികം', timelineEmpty: 'കുടുംബത്തിന്റെ ടൈംലൈൻ കാണാൻ ജനന, വിവാഹ അല്ലെങ്കിൽ സ്മരണ തീയതികൾ ചേർക്കുക.',
    editMember: 'അംഗത്തെ തിരുത്തുക', addNewMember: 'പുതിയ അംഗത്തെ ചേർക്കുക', fullName: 'മുഴുവൻ പേര്',
    birthDate: 'ജനനത്തീയതി', deathDate: 'മരണത്തീയതി', gender: 'ലിംഗഭേദം',
    unspecified: 'വ്യക്തമാക്കിയിട്ടില്ല', male: 'പുരുഷൻ', female: 'സ്ത്രീ', other: 'മറ്റുള്ളവ',
    noSpouse: 'പങ്കാളി ഇല്ല', parentInTree: 'വൃക്ഷത്തിലെ രക്ഷിതാവ്', noParent: 'രക്ഷിതാവ് ഇല്ല (ആദ്യ അംഗം)',
    secondParent: 'രണ്ടാമത്തെ രക്ഷിതാവ്', noSecondParent: 'രണ്ടാമത്തെ രക്ഷിതാവ് ഇല്ല',
    addressLabel: 'വിലാസം അല്ലെങ്കിൽ സ്ഥലം', notesLabel: 'കുറിപ്പുകൾ', saveChanges: 'മാറ്റങ്ങൾ സൂക്ഷിക്കുക',
    adFree: 'പരസ്യങ്ങളില്ല', adSupported: 'സൗജന്യം (പരസ്യങ്ങളോടെ)',
    adBannerCopy: 'Aalayam സൗജന്യ പതിപ്പിൽ പരസ്യങ്ങൾ ഉൾപ്പെടുന്നു. പരസ്യരഹിത അനുഭവത്തിന് പ്രീമിയത്തിലേക്ക് അപ്‌ഗ്രേഡ് ചെയ്യുക.',
    removeAds: 'പരസ്യങ്ങൾ നീക്കുക', cancel: 'റദ്ദാക്കുക', renameTree: 'പേര് മാറ്റുക', deleteTree: 'വൃക്ഷം നീക്കം ചെയ്യുക',
    yourTrees: 'നിങ്ങളുടെ കുടുംബ വൃക്ഷങ്ങൾ', noMembersYet: 'കുടുംബാംഗങ്ങൾ ആരുമില്ല',
    noMembersSub: 'ഡയറക്ടറി തുടങ്ങാൻ ആദ്യ അംഗത്തെ ചേർക്കുക.',
    noPhotosYet: 'കുടുംബ ഫോട്ടോകൾ ഒന്നുമില്ല', noPhotosSub: 'ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്യാൻ ഒരു അംഗത്തിന്റെ പ്രൊഫൈൽ തുറക്കുക.',
    viewMembers: 'അംഗങ്ങളെ കാണുക', freeTitle: 'സൗജന്യം', premiumTitle: 'പ്രീമിയം',
    includesAds: 'പരസ്യങ്ങൾ ഉൾപ്പെടുന്നു.', noAdsExp: 'പരസ്യരഹിത അനുഭവം (പരസ്യങ്ങളില്ല).',
    heroTag: 'സ്വകാര്യ കുടുംബ ശേഖരം',
    heroTitle: 'തലമുറകളിലൂടെ നിങ്ങളുടെ കുടുംബ ചരിത്രം സംരക്ഷിക്കൂ.',
    heroDesc: 'മാതാപിതാക്കൾ, പങ്കാളി, സഹോദരങ്ങൾ, മക്കൾ തുടങ്ങി എല്ലാ ബന്ധങ്ങളും പ്രൊഫൈൽ ഫോട്ടോകളോടെ മനോഹരമായി രേഖപ്പെടുത്തൂ.',
    exploreSample: 'മാതൃകാ കുടുംബം കാണുക',
    continueGoogle: 'Google വഴി തുടരുക',
    orEmail: 'അല്ലെങ്കിൽ ഇമെയിൽ ഉപയോഗിക്കുക',
    welcomeBack: 'സ്വാഗതം',
    welcomeNew: 'സ്വാഗതം',
    emailOtpTitle: 'വേഗത്തിൽ സൈൻ ഇൻ ചെയ്യൂ',
    otpIntro: 'നിങ്ങളുടെ ഇമെയിൽ നൽകൂ — പാസ്‌വേഡ് ഇല്ലാതെ 6-അക്ക കോഡ് അയക്കാം.',
    sendCode: '6-അക്ക കോഡ് അയക്കുക',
    verifyCodeTitle: 'ഇമെയിൽ പരിശോധിക്കുക',
    otpSentNote: 'ഈ ഇമെയിലിലേക്ക് അയച്ച 6-അക്ക കോഡ് നൽകുക:',
    otpCodeLabel: '6-അക്ക കോഡ്',
    verifyContinue: 'സ്ഥിരീകരിച്ച് തുടരുക',
    resendCode: 'കോഡ് വീണ്ടും അയക്കുക',
    changeEmail: 'മറ്റൊരു ഇമെയിൽ ഉപയോഗിക്കുക',
    useEmailOtp: 'ഇമെയിൽ കോഡ് വഴി പ്രവേശിക്കുക',
    usePassword: 'പാസ്‌വേഡ് ഉപയോഗിക്കുക',
    yourNameOpt: 'നിങ്ങളുടെ പേര് (ഐച്ഛികം)',
    chooseLangLogin: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
    draftWs: 'ലോക്കൽ ഡ്രാഫ്റ്റ്',
    draftBannerTag: 'അതിഥി ഡ്രാഫ്റ്റ് · ഈ ഡിവൈസ്',
    saveAndSync: 'സേവ് & സിങ്ക് ചെയ്യുക',
    continueTree: 'കുടുംബ വൃക്ഷം തുടരുക',
    localDraftNote: 'ഈ ഡിവൈസിൽ സൂക്ഷിച്ചിരിക്കുന്നു · സിങ്ക് ചെയ്യാൻ സൈൻ ഇൻ ചെയ്യുക',
    addParent: 'രക്ഷിതാവ്',
    addSpouse: 'പങ്കാളി',
    addChild: 'കുട്ടി',
    addSibling: 'സഹോദരങ്ങൾ',
    quickAddHint: 'ബന്ധുവിനെ നേരിട്ട് ചേർക്കുക:',
    saveDraftPrompt: 'നിങ്ങളുടെ ഡ്രാഫ്റ്റ് കുടുംബ വൃക്ഷം സേവ് ചെയ്യാനും സിങ്ക് ചെയ്യാനും സൈൻ ഇൻ ചെയ്യുക.',
    signInRequired: 'സൈൻ ഇൻ ആവശ്യമാണ്',
    signInToUnlock: 'തുറക്കാൻ സൈൻ ഇൻ ചെയ്യുക',
    stepName: '1. പേര്',
    stepEmail: '2. ഇമെയിൽ',
    stepVerify: '3. സ്ഥിരീകരണം',
    signupNamePrompt: 'ഘട്ടം 1: തുടങ്ങാൻ നിങ്ങളുടെ മുഴുവൻ പേര് നൽകുക.',
    signupEmailPrompt: '6-അക്ക സ്ഥിരീകരണ കോഡ് ലഭിക്കാൻ ഇമെയിൽ വിലാസം നൽകുക.',
    continueBtn: 'തുടരുക',
    backBtn: 'തിരികെ',
    alreadyAccountSignIn: 'അക്കൗണ്ട് ഉണ്ടോ? സൈൻ ഇൻ ചെയ്യുക',
    houseNameLabel: 'തറവാട് / വീട്ടുപേര് / ഗ്രാമം',
    anniversaryLabel: 'വിവാഹ വാർഷികം',
    nakshatraLabel: 'നക്ഷത്രം',
    occupationLabel: 'തൊഴിൽ',
    phoneLabel: 'ഫോൺ / വാട്സ്ആപ്പ്',
    setAsMe: 'ഇത് ഞാനാണ്',
    youBadge: 'നിങ്ങൾ',
    inMemory: 'സ്നേഹസ്മരണ',
    whatsNew: 'പുതിയ മാറ്റങ്ങൾ',
    yourName: 'നിങ്ങളുടെ പേര്', emailAddr: 'ഇമെയിൽ വിലാസം', passwordLabel: 'പാസ്‌വേഡ്',
    featRelTitle: 'എല്ലാ ബന്ധങ്ങളും', featRelDesc: 'ഭർത്താവ്, ഭാര്യ, മകൻ, മകൾ, പിതാവ്, മാതാവ്, സഹോദരൻ, സഹോദരി.',
    featFreeTitle: 'സൗജന്യ പ്ലാൻ', featFreeDesc: '50 അംഗങ്ങൾ വരെയും 10 പ്രൊഫൈൽ ഫോട്ടോകളും സൗജന്യം.',
    featPlatTitle: 'വെബിലും ആൻഡ്രോയിഡിലും', featPlatDesc: 'ബ്രൗസറിലും ആൻഡ്രോയിഡിലും പ്രവർത്തിക്കുന്നു (iOS ഉടൻ വരുന്നു).'
  },
  hi: {
    workspace: 'कार्यक्षेत्र', myWorkspace: 'मेरा कार्यक्षेत्र', familyTree: 'वंश वृक्ष', members: 'सदस्य', photos: 'फ़ोटो',
    settings: 'सेटिंग्स', treeTab: 'वृक्ष', addMember: 'सदस्य जोड़ें', createTree: 'वंश वृक्ष बनाएं',
    treeTitle: 'वंश वृक्ष', membersTitle: 'परिवार के सदस्य', photosTitle: 'पारिवारिक फ़ोटो',
    treeSub: 'अपनी जड़ों को जानें, पीढ़ियों को जोड़ें और अपने परिवार की कहानी सहेजें।',
    membersSub: 'इस परिवार के लोगों और रिश्तों को देखें।',
    photosSub: 'अपने वंश वृक्ष में सहेजे गए पलों को देखें।',
    statMembers: 'परिवार के सदस्य', statGenerations: 'पीढ़ियाँ', statPhotos: 'फ़ोटो',
    privateWs: 'निजी कार्यक्षेत्र', sampleWs: 'नमूना कार्यक्षेत्र', yourWs: 'आपका परिवार कार्यक्षेत्र', sampleTree: 'नमूना वंश वृक्ष',
    expandAll: 'सभी खोलें', collapseAll: 'सभी समेटें', treeOptions: 'वृक्ष विकल्प', openBranch: 'अगली पीढ़ी देखने के लिए शाखा खोलें।',
    findMember: 'सदस्य खोजें', signIn: 'साइन इन', signOut: 'साइन आउट', createAccount: 'अपना वंश वृक्ष बनाएं', guestAccess: 'अतिथि प्रवेश',
    signInSub: 'अपने खाते में साइन इन करें', premiumPlan: 'प्रीमियम प्लान', freePlan: 'निःशुल्क प्लान',
    husband: 'पति', wife: 'पत्नी', spouse: 'जीवनसाथी', father: 'पिता', mother: 'माता', parent: 'अभिभावक',
    son: 'बेटा', daughter: 'बेटी', child: 'संतान', brother: 'भाई', sister: 'बहन', sibling: 'भाई / बहन',
    parents: 'माता-पिता', siblings: 'भाई-बहन', children: 'संतान', spouseSec: 'पति / पत्नी',
    addRelative: 'रिश्तेदार जोड़ें', showInTree: 'वृक्ष में दिखाएं', editProfile: 'प्रोफ़ाइल बदलें', deleteMember: 'सदस्य हटाएं',
    language: 'भाषा', chooseLang: 'ऐप की भाषा', account: 'खाता', plan: 'प्लान', viewPlans: 'प्लान देखें',
    mobileApp: 'मोबाइल ऐप', installKinfolk: 'Aalayam इंस्टॉल करें', allMembers: 'सभी सदस्य', photoCollection: 'फ़ोटो संग्रह',
    privateNote: 'आपका वंश वृक्ष आपके खाते में निजी और सुरक्षित है।', sampleNote: 'आप एक नमूना परिवार देख रहे हैं।',
    startOwnTree: 'अपना वृक्ष शुरू करें', rootGen: 'प्रथम पीढ़ी',
    kinfolkPremium: 'Aalayam प्रीमियम', premiumDesc: 'असीमित वृक्ष, सह-संपादक आमंत्रण, ऑडियो कहानियाँ, एल्बम और विज्ञापन-मुक्त अनुभव।',
    managePlan: 'प्लान प्रबंधित करें', explorePremium: 'प्रीमियम देखें', sampleTreeNote: 'नमूना वृक्ष',
    collapseBranch: 'शाखा समेटें', childOne: 'संतान', childMany: 'संतानें',
    born: 'जन्म', died: 'निधन', viewProfile: 'प्रोफ़ाइल देखें', familyMember: 'परिवार का सदस्य',
    noPhotosAdded: 'अभी तक कोई फ़ोटो नहीं जोड़ी गई है।', chooseDropPhotos: 'फ़ोटो चुनें या ड्रॉप करें',
    photoHint: 'JPEG, PNG, या WebP · अधिकतम 2 MB', unlimitedPhotos: 'असीमित फ़ोटो',
    uploadPhotosBtn: 'चुनी हुई फ़ोटो अपलोड करें', searchPlaceholder: 'नाम या स्थान खोजें',
    noMatches: 'कोई मिलता-जुलता सदस्य नहीं मिला।', selectDate: 'तारीख़ चुनें', today: 'आज', clear: 'हटाएं',
    dateDone: 'हो गया', yearLabel: 'वर्ष', monthLabel: 'माह', dayLabel: 'दिन',
    timelineTab: 'समयरेखा', timelineAll: 'सभी', timelineBirths: 'जन्म', timelineWeddings: 'विवाह',
    timelineMemories: 'यादें', timelineMemorials: 'श्रद्धांजलि', timelineOldest: 'सबसे पुराना पहले', timelineNewest: 'सबसे नया पहले',
    timelineBorn: 'जन्म', timelineMarried: 'विवाह वर्षगांठ', timelineEmpty: 'परिवार की समयरेखा देखने के लिए जन्म, विवाह या पुण्यतिथि जोड़ें।',
    editMember: 'सदस्य संपादित करें', addNewMember: 'नया सदस्य जोड़ें', fullName: 'पूरा नाम',
    birthDate: 'जन्म तिथि', deathDate: 'निधन तिथि', gender: 'लिंग',
    unspecified: 'निर्दिष्ट नहीं', male: 'पुरुष', female: 'महिला', other: 'अन्य',
    noSpouse: 'कोई जीवनसाथी नहीं', parentInTree: 'वृक्ष में अभिभावक', noParent: 'कोई अभिभावक नहीं (मूल सदस्य)',
    secondParent: 'दूसरा अभिभावक', noSecondParent: 'कोई दूसरा अभिभावक नहीं',
    addressLabel: 'पता या स्थान', notesLabel: 'टिप्पणी', saveChanges: 'बदलाव सहेजें',
    adFree: 'विज्ञापन-मुक्त', adSupported: 'निःशुल्क (विज्ञापन सहित)',
    adBannerCopy: 'Aalayam निःशुल्क प्लान विज्ञापनों द्वारा समर्थित है। विज्ञापन-मुक्त अनुभव के लिए प्रीमियम चुनें।',
    removeAds: 'विज्ञापन हटाएं', cancel: 'रद्द करें', renameTree: 'नाम बदलें', deleteTree: 'वृक्ष हटाएं',
    yourTrees: 'आपके वंश वृक्ष', noMembersYet: 'अभी कोई सदस्य नहीं',
    noMembersSub: 'निर्देशिका शुरू करने के लिए पहला सदस्य जोड़ें।',
    noPhotosYet: 'अभी कोई पारिवारिक फ़ोटो नहीं', noPhotosSub: 'फ़ोटो अपलोड करने के लिए किसी सदस्य की प्रोफ़ाइल खोलें।',
    viewMembers: 'सदस्य देखें', freeTitle: 'निःशुल्क', premiumTitle: 'प्रीमियम',
    includesAds: 'विज्ञापन शामिल हैं।', noAdsExp: 'विज्ञापन-मुक्त अनुभव (कोई विज्ञापन नहीं)।',
    heroTag: 'निजी पारिवारिक संग्रह',
    heroTitle: 'पीढ़ियों तक अपने परिवार की कहानी को संजोकर रखें।',
    heroDesc: 'माता-पिता, जीवनसाथी, भाई-बहन और बच्चों सहित हर रिश्ते को प्रोफ़ाइल फ़ोटो और यादों के साथ खूबसूरती से जोड़ें।',
    exploreSample: 'नमूना परिवार देखें',
    continueGoogle: 'Google के साथ जारी रखें',
    orEmail: 'या ईमेल से जारी रखें',
    welcomeBack: 'वापसी पर स्वागत है',
    welcomeNew: 'स्वागत है',
    emailOtpTitle: 'त्वरित साइन इन',
    otpIntro: 'अपना ईमेल दर्ज करें — बिना पासवर्ड के 6-अंकों का कोड प्राप्त करें।',
    sendCode: '6-अंकों का कोड भेजें',
    verifyCodeTitle: 'अपना ईमेल जांचें',
    otpSentNote: 'इस ईमेल पर भेजा गया 6-अंकों का कोड दर्ज करें:',
    otpCodeLabel: '6-अंकों का कोड',
    verifyContinue: 'सत्यापित करें और जारी रखें',
    resendCode: 'कोड पुनः भेजें',
    changeEmail: 'दूसरा ईमेल उपयोग करें',
    useEmailOtp: 'ईमेल कोड से साइन इन करें',
    usePassword: 'पासवर्ड का उपयोग करें',
    yourNameOpt: 'आपका नाम (वैकल्पिक)',
    chooseLangLogin: 'अपनी भाषा चुनें',
    draftWs: 'स्थानीय ड्राफ्ट',
    draftBannerTag: 'अतिथि ड्राफ्ट · यह डिवाइस',
    saveAndSync: 'सेव और सिंक करें',
    continueTree: 'अपना वंश वृक्ष जारी रखें',
    localDraftNote: 'इस डिवाइस पर सहेजा गया · सिंक करने के लिए साइन इन करें',
    addParent: 'अभिभावक',
    addSpouse: 'जीवनसाथी',
    addChild: 'संतान',
    addSibling: 'भाई / बहन',
    quickAddHint: 'सीधे रिश्तेदार जोड़ें:',
    saveDraftPrompt: 'अपना ड्राफ्ट वंश वृक्ष सेव और सिंक करने के लिए साइन इन करें।',
    signInRequired: 'साइन इन आवश्यक है',
    signInToUnlock: 'अनलॉक करने के लिए साइन इन करें',
    stepName: '1. नाम',
    stepEmail: '2. ईमेल',
    stepVerify: '3. सत्यापन',
    signupNamePrompt: 'चरण 1: शुरू करने के लिए अपना पूरा नाम दर्ज करें।',
    signupEmailPrompt: '6-अंकों का सत्यापन कोड पाने के लिए अपना ईमेल पता दर्ज करें।',
    continueBtn: 'आगे बढ़ें',
    backBtn: 'पीछे',
    alreadyAccountSignIn: 'पहले से खाता है? साइन इन करें',
    houseNameLabel: 'पैतृक घर / गांव / कुल',
    anniversaryLabel: 'विवाह वर्षगांठ',
    nakshatraLabel: 'जन्म नक्षत्र',
    occupationLabel: 'व्यवसाय',
    phoneLabel: 'फ़ोन / व्हाट्सऐप',
    setAsMe: 'इसे मैं मानें',
    youBadge: 'आप',
    inMemory: 'श्रद्धांजलि',
    whatsNew: 'नए अपडेट',
    yourName: 'आपका नाम', emailAddr: 'ईमेल पता', passwordLabel: 'पासवर्ड',
    featRelTitle: 'सभी रिश्ते', featRelDesc: 'पति, पत्नी, बेटा, बेटी, पिता, माता, भाई और बहन।',
    featFreeTitle: 'निःशुल्क प्लान', featFreeDesc: '50 सदस्यों और 10 प्रोफ़ाइल फ़ोटो तक बिल्कुल मुफ़्त।',
    featPlatTitle: 'वेब और एंड्रॉइड पर', featPlatDesc: 'ब्राउज़र और एंड्रॉइड पर आसानी से उपलब्ध (iOS जल्द आ रहा है)।'
  }
};
function urlLang() {
  const pathCode = location.pathname.replace(/^\/+|\/+$/g, '');
  if (i18n[pathCode]) return pathCode;
  const paramCode = new URLSearchParams(location.search).get('lang');
  return i18n[paramCode] ? paramCode : null;
}
const getLang = () => {
  const fromUrl = urlLang();
  if (fromUrl) return fromUrl;
  const saved = localStorage.getItem('kinfolk_lang');
  return i18n[saved] ? saved : 'en';
};
const t = key => (i18n[getLang()] || i18n.en)[key] || i18n.en[key] || key;
function setLang(code) {
  if (!i18n[code]) return;
  localStorage.setItem('kinfolk_lang', code);
  document.documentElement.lang = code;
  if (!isNativeApp() && /^\/(?:ml|hi)?\/?$/.test(location.pathname)) {
    const nextPath = code === 'en' ? '/' : '/' + code;
    if (location.pathname !== nextPath || location.search) history.replaceState(null, '', nextPath);
  }
  layout();
  if (isAndroidPlayBilling() && state.user && state.playBilling?.enabled && !playRestoreRan) {
    playRestoreRan = true;
    restorePlayPurchases(true).catch(() => {});
  }
}
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const sample = [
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
const demo = { id: 'demo', name: 'The Bennett Family', members: sample };
const state = { user: null, limits: { trees: 1, members: 50, photos: 10, packTrees: 5, packMembers: 100, packPhotos: 50, packMemories: 50 }, trees: [], tree: demo, view: 'tree',
  open: new Set(), zoom: 1, query: '', animated: new Set(), emailEnabled: false, billingEnabled: false, packBillingEnabled: false,
  playBilling: { enabled: false, packProductId: 'aalayam_heritage_pack', premiumProductId: 'aalayam_premium' }, googleEnabled: false,
  previewDemo: false, sharedMode: false, draftMode: false, authTab: 'login', otpPending: null, treeMode: 'tree', focusMemberId: null, timelineFilter: 'all', timelineOrder: 'asc',
  ads: { enabled: true, interstitialsEnabled: false, admobBannerId: 'ca-app-pub-3940256099942544/6300978111', admobInterstitialId: 'ca-app-pub-3940256099942544/1033173712', admobTesting: true, adsenseClient: '', adsenseSlot: '' } };
let installPrompt;
let dialogReturn;
let toastTimer;
let toastHideTimer;
let treeRequest = 0;
let revealTarget = null;
let admobReady = false;
let adBannerState = 'none';
let adBannerWidth = 0;
let adLastMeasuredHeight = 0;
let adGeneration = 0;
let adSyncChain = Promise.resolve();
let adListenersAttached = false;
let adAppBackgrounded = false;
let adRetryTimer = null;
let adRetryCount = 0;
let adConsentLastAttempt = 0;
let adConsentPromise = null;
const adConsentState = { checked: false, canRequestAds: false, privacyRequired: false };
let adActionCount = 0;
let playProductsCache = null;
let playProductsPromise = null;
let playRestoreRan = false;
let otpCountdownTimer = null;
let importingDraft = false;
const DRAFT_STORAGE_KEY = 'kinfolk_draft_v1';
const DRAFT_MEMBER_LIMIT = 5;

const isDraft = () => !state.user && state.draftMode;
const canEditTree = () => isDraft() || (Boolean(state.user) && !state.sharedMode && state.tree?.role !== 'viewer');
const isTreeOwner = () => isDraft() || (Boolean(state.user) && !state.sharedMode && (state.tree?.role || 'owner') === 'owner');
const activeMeId = () => {
  if (!state.tree) return null;
  if (state.user) return state.tree.meMemberId || null;
  return localStorage.getItem('kinfolk_me_' + (state.tree.id || 'demo')) || null;
};
let activeRecorder = null;
let recordedAudioBlob = null;
const voiceBlobCache = new Map();
function normalizeEpochMs(ts) {
  const n = Number(ts || 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n < 1e11 ? n * 1000 : n;
}
function formatDateIST(ts) {
  const ms = normalizeEpochMs(ts);
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(ms));
}
function formatIsoIST(ts) {
  const ms = normalizeEpochMs(ts);
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(ms));
}
async function fetchVoiceBlobUrl(url) {
  if (!url) return '';
  if (voiceBlobCache.has(url)) return voiceBlobCache.get(url);
  const headers = {};
  if (isNativeApp()) {
    const token = getNativeSessionToken();
    if (token) headers.Authorization = 'Bearer ' + token;
  }
  const resp = await fetch(url, { credentials: 'include', headers });
  if (!resp.ok) throw new Error('Audio unavailable');
  const buf = await resp.arrayBuffer();
  const mime = inferAudioMime({ type: resp.headers.get('content-type') });
  const blobUrl = URL.createObjectURL(new Blob([buf], { type: mime }));
  voiceBlobCache.set(url, blobUrl);
  return blobUrl;
}
function hydrateVoicePlayers(root = dialog) {
  root?.querySelectorAll('audio.voice-audio-player[data-voice-src]').forEach(el => {
    const src = el.dataset.voiceSrc;
    if (!src) return;
    const cached = voiceBlobCache.get(src);
    if (cached) {
      if (el.src !== cached) { el.src = cached; el.load?.(); }
      return;
    }
    fetchVoiceBlobUrl(src).then(blobUrl => {
      if (!el.isConnected || el.dataset.voiceSrc !== src) return;
      el.src = blobUrl;
      el.load?.();
    }).catch(() => {
      if (el.isConnected && !el.getAttribute('src')) el.src = src;
    });
  });
}
function inferAudioMime(file) {
  const raw = String(file?.type || '').split(';')[0].trim().toLowerCase();
  const alias = {
    'video/webm': 'audio/webm',
    'audio/mp3': 'audio/mpeg',
    'audio/x-mpeg': 'audio/mpeg',
    'audio/x-m4a': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'audio/mp4a-latm': 'audio/mp4',
    'audio/x-wav': 'audio/wav',
    'audio/wave': 'audio/wav'
  };
  if (alias[raw]) return alias[raw];
  if (raw.startsWith('audio/')) return raw;
  const name = String(file?.name || '').toLowerCase();
  if (name.endsWith('.mp3')) return 'audio/mpeg';
  if (name.endsWith('.m4a') || name.endsWith('.mp4')) return 'audio/mp4';
  if (name.endsWith('.wav')) return 'audio/wav';
  if (name.endsWith('.ogg') || name.endsWith('.opus')) return 'audio/ogg';
  if (name.endsWith('.webm')) return 'audio/webm';
  if (name.endsWith('.aac')) return 'audio/aac';
  if (name.endsWith('.flac')) return 'audio/flac';
  return 'audio/mpeg';
}
let recordTimer = null;
let recordStart = 0;
function loadDraft() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object' && Array.isArray(raw.members)) {
      return {
        id: 'draft',
        name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 100) : 'My Family Tree',
        readOnly: false,
        members: raw.members.filter(m => m && typeof m === 'object' && typeof m.id === 'string' && typeof m.name === 'string').map(m => ({
          id: m.id,
          name: m.name,
          birth: m.birth || '',
          death: m.death || '',
          address: m.address || '',
          note: m.note || '',
          houseName: m.houseName || '',
          anniversary: m.anniversary || '',
          nakshatra: m.nakshatra || '',
          occupation: m.occupation || '',
          phone: m.phone || '',
          parentId: m.parentId || null,
          otherParentId: m.otherParentId || null,
          spouseId: m.spouseId || null,
          gender: m.gender || '',
          photos: [],
          memories: [],
          voices: [],
          tributes: []
        }))
      };
    }
  } catch {}
  return { id: 'draft', name: 'My Family Tree', readOnly: false, members: [] };
}
function saveDraft(draft) {
  const payload = {
    id: 'draft',
    name: typeof draft?.name === 'string' && draft.name.trim() ? draft.name.trim().slice(0, 100) : 'My Family Tree',
    members: (draft?.members || []).map(({ photos, ...rest }) => rest)
  };
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
}
function clearDraft() {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}
function hasSavedDraft() {
  return loadDraft().members.length > 0;
}
function openSaveAuth(notice = '') {
  authDialog('otp-name', '', { signup: true });
  if (notice) toast(notice);
}
function signInGate(previewHtml, title, description, options = {}) {
  const compact = Boolean(options.compact);
  const action = options.action || 'save-account';
  const btnLabel = options.btnLabel || t('signInToUnlock');
  return '<div class="signin-gate' + (compact ? ' compact' : '') + '">' +
    '<div class="signin-gate-blur" aria-hidden="true">' + previewHtml + '</div>' +
    '<div class="signin-gate-overlay">' +
      '<span class="signin-gate-badge">' + icon('lock', 13) + '<span>' + esc(t('signInRequired')) + '</span></span>' +
      (title ? '<strong>' + esc(title) + '</strong>' : '') +
      (description ? '<p>' + esc(description) + '</p>' : '') +
      act(action, btnLabel, 'arrow', compact ? 'primary signin-gate-btn' : 'primary') +
    '</div>' +
  '</div>';
}
function showDraftLimitGate() {
  const preview = '<div class="member-usage-pill"><span><strong>' + DRAFT_MEMBER_LIMIT + ' / 50</strong> members used · Free plan</span></div>' +
    '<label>' + esc(t('fullName')) + '<input type="text" tabindex="-1" value="Lakshmi Nair" readonly></label>' +
    genderPills('female') +
    '<div class="form-actions"><span class="button primary">' + esc(t('addMember')) + '</span></div>';
  modal(t('addNewMember'), signInGate(preview,
    'Sign in to add more than ' + DRAFT_MEMBER_LIMIT + ' members',
    'Your ' + DRAFT_MEMBER_LIMIT + ' draft members are saved here. Sign in free to keep building (up to 50 members) and sync across devices.',
    { btnLabel: 'Sign in free to continue' }));
}
function enterDraftMode() {
  state.previewDemo = false;
  state.sharedMode = false;
  state.draftMode = true;
  state.view = 'tree';
  state.open.clear();
  state.zoom = 1;
  state.tree = loadDraft();
  for (const m of state.tree.members) {
    if (m.parentId) state.open.add(m.parentId);
    if (m.otherParentId) state.open.add(m.otherParentId);
  }
  layout();
  if (!state.tree.members.length) memberForm('');
}
function draftSyncSpouse(members, memberId, spouseId) {
  for (const m of members) {
    if (m.spouseId === memberId && m.id !== memberId) m.spouseId = null;
  }
  if (spouseId) {
    for (const m of members) {
      if (m.spouseId === spouseId && m.id !== memberId) m.spouseId = null;
    }
    const target = members.find(m => m.id === memberId);
    const partner = members.find(m => m.id === spouseId);
    if (target) target.spouseId = spouseId;
    if (partner) partner.spouseId = memberId;
  }
}
function ancestorsOfMap(byId, startId) {
  const ancestors = new Set();
  const pending = [];
  const start = byId.get(startId);
  if (start?.parentId) pending.push(start.parentId);
  if (start?.otherParentId) pending.push(start.otherParentId);
  while (pending.length) {
    const cur = pending.pop();
    if (!cur || ancestors.has(cur)) continue;
    ancestors.add(cur);
    const m = byId.get(cur);
    if (m?.parentId) pending.push(m.parentId);
    if (m?.otherParentId) pending.push(m.otherParentId);
  }
  return ancestors;
}
function draftAttachParent(child, newParentId) {
  if (child.parentId === newParentId || child.otherParentId === newParentId) return;
  if (!child.parentId) child.parentId = newParentId;
  else if (!child.otherParentId) child.otherParentId = newParentId;
  else throw new Error((child.name || 'This member') + ' already has two parents.');
}
function draftSyncChildren(members, memberId, desiredIds, excludeIds = [], removeUnselected = true) {
  const byId = new Map(members.map(m => [m.id, m]));
  const ancestors = ancestorsOfMap(byId, memberId);
  const desired = [...new Set((desiredIds || []).filter(Boolean))];
  const desiredSet = new Set(desired);
  for (const childId of desired) {
    if (childId === memberId) throw new Error('A member cannot be their own child.');
    if (excludeIds.includes(childId)) throw new Error('A parent or spouse cannot also be listed as a child.');
    if (ancestors.has(childId)) throw new Error('This change would create a circular relationship.');
    const child = byId.get(childId);
    if (!child) throw new Error('Choose a child from this tree.');
    draftAttachParent(child, memberId);
  }
  if (!removeUnselected) return;
  for (const m of members) {
    if (desiredSet.has(m.id)) continue;
    if (m.parentId === memberId) { m.parentId = m.otherParentId || null; m.otherParentId = null; }
    else if (m.otherParentId === memberId) { m.otherParentId = null; }
  }
}
function draftInsertBetween(members, memberId, upperParentId, lowerChildId) {
  const byId = new Map(members.map(m => [m.id, m]));
  const upper = byId.get(upperParentId);
  const lower = byId.get(lowerChildId);
  const middle = byId.get(memberId);
  if (!upper || !lower || !middle) throw new Error('Choose valid members from this tree.');
  if (memberId === upperParentId || memberId === lowerChildId || upperParentId === lowerChildId) {
    throw new Error('Choose three different members to insert between.');
  }
  if (lower.parentId !== upperParentId && lower.otherParentId !== upperParentId) {
    throw new Error('Choose an existing parent-child link to insert between.');
  }
  if (ancestorsOfMap(byId, upperParentId).has(memberId) || ancestorsOfMap(byId, memberId).has(lowerChildId)) {
    throw new Error('This change would create a circular relationship.');
  }
  draftAttachParent(middle, upperParentId);
  if (lower.parentId === upperParentId) {
    if (lower.otherParentId === memberId) { lower.parentId = memberId; lower.otherParentId = null; }
    else lower.parentId = memberId;
  } else if (lower.otherParentId === upperParentId) {
    lower.otherParentId = lower.parentId === memberId ? null : memberId;
  }
}
function draftMaybeLinkCoParent(members, newParentId, coParentId) {
  if (!coParentId || coParentId === newParentId) return;
  const co = members.find(m => m.id === coParentId);
  const np = members.find(m => m.id === newParentId);
  if (!co || !np || co.spouseId || np.spouseId) return;
  if (np.parentId === co.id || np.otherParentId === co.id || co.parentId === np.id || co.otherParentId === np.id) return;
  np.spouseId = co.id;
  co.spouseId = np.id;
}
async function importDraftIfNeeded() {
  if (!state.user || importingDraft) return '';
  const draft = loadDraft();
  if (!draft.members.length) return '';
  importingDraft = true;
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
    importingDraft = false;
  }
}

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.aalayam.familytree';
const DEFAULT_SUPPORT_EMAIL = 'dhegodcoder@gmail.com';
const INSTAGRAM_URL = 'https://instagram.com/aalayam.familytree';
const supportAddress = () => state.supportEmail || DEFAULT_SUPPORT_EMAIL;
const isNativeApp = () => Boolean(window.Capacitor?.isNativePlatform?.());
const isAndroidPlayBilling = () => window.Capacitor?.getPlatform?.() === 'android' && Boolean(window.Capacitor?.Plugins?.PlayBilling);
const isPremium = () => state.user?.plan === 'premium';
const isAdFree = () => ['pack', 'premium'].includes(state.user?.plan);
const treeLimit = () => state.user?.plan === 'premium' ? Infinity : state.user?.plan === 'pack' ? (state.limits.packTrees || 5) : (state.limits.trees || 1);
const memberCap = () => state.user?.plan === 'premium' ? Infinity : state.user?.plan === 'pack' ? (state.limits.packMembers || 100) : (state.limits.members || 50);
const tierRingClass = () => state.user?.plan === 'premium' ? 'tier-premium' : state.user?.plan === 'pack' ? 'tier-pack' : 'tier-free';
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const DEFAULT_NATIVE_API_BASE = 'https://aalayam.midhunmoorthiyedam.in';
const NATIVE_SESSION_KEY = 'kinfolk_native_session_v1';
const getNativeSessionToken = () => (isNativeApp() ? (localStorage.getItem(NATIVE_SESSION_KEY) || '') : '');
const setNativeSessionToken = token => {
  if (!isNativeApp()) return;
  if (token) localStorage.setItem(NATIVE_SESSION_KEY, token);
  else localStorage.removeItem(NATIVE_SESSION_KEY);
};
const mediaUrl = url => (typeof url === 'string' && url.startsWith('/api/') ? apiBase() + url : url || '');
function apiBase() {
  const configured = localStorage.getItem('kinfolk_api_base') || window.KINFOLK_API_BASE || '';
  if (configured) return configured.replace(/\/+$/, '');
  return isNativeApp() ? DEFAULT_NATIVE_API_BASE : '';
}
let pendingLoads = 0;
let loaderTimer = null;
function showLoader() {
  if (document.querySelector('#aalayam-splash')) return;
  pendingLoads++;
  if (pendingLoads !== 1) return;
  clearTimeout(loaderTimer);
  loaderTimer = setTimeout(() => {
    const el = document.querySelector('#aalayam-loader');
    if (!el || pendingLoads <= 0 || document.querySelector('#aalayam-splash')) return;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('active'));
  }, 110);
}
function hideLoader() {
  pendingLoads = Math.max(0, pendingLoads - 1);
  if (pendingLoads > 0) return;
  clearTimeout(loaderTimer);
  const el = document.querySelector('#aalayam-loader');
  if (!el) return;
  el.classList.remove('active');
  setTimeout(() => { if (pendingLoads === 0) el.hidden = true; }, 200);
}
function showSplash(name = '', isNew = false) {
  if (reducedMotion()) return;
  clearTimeout(loaderTimer);
  const loader = document.querySelector('#aalayam-loader');
  if (loader) { loader.classList.remove('active'); loader.hidden = true; }
  document.querySelector('#aalayam-splash')?.remove();
  const splash = document.createElement('div');
  splash.id = 'aalayam-splash';
  splash.className = 'aalayam-splash';
  splash.setAttribute('aria-hidden', 'true');
  const greeting = isNew ? t('welcomeNew') : t('welcomeBack');
  splash.innerHTML = '<div class="aalayam-splash-inner">' +
    '<div class="aalayam-splash-logo">' + icon('brand', 46) + '</div>' +
    '<h2>Aalayam<span>.</span></h2>' +
    '<p>' + esc(name ? greeting + ', ' + name : 'The family tree') + '</p></div>';
  document.body.appendChild(splash);
  requestAnimationFrame(() => splash.classList.add('visible'));
  if (window.gsap) {
    window.gsap.fromTo(splash.querySelector('.aalayam-splash-inner'),
      { opacity: 0, y: 16, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    window.gsap.fromTo(splash.querySelector('.aalayam-splash-logo'),
      { scale: 0.72, rotate: -6 },
      { scale: 1, rotate: 0, duration: 0.55, ease: 'back.out(1.7)' });
    splash.querySelectorAll('.aalayam-splash-logo svg path, .aalayam-splash-logo svg circle').forEach((shape, idx) => {
      const len = shape.getTotalLength?.() || 0;
      if (len) {
        window.gsap.fromTo(shape,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.6, delay: 0.1 + idx * 0.08, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' });
      }
    });
  }
  setTimeout(() => {
    splash.classList.remove('visible');
    setTimeout(() => { splash.remove(); syncAds(); }, 360);
  }, 1350);
}
async function api(url, method = 'GET', data, opts = {}) {
  const skipLoader = Boolean(opts.silent) || url.startsWith('/api/auth/');
  if (!skipLoader) showLoader();
  try {
    const headers = {};
    if (isNativeApp()) {
      headers['X-Session-Mode'] = 'bearer';
      const sessionToken = getNativeSessionToken();
      if (sessionToken) headers.Authorization = 'Bearer ' + sessionToken;
    }
    const options = { method, credentials: 'include', headers };
    if (data !== undefined) {
      headers['Content-Type'] = data instanceof Blob ? data.type : 'application/json';
      options.body = data instanceof Blob ? data : JSON.stringify(data);
    }
    const target = url.startsWith('/') ? apiBase() + url : url;
    const response = await fetch(target, options);
    const rawText = await response.text();
    let value = {};
    if (rawText) {
      try { value = JSON.parse(rawText); }
      catch { if (!response.ok) throw new Error('Server returned an unexpected response.'); }
    }
    if (!response.ok) throw new Error(value.error || 'Something went wrong.');
    return value;
  } finally {
    if (!skipLoader) hideLoader();
  }
}
/* Ads temporarily commented out while stabilizing core app UI.
const isNativeBannerHostManaged = () => Boolean(window.AalayamAdHost?.isBottomDocked || window.AalayamAdHost?.isTopDocked);
function syncDockedBannerClasses() {
  const dockedTop = Boolean(window.AalayamAdHost?.isTopDocked?.());
  const dockedBottom = Boolean(window.AalayamAdHost?.isBottomDocked?.());
  document.documentElement.classList.toggle('native-ad-docked-top', dockedTop);
  document.documentElement.classList.toggle('native-ad-docked-bottom', dockedBottom);
  return dockedTop || dockedBottom;
}
function setBannerReservedHeight(heightPx) {
  if (syncDockedBannerClasses() || isNativeBannerHostManaged()) {
    document.documentElement.style.setProperty('--ad-banner-height', '0px');
    document.body.classList.remove('native-ads-active');
    return;
  }
  const clean = Math.max(0, Math.round(Number(heightPx) || 0));
  document.documentElement.style.setProperty('--ad-banner-height', clean ? clean + 'px' : '0px');
  document.body.classList.toggle('native-ads-active', clean > 0);
}
function desiredAdPlacement() {
  if (!isNativeApp() || !window.Capacitor?.Plugins?.AdMob) return 'none';
  if (state.ads?.enabled === false || isAdFree()) return 'none';
  if (!state.user && !state.previewDemo && !state.sharedMode && !state.draftMode) return 'none';
  if (!state.tree || (state.view !== 'tree' && state.view !== 'members')) return 'none';
  if (adAppBackgrounded || document.visibilityState !== 'visible') return 'none';
  if (document.querySelector('#aalayam-splash')) return 'none';
  if (dialog.open || document.body.classList.contains('keyboard-open')) return 'none';
  if (document.querySelector('#sidebar.mobile-open') || document.fullscreenElement) return 'none';
  if (window.innerHeight < 420 || window.innerWidth < 300) return 'none';
  return 'workspace-banner';
}
function attachAdListeners(AdMob) {
  if (adListenersAttached || !AdMob?.addListener) return;
  adListenersAttached = true;
  AdMob.addListener('bannerAdSizeChanged', info => {
    const height = Math.max(0, Math.round(Number(info?.height) || 0));
    if (height > 0) {
      if (desiredAdPlacement() === 'none' || !adConsentState.canRequestAds) {
        setBannerReservedHeight(0);
        syncAds();
        return;
      }
      adBannerState = 'shown';
      adBannerWidth = window.innerWidth;
      adLastMeasuredHeight = height;
      adRetryCount = 0;
      setBannerReservedHeight(height);
    } else {
      if (adBannerState === 'shown') adBannerState = 'hidden';
      setBannerReservedHeight(0);
    }
  });
  AdMob.addListener('bannerAdFailedToLoad', () => {
    adBannerState = 'none';
    setBannerReservedHeight(0);
    clearTimeout(adRetryTimer);
    if (desiredAdPlacement() !== 'none' && adConsentState.canRequestAds && adRetryCount < 2) {
      const delay = adRetryCount === 0 ? 5000 : 15000;
      adRetryCount++;
      adRetryTimer = setTimeout(() => syncAds(), delay);
    }
  });
  window.Capacitor?.Plugins?.App?.addListener?.('appStateChange', ({ isActive }) => {
    adAppBackgrounded = !isActive;
    syncAds();
  });
}
async function ensureAdConsent(AdMob, forceRefresh = false) {
  if (adConsentPromise) return adConsentPromise;
  const now = Date.now();
  if (!forceRefresh && adConsentState.checked && adConsentState.canRequestAds) return adConsentState.canRequestAds;
  if (!forceRefresh && !adConsentState.canRequestAds && now - adConsentLastAttempt < 30000) return false;
  adConsentLastAttempt = now;
  adConsentPromise = (async () => {
    try {
      let info = await AdMob.requestConsentInfo();
      if (info?.isConsentFormAvailable && !info?.canRequestAds) {
        if (!dialog.open && !document.body.classList.contains('keyboard-open') && document.visibilityState === 'visible') {
          info = await AdMob.showConsentForm();
        }
      }
      adConsentState.checked = true;
      adConsentState.canRequestAds = Boolean(info?.canRequestAds);
      adConsentState.privacyRequired = info?.privacyOptionsRequirementStatus === 'REQUIRED';
    } catch (error) {
      console.warn('AdMob consent:', error?.message || error);
      adConsentState.checked = true;
      adConsentState.canRequestAds = false;
    } finally {
      adConsentPromise = null;
    }
    return adConsentState.canRequestAds;
  })();
  return adConsentPromise;
}
function syncAds() {
  const AdMob = window.Capacitor?.Plugins?.AdMob;
  if (!AdMob || !isNativeApp()) return Promise.resolve();
  attachAdListeners(AdMob);
  const gen = ++adGeneration;
  if (desiredAdPlacement() === 'none') {
    clearTimeout(adRetryTimer);
    setBannerReservedHeight(0);
  }
  adSyncChain = adSyncChain.then(async () => {
    const stale = () => gen !== adGeneration;
    try {
      const hardDisable = state.ads?.enabled === false || isAdFree() || (adConsentState.checked && !adConsentState.canRequestAds);
      const placement = desiredAdPlacement();
      if (hardDisable || placement === 'none') {
        clearTimeout(adRetryTimer);
        setBannerReservedHeight(0);
        if (hardDisable) {
          if (adBannerState !== 'none') {
            await AdMob.removeBanner().catch(() => {});
            adBannerState = 'none';
          }
          return;
        }
        if (adBannerState === 'shown') {
          await AdMob.hideBanner().catch(() => {});
          adBannerState = 'hidden';
        }
        return;
      }
      const allowed = await ensureAdConsent(AdMob);
      if (stale() || desiredAdPlacement() === 'none' || !allowed) {
        if (!allowed && adBannerState !== 'none') {
          await AdMob.removeBanner().catch(() => {});
          adBannerState = 'none';
        }
        setBannerReservedHeight(0);
        return;
      }
      if (!admobReady) {
        await AdMob.initialize({ initializeForTesting: Boolean(state.ads?.admobTesting) });
        admobReady = true;
      }
      if (stale() || desiredAdPlacement() === 'none') {
        setBannerReservedHeight(0);
        return;
      }
      const widthChanged = adBannerWidth > 0 && Math.abs(window.innerWidth - adBannerWidth) > 8;
      if (widthChanged && adBannerState !== 'none') {
        await AdMob.removeBanner().catch(() => {});
        adBannerState = 'none';
        adBannerWidth = 0;
        setBannerReservedHeight(0);
        if (stale() || desiredAdPlacement() === 'none') return;
      }
      if (adBannerState === 'hidden') {
        if (adLastMeasuredHeight > 0) setBannerReservedHeight(adLastMeasuredHeight);
        await AdMob.resumeBanner();
        if (stale() || desiredAdPlacement() === 'none') {
          setBannerReservedHeight(0);
          await AdMob.hideBanner().catch(() => {});
          adBannerState = 'hidden';
          return;
        }
        adBannerState = 'shown';
        adBannerWidth = window.innerWidth;
        return;
      }
      if (adBannerState === 'none') {
        const size = await AdMob.getAdaptiveBannerSize().catch(() => ({ height: 60 }));
        if (stale() || desiredAdPlacement() === 'none') {
          setBannerReservedHeight(0);
          return;
        }
        const height = Math.max(0, Math.round(Number(size?.height) || 0));
        if (!height || height > window.innerHeight * 0.22) {
          setBannerReservedHeight(0);
          return;
        }
        adLastMeasuredHeight = height;
        setBannerReservedHeight(height);
        await AdMob.showBanner({
          adId: state.ads?.admobBannerId || 'ca-app-pub-3940256099942544/6300978111',
          adSize: 'ADAPTIVE_BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
          isTesting: Boolean(state.ads?.admobTesting)
        });
        if (stale() || desiredAdPlacement() === 'none') {
          setBannerReservedHeight(0);
          await AdMob.hideBanner().catch(() => {});
          adBannerState = 'hidden';
          return;
        }
        adBannerState = 'shown';
        adBannerWidth = window.innerWidth;
      }
    } catch (error) {
      console.warn('AdMob:', error?.message || error);
      setBannerReservedHeight(0);
    }
  });
  return adSyncChain;
}
async function maybeShowInterstitial() {
  if (state.ads?.enabled === false || state.ads?.interstitialsEnabled !== true || isAdFree() || !isNativeApp()) return;
  if (!adConsentState.canRequestAds) return;
  const AdMob = window.Capacitor?.Plugins?.AdMob;
  if (!AdMob) return;
  adActionCount++;
  if (adActionCount % 4 !== 0) return;
  try {
    if (!admobReady) {
      await AdMob.initialize({ initializeForTesting: Boolean(state.ads?.admobTesting) });
      admobReady = true;
    }
    await AdMob.prepareInterstitial({
      adId: state.ads?.admobInterstitialId || 'ca-app-pub-3940256099942544/1033173712',
      isTesting: Boolean(state.ads?.admobTesting)
    });
    await AdMob.showInterstitial();
  } catch (error) {
    console.warn('AdMob interstitial:', error?.message || error);
  }
}
function renderWebAd() {
  if (isNativeApp() || state.ads?.enabled === false || isAdFree()) return '';
  if (state.ads?.adsenseClient && state.ads?.adsenseSlot) {
    if (!document.querySelector('script[data-kinfolk-adsense]')) {
      const s = document.createElement('script');
      s.async = true;
      s.dataset.kinfolkAdsense = '1';
      s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(state.ads.adsenseClient);
      document.head.appendChild(s);
    }
    return '<aside class="ad-banner" aria-label="Advertisement"><ins class="adsbygoogle" style="display:block" data-ad-client="' +
      esc(state.ads.adsenseClient) + '" data-ad-slot="' + esc(state.ads.adsenseSlot) + '" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>';
  }
  return '<aside class="ad-banner" aria-label="Sponsored"><span class="ad-badge">AD</span>' +
    '<span class="ad-copy">' + t('adBannerCopy') + '</span>' +
    act('plans', t('removeAds'), 'crown', 'outline') + '</aside>';
}
*/
function syncDockedBannerClasses() {
  document.documentElement.classList.remove('native-ad-docked-top', 'native-ad-docked-bottom');
  return false;
}
function setBannerReservedHeight() {
  document.documentElement.style.setProperty('--ad-banner-height', '0px');
  document.body.classList.remove('native-ads-active');
}
function syncAds() {
  setBannerReservedHeight();
  return Promise.resolve();
}
async function maybeShowInterstitial() {}
function renderWebAd() { return ''; }
function showToastTopLayer(box) {
  if (!box) return;
  if (typeof box.showPopover === 'function') {
    if (!box.hasAttribute('popover')) box.setAttribute('popover', 'manual');
    try {
      if (box.matches(':popover-open')) box.hidePopover();
      box.showPopover();
      return;
    } catch {}
  }
  const host = dialog?.open ? dialog : document.body;
  if (host && box.parentElement !== host) host.appendChild(box);
}
function toast(message) {
  const box = document.querySelector('#toast');
  if (!box) return;
  box.textContent = message;
  clearTimeout(toastTimer);
  clearTimeout(toastHideTimer);
  showToastTopLayer(box);
  box.classList.remove('visible');
  void box.offsetWidth;
  box.classList.add('visible');
  toastTimer = setTimeout(() => {
    box.classList.remove('visible');
    if (typeof box.hidePopover === 'function') {
      toastHideTimer = setTimeout(() => {
        if (!box.classList.contains('visible')) {
          try { if (box.matches(':popover-open')) box.hidePopover(); } catch {}
        }
      }, 220);
    }
  }, 4200);
}
function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map(word => word[0] || '').join('');
}
function avatar(member, size = '') {
  const photo = member.photos?.[0];
  return '<span class="avatar ' + size + '"><span>' + esc(initials(member.name)) + '</span>' +
    (photo ? photoImage(photo, '') : '') + '</span>';
}
function photoImage(photo, alt, classes = '') {
  const src = mediaUrl(photo.url);
  if (photo.tile === undefined) {
    return '<img class="' + classes + '" src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">';
  }
  const left = -(photo.tile % 3) * 100;
  const top = -Math.floor(photo.tile / 3) * 100;
  return '<span class="sprite ' + classes + '"><img class="sheet" src="' + esc(src) + '" alt="' + esc(alt) +
    '" style="left:' + left + '%;top:' + top + '%" loading="lazy"></span>';
}
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement && event.target.closest('.avatar')) event.target.hidden = true;
}, true);
function act(action, label, symbol, classes = '', id = '') {
  return '<button type="button" class="button ' + classes + '" data-action="' + action + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' +
    (symbol ? icon(symbol, 18) : '') + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>';
}
function tool(action, label, symbol, id = '', aria = '') {
  return '<button type="button" class="icon-button" data-action="' + action + '" aria-label="' + label + '" title="' + label + '"' +
    (id ? ' data-id="' + esc(id) + '"' : '') + aria + '>' + icon(symbol, 18) + '</button>';
}
function nav(view, label, symbol) {
  return '<button class="nav-item ' + (state.view === view ? 'active' : '') + '" data-action="view" data-id="' + view +
    '"' + (state.view === view ? ' aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + label + '</span></button>';
}
function langToggleMarkup(code) {
  return '<div class="lang-toggle" role="group" aria-label="' + t('chooseLang') + '">' +
    [['en', 'EN'], ['ml', 'മലയാളം'], ['hi', 'हिन्दी']].map(([id, label]) =>
      '<button type="button" class="lang-option' + (code === id ? ' active' : '') + '" data-action="set-lang" data-id="' + id + '" aria-pressed="' + (code === id) + '">' + label + '</button>'
    ).join('') + '</div>';
}
function themeToggleMarkup() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  return '<div class="lang-toggle" role="group" aria-label="Theme">' +
    '<button type="button" class="lang-option' + (!isDark ? ' active' : '') + '" data-action="set-theme" data-id="light" aria-pressed="' + (!isDark) + '">' + icon('sun', 14) + '<span>Light</span></button>' +
    '<button type="button" class="lang-option' + (isDark ? ' active' : '') + '" data-action="set-theme" data-id="dark" aria-pressed="' + isDark + '">' + icon('moon', 14) + '<span>Dark</span></button>' +
    '</div>';
}
function googleButton() {
  if (!state.googleEnabled || isNativeApp()) return '';
  const gIcon = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.5 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12Z"/><path fill="#34A853" d="M3.6 7.3l3.2 2.4C7.7 7.7 9.7 6.3 12 6.3c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.5 14.7 2.5 12 2.5 8.2 2.5 5 4.6 3.6 7.3Z"/><path fill="#FBBC05" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.1 4.8 5.4 8.8 5.4Z"/><path fill="#4285F4" d="M21.1 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.3-1 2.3-2.1 3l3 2.4c1.8-1.6 2.7-4 2.7-7.7Z"/></svg>';
  return '<button type="button" class="button google-btn" data-action="google-login">' + gIcon + '<span>' + t('continueGoogle') + '</span></button>';
}
function getPlanCatalog() {
  const freeTrees = state.limits.trees || 1;
  const freeMembers = state.limits.members || 50;
  const freePhotos = state.limits.photos || 10;
  const packTrees = state.limits.packTrees || 5;
  const packMembers = state.limits.packMembers || 100;
  const packPhotos = state.limits.packPhotos || 50;
  const packMemories = state.limits.packMemories || 50;
  return {
    free: {
      id: 'free',
      title: t('freeTitle'),
      price: '₹0',
      period: 'forever',
      summary: '1 tree · 50 members · 10 profile photos (ad-supported)',
      features: [
        freeTrees + (freeTrees === 1 ? ' family tree' : ' family trees') + ' · up to ' + freeMembers + ' members',
        'Profile photos for ' + freePhotos + ' members / tree',
        'Descendant Tree & Pedigree views',
        'Set-as-Me perspective & Cultural profiles',
        'Remembrance Tributes & Smart Suggestions',
        'Printable JPEG Tree Poster (with diagonal watermark)',
        'Ad-supported free tier (sign in free to sync & export)'
      ]
    },
    pack: {
      id: 'pack',
      title: 'Heritage Pack',
      price: '₹99',
      period: '₹99 once (lifetime)',
      summary: '5 trees · 100 members/tree · 50 album photos/tree · no watermark',
      features: [
        'Up to ' + packTrees + ' family trees · ' + packMembers + ' members / tree',
        packPhotos + ' profile photos + ' + packMemories + ' memory album photos / tree',
        'Fan Chart & Family Map views',
        'Relationship Finder',
        'Invite-to-update profile links for relatives',
        'Export PNG/JPEG Tree Poster (styles & up to 4800px, no watermark)',
        '100% Ad-free experience'
      ]
    },
    premium: {
      id: 'premium',
      title: t('premiumTitle'),
      price: '₹99',
      period: '₹99/month or ₹499/year',
      summary: 'Unlimited + Elder Voice + Merging + WhatsApp cards + ad-free + no watermark',
      features: [
        'Unlimited trees, members, profile photos & memory albums',
        'Co-Editor & Viewer collaboration invites',
        'Elder Voice Stories (60s audio recordings)',
        'Tree Merging / Branch Linking',
        'Milestones feed & WhatsApp Milestone Cards',
        'Read-only Share Links (with expiry & revoke)',
        'Watermark-free PNG & JPEG Posters (all styles & resolutions)',
        '100% Ad-free experience'
      ]
    }
  };
}
function androidAppDialog() {
  modal('Join Android Closed Beta', '<div class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('phone', 22) + '</span>' +
    '<div><h3>Android App in Google Play Closed Beta</h3><p>Testing on Android 10–16 · Join our closed beta testers on Google Play.</p></div></div>' +
    '<form data-form="beta-signup" data-id="">' +
      input('Google Play Gmail address', 'email', state.user?.email || '', { type: 'email', max: 254, required: true, auto: 'email', placeholder: 'yourname@gmail.com' }) +
      '<div class="form-pair">' +
        input('Your name (optional)', 'name', state.user?.name || '', { max: 100, auto: 'name' }) +
        input('Phone model (optional)', 'deviceNote', '', { max: 120, placeholder: 'e.g. Pixel 7, Galaxy A54' }) +
      '</div>' +
      '<p class="form-message" role="status"></p>' +
      '<div class="form-actions"><button type="submit" class="button primary">' + icon('arrow', 16) + '<span>Request Play Beta Invite</span></button>' +
      act('install', 'Use Web App Now', 'phone', 'outline') + '</div>' +
    '</form>' +
    '<div class="beta-steps"><strong>How Google Play Closed Testing works:</strong><ol>' +
      '<li>Submit the <strong>Gmail address</strong> signed into Google Play on your Android phone.</li>' +
      '<li>We add your email to our Play Console closed tester list and send you the opt-in link.</li>' +
      '<li>Tap <em>Become a tester</em>, install Aalayam from Play Store, and stay opted in for 14 days.</li>' +
    '</ol></div></div>');
}
function aboutDialog() {
  modal('About Aalayam', '<div class="settings-grid">' +
    '<section class="settings-card"><h3>Our Purpose</h3><p>Aalayam - The family tree helps families preserve their roots, connect generations, and share memories privately across English, Malayalam, and Hindi.</p></section>' +
    '<section class="settings-card"><h3>Platforms &amp; Sync</h3><p>Cloud-synced across Web and Android (currently in Google Play Closed Beta). Dedicated iOS app is coming soon — iPhone users can install the Web App to their Home Screen today.</p></section>' +
    '<section class="settings-card"><h3>Contact</h3><p>Questions or feedback? Email <strong>' + esc(supportAddress()) + '</strong> or use the in-app Support form.</p></section>' +
    '</div>');
}
let landingLoop = null;
let landingRaf = null;
function startLandingParticles() {
  if (landingRaf) { cancelAnimationFrame(landingRaf); landingRaf = null; }
  if (reducedMotion()) return;
  const canvas = document.querySelector('.landing-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  const leaves = Array.from({ length: 10 }, (_, i) => ({
    x: Math.random() * (w || 1200),
    y: Math.random() * (h || 800),
    size: 10 + Math.random() * 11,
    vy: 0.25 + Math.random() * 0.35,
    vx: -0.15 + Math.random() * 0.3,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.012,
    phase: i * 0.9,
    gold: i % 3 === 0
  }));
  const motes = Array.from({ length: 22 }, (_, i) => ({
    x: Math.random() * (w || 1200),
    y: Math.random() * (h || 800),
    r: 1.5 + Math.random() * 2.5,
    vy: -(0.15 + Math.random() * 0.25),
    phase: i * 0.7,
    gold: i % 2 === 0
  }));

  function drawPeepalLeaf(l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.globalAlpha = l.gold ? 0.22 : 0.24;
    ctx.fillStyle = l.gold ? '#d97706' : '#326148';
    ctx.beginPath();
    ctx.moveTo(0, -l.size);
    ctx.bezierCurveTo(l.size * 0.85, -l.size * 0.25, l.size * 0.75, l.size * 0.65, 0, l.size * 1.15);
    ctx.bezierCurveTo(-l.size * 0.75, l.size * 0.65, -l.size * 0.85, -l.size * 0.25, 0, -l.size);
    ctx.fill();
    ctx.strokeStyle = l.gold ? 'rgba(255,235,180,0.45)' : 'rgba(231,239,229,0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -l.size * 0.75);
    ctx.lineTo(0, l.size * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  ctx.clearRect(0, 0, w, h);
  for (const m of motes) {
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = m.gold ? 'rgba(245, 158, 11, 0.28)' : 'rgba(50, 97, 72, 0.22)';
    ctx.fill();
  }
  for (const l of leaves) drawPeepalLeaf(l);
}
function animatePulseAlong(path, dot, duration, tl, pos) {
  if (!path || !dot || !path.getTotalLength) return;
  const len = path.getTotalLength();
  const proxy = { t: 0 };
  tl.fromTo(proxy, { t: 0 }, {
    t: 1, duration, ease: 'power1.inOut',
    onStart: () => { dot.style.opacity = '1'; },
    onUpdate: () => {
      const pt = path.getPointAtLength(proxy.t * len);
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
    },
    onComplete: () => { dot.style.opacity = '0'; }
  }, pos);
}
function buildHeroTreeSvg() {
  const paths = [];
  const dots = [];
  const labels = [];
  const indianNames = [
    'Aarav', 'Meera', 'Karthik', 'Lakshmi', 'Arjun', 'Ananya', 'Rohan', 'Kavya',
    'Vikram', 'Nandini', 'Dev', 'Diya', 'Surya', 'Devika', 'Siddharth', 'Aditi',
    'Pranav', 'Sneha', 'Rahul', 'Pooja', 'Kiran', 'Gauri', 'Harish', 'Revathi',
    'Nikhil', 'Shreya', 'Madhav', 'Parvathy', 'Varun', 'Deepa', 'Akhil', 'Aiswarya'
  ];
  let branchCount = 0;

  const wave = (seed, amp) => Math.sin(seed * 2.37) * amp;

  function grow(x1, y1, angle, len, depth, maxDepth) {
    if (depth > maxDepth) return;
    const x2 = x1 + Math.cos(angle) * len;
    const y2 = y1 + Math.sin(angle) * len;
    const cx1 = x1 + Math.cos(angle - 0.24) * (len * 0.5) + wave(branchCount + 1, 16);
    const cy1 = y1 + Math.sin(angle - 0.24) * (len * 0.5);
    const cx2 = x1 + Math.cos(angle + 0.2) * (len * 0.78) - wave(branchCount + 3, 14);
    const cy2 = y1 + Math.sin(angle + 0.2) * (len * 0.78);

    const isGold = depth >= 4 && branchCount % 3 === 0;
    const stroke = isGold ? 'var(--gold)' : depth <= 1 ? 'var(--green)' : 'var(--tree-line)';
    const width = Math.max(1.0, 4.6 - depth * 0.65).toFixed(2);
    const opacity = Math.max(0.32, 0.88 - depth * 0.09).toFixed(2);

    paths.push('<path class="tree-branch" data-depth="' + depth + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' C' + cx1.toFixed(1) + ' ' + cy1.toFixed(1) + ', ' + cx2.toFixed(1) + ' ' + cy2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-opacity="' + opacity + '" stroke-linecap="round"/>');
    branchCount++;

    if (depth >= 3) {
      dots.push('<circle class="twig-bud" data-depth="' + depth + '" cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="' + (depth === maxDepth ? '2.8' : '3.6') +
        '" fill="' + (isGold ? 'var(--gold)' : 'var(--green-bright)') + '"/>');
      if (depth >= 4 && branchCount % 2 === 0) {
        const name = indianNames[branchCount % indianNames.length];
        const anchor = Math.cos(angle) < -0.15 ? 'end' : 'start';
        const dx = anchor === 'end' ? -7 : 7;
        labels.push('<text class="twig-name" data-depth="' + depth + '" text-anchor="' + anchor + '" x="' + (x2 + dx).toFixed(1) + '" y="' + (y2 + 3).toFixed(1) + '">' + name + '</text>');
      }
    }

    if (depth < maxDepth) {
      const spread = 0.46 - depth * 0.03;
      const nextLen = len * (0.76 + (depth === 1 ? 0.05 : 0));
      grow(x2, y2, angle - spread + wave(branchCount, 0.06), nextLen, depth + 1, maxDepth);
      grow(x2, y2, angle + spread + wave(branchCount + 5, 0.06), nextLen, depth + 1, maxDepth);
      if (depth === 1 || depth === 2) {
        grow(x2, y2, angle + wave(branchCount + 9, 0.14), nextLen * 0.84, depth + 2, maxDepth);
      }
    }
  }

  // Spread widely across the entire 1600x900 screen
  grow(800, 890, -Math.PI / 2, 195, 1, 5);
  grow(800, 890, -Math.PI / 2 - 0.52, 215, 1, 4);
  grow(800, 890, -Math.PI / 2 + 0.52, 215, 1, 4);
  grow(800, 890, -Math.PI / 2 - 0.96, 235, 1, 4);
  grow(800, 890, -Math.PI / 2 + 0.96, 235, 1, 4);

  return '<svg class="family-constellation-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none">' +
    paths.join('') + dots.join('') + labels.join('') +
    '</svg>';
}
function contactDialog() {
  modal('Contact Aalayam', '<div class="settings-grid">' +
    '<section class="settings-card"><h3>Support &amp; Inquiries</h3><p>Have questions about your family tree, account, or plans? Reach us at <strong>' + esc(supportAddress()) + '</strong> or send a message directly below.</p>' +
    '<div class="form-actions">' + act('support-form', 'Send a message', 'pencil', 'primary') + '</div></section>' +
    '<section class="settings-card"><h3>Website</h3><p><strong>https://aalayam.midhunmoorthiyedam.in</strong></p></section>' +
    '</div>');
}
function startLandingAnimations(animateHero = true) {
  startLandingParticles();
  const cover = document.querySelector('.landing-cover');
  if (!(window.gsap && !reducedMotion())) return;
  if (animateHero && !isNativeApp()) {
    window.gsap.fromTo('.landing-hero, .feature-card', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' });
  }
  if (cover && animateHero) {
    window.gsap.fromTo(cover, { opacity: 0.25 }, { opacity: 0.72, duration: 0.55, ease: 'power2.out', clearProps: 'opacity' });
  }
}
function landingPricingAndFaqMarkup() {
  const catalog = getPlanCatalog();
  const cards = [catalog.free, catalog.pack, catalog.premium].map(plan => {
    const cls = plan.id === 'pack' ? ' plan-pack' : plan.id === 'premium' ? ' plan-featured' : '';
    return '<article class="plan-card' + cls + '">' +
      '<div class="plan-head"><span class="plan-tier">' + (plan.id === 'premium' ? icon('crown', 16) + ' ' : '') + esc(plan.title) + '</span>' +
      '<span class="plan-badge' + (plan.id === 'premium' ? ' plan-badge-gold' : '') + '">' + (plan.id === 'pack' ? '₹99 once' : plan.id === 'premium' ? '₹99/month' : 'Free') + '</span></div>' +
      '<div class="plan-price"><strong>' + esc(plan.price) + '</strong><span>' + esc(plan.id === 'free' ? 'forever' : plan.id === 'pack' ? 'one-time purchase' : '/ month') + '</span></div>' +
      '<ul class="plan-list">' + plan.features.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' +
      '<div class="plan-cta">' + act('register', t('createAccount'), 'arrow', plan.id === 'premium' ? 'primary' : 'outline') + '</div>' +
      '</article>';
  }).join('');
  const faqs = [
    ['What is the difference between Guest Draft and a Free account?', 'Guest Draft lets you start immediately on your device with up to 5 members (no sign-in required). Sign in free anytime to unlock cloud sync across devices, up to 50 members, 10 profile photos, and JPEG poster export with a diagonal watermark (ad-supported free tier).'],
    ['Can I export or print my family tree?', 'Yes. Free accounts export a JPEG poster (2400px, Classic Cream) with a diagonal Aalayam watermark. Heritage Pack (₹99 once) and Premium (₹99/month) unlock lossless PNG or JPEG poster export, custom styles, up to 4800px resolution, and zero watermark.'],
    ['What happens if my Premium (₹99/month) subscription lapses?', 'Your family tree, members, photos, memory albums, and voice stories remain completely safe and viewable. Only Premium-only creation and sharing features (such as new Co-Editor invites or Read-only Share Links) pause until you renew.'],
    ['Who can see my family tree?', 'Your tree is 100% private by default. Nothing is indexed publicly. Only you — plus Co-Editors/Viewers you invite or people with a Read-only Share Link you explicitly create and can revoke anytime — can access it. Addresses, phones, wedding anniversaries, exact dates, occupations, and personal notes stay hidden on Read-only Share Links.'],
    ['When are the Android and iOS apps launching?', 'Android is currently in Google Play Closed Beta — tap Join Android Beta to submit your Gmail and receive an invite. The iOS native app is coming soon; iPhone users can install the Aalayam Web App to their Home Screen today.']
  ];
  return '<section class="landing-proof" aria-label="Highlights">' +
      '<div class="proof-pill">' + icon('lock', 16) + '<span>100% Private by default · Zero public profiles</span></div>' +
      '<div class="proof-pill">' + icon('tree', 16) + '<span>5 Interactive Views: Tree, Pedigree, Fan Chart, Map &amp; Timeline</span></div>' +
      '<div class="proof-pill">' + icon('spark', 16) + '<span>English, മലയാളം &amp; हिन्दी · Built for multi-generation families</span></div>' +
    '</section>' +
    '<section id="landing-pricing" class="landing-pricing" aria-label="Pricing">' +
      '<div class="landing-sec-head"><div class="section-label"><span></span>TRANSPARENT PRICING</div><h2>Start free, upgrade only if you need more</h2>' +
      '<p>Guest draft includes up to 5 local members. Sign in free for 50 members &amp; cloud sync (ad-supported), or choose Heritage ₹99 once / Premium ₹99/month or ₹499/year.</p></div>' +
      '<div class="plan-grid">' + cards + '</div>' +
    '</section>' +
    '<section class="landing-faq" aria-label="Frequently Asked Questions">' +
      '<div class="landing-sec-head"><div class="section-label"><span></span>FAQ</div><h2>Common questions answered</h2></div>' +
      '<div class="faq-list">' + faqs.map(([q, a]) => '<details class="faq-item"><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join('') + '</div>' +
    '</section>';
}
function landingView() {
  if (landingLoop) { landingLoop.kill(); landingLoop = null; }
  if (landingRaf) { cancelAnimationFrame(landingRaf); landingRaf = null; }
  const code = getLang();
  const isDark = document.documentElement.dataset.theme === 'dark';
  const existing = app.querySelector('.landing');
  if (existing && app.dataset.ssrLang === code) {
    const cover = existing.querySelector('.landing-cover');
    if (cover && !cover.querySelector('svg')) cover.innerHTML = buildHeroTreeSvg();
    const themeBtn = existing.querySelector('[data-action="theme"]');
    if (themeBtn) themeBtn.innerHTML = icon(isDark ? 'sun' : 'moon', 18);
    startLandingAnimations(false);
    syncAds();
    return;
  }
  delete app.dataset.ssrLang;
  const catalog = getPlanCatalog();
  app.innerHTML = '<div class="landing">' +
    '<div class="landing-bg" data-nosnippet aria-hidden="true"><span class="orb orb-1"></span><span class="orb orb-2"></span><span class="orb orb-3"></span>' +
    '<canvas class="landing-particles"></canvas>' +
    '<div class="landing-cover">' + buildHeroTreeSvg() + '</div></div>' +
    '<header class="landing-head">' +
    '<a class="brand" href="/" aria-label="Aalayam home"><span class="brand-mark">' + icon('brand', 24) + '</span><span>Aalayam<span class="brand-dot">.</span></span></a>' +
    '<nav class="landing-nav" aria-label="Primary">' +
    act('about', 'About', '', 'text-button') +
    act('contact', 'Contact', '', 'text-button') +
    '<a class="button text-button" href="#landing-pricing" data-action="plans"><span>Pricing</span></a>' +
    '<a class="button text-button" href="/updates.html"><span>' + t('whatsNew') + '</span></a>' +
    '</nav>' +
    '<div class="top-actions">' + langToggleMarkup(code) +
    tool('theme', 'Switch theme', isDark ? 'sun' : 'moon') +
    act('plans', 'Pricing', '', 'outline mobile-pricing-btn') +
    act('login', t('signIn'), '', 'outline') + '</div></header>' +
    '<main id="main" class="landing-main">' +
    '<section class="landing-hero">' +
    '<div class="section-label"><span></span>' + t('heroTag') + '</div>' +
    '<h1>' + t('heroTitle') + '</h1>' +
    '<p class="landing-desc">' + t('heroDesc') + '</p>' +
    '<div class="landing-actions">' +
    act('register', hasSavedDraft() ? t('continueTree') : t('createAccount'), 'arrow', 'primary') +
    (isNativeApp() ? '' : act('android-app', 'Join Android Beta', 'phone', 'outline')) +
    act('preview-demo', t('exploreSample'), 'tree', 'text-button') +
    '</div>' +
    '<p class="landing-gate-note">Try Guest Draft (up to 5 members on this device) or sign in free for 50 members, cloud sync, photos &amp; JPEG poster export.</p>' +
    '</section>' +
    '<section class="feature-grid" aria-label="Features">' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="relationships"><span class="stat-icon green">' + icon('users', 22) + '</span><h3>' + t('featRelTitle') + '</h3><p>' + t('featRelDesc') + '</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="finder"><span class="stat-icon sand">' + icon('search', 22) + '</span><h3>Relationship Finder</h3><p>Pick any two members to trace how they are connected across generations.</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="poster"><span class="stat-icon rose">' + icon('print', 22) + '</span><h3>PNG/JPEG Tree Poster</h3><p>Download or print a crisp high-resolution PNG/JPEG keepsake poster of your family tree.</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="milestones"><span class="stat-icon green">' + icon('calendar', 22) + '</span><h3>Birthdays &amp; Milestones</h3><p>Track birthdays, anniversaries &amp; remembrances and share WhatsApp cards.</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="share"><span class="stat-icon sand">' + icon('share', 22) + '</span><h3>Family Sharing &amp; Invites</h3><p>Invite Co-Editors or share private view-only &amp; Invite-to-update links.</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '<button type="button" class="feature-card" data-action="feature-info" data-id="plans"><span class="stat-icon rose">' + icon('crown', 22) + '</span><h3>Transparent Plans</h3><p>' + esc(catalog.free.summary) + ' · Heritage ₹99 once · Premium ₹99/month or ₹499/year.</p><span class="feature-more">Learn more ' + icon('arrow', 14) + '</span></button>' +
    '</section>' +
    landingPricingAndFaqMarkup() +
    '</main>' +
    '<footer class="landing-footer">' +
    '<span>© 2026 Aalayam - The family tree</span>' +
    '<div class="landing-footer-links">' +
    act('about', 'About', '', 'text-button') +
    '<a class="text-button" href="/contact.html">Contact Us</a>' +
    '<a class="text-button" href="/terms.html">Terms</a>' +
    '<a class="text-button" href="/privacy.html">Privacy Policy</a>' +
    '<a class="text-button" href="/refund.html">Refunds</a>' +
    '<a class="text-button" href="/updates.html">' + t('whatsNew') + '</a>' +
    '<a class="text-button" href="' + esc(INSTAGRAM_URL) + '" target="_blank" rel="noopener">Instagram</a>' +
    act('plans', 'Pricing', '', 'text-button') +
    '</div></footer></div>';
  startLandingAnimations(true);
  syncAds();
}
function layout() {
  document.documentElement.classList.remove('app-boot-loading');
  if (landingLoop) { landingLoop.kill(); landingLoop = null; }
  if (landingRaf) { cancelAnimationFrame(landingRaf); landingRaf = null; }
  const code = getLang();
  document.documentElement.lang = code;
  if (!state.user && !state.previewDemo && !state.sharedMode && !state.draftMode) return landingView();
  delete app.dataset.ssrLang;
  const langShort = code === 'ml' ? 'മല' : code === 'hi' ? 'हि' : 'EN';
  const title = state.tree?.name || 'My family';
  const memberCount = state.tree?.members.length || 0;
  const galleryCount = state.tree?.members.reduce((count, member) => count + member.photos.length, 0) || 0;
  const depths = levels();
  const generations = depths.size ? Math.max(...depths.values()) + 1 : 0;
  const treeTitle = state.view === 'tree' ? title : state.view === 'members' ? t('membersTitle') : t('photosTitle');
  const subtitle = state.view === 'tree' ? t('treeSub') : state.view === 'members' ? t('membersSub') : t('photosSub');
  const offlineBar = navigator.onLine ? '' : '<div class="offline-banner" role="status">You’re offline. Connect to save changes.</div>';
  const draftBanner = isDraft()
    ? '<div class="draft-banner" role="status"><div class="draft-banner-copy"><strong>' + esc(t('draftWs')) + ' · ' + memberCount + ' / ' + DRAFT_MEMBER_LIMIT + ' ' + esc(t('members').toLowerCase()) + '</strong>' +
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
  /*
  if (state.ads?.adsenseClient && !isNativeApp() && !isAdFree()) {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  }
  */
}
function statCard(symbol, number, label, color) {
  return '<div class="stat"><span class="stat-icon ' + color + '">' + icon(symbol, 22) + '</span><div><strong>' + number + '</strong><span>' + label + '</span></div></div>';
}
function memberMap() { return new Map((state.tree?.members || []).map(member => [member.id, member])); }
function levels() {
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
function forest() {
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
function branch(member, data, depth) {
  const children = data.branches.get(member.id);
  const open = state.open.has(member.id);
  const animation = state.animated.has(member.id) ? ' entering' : '';
  let people = node(member, depth);
  const partner = data.pairs?.get(member.id);
  if (partner) people += '<span class="partner-line" aria-hidden="true"></span>' + node(partner, depth);
  const toggleText = open ? t('collapseBranch') : children.length + ' ' + (children.length === 1 ? t('childOne') : t('childMany'));
  return '<li class="branch' + animation + '"><div class="branch-top"><div class="people-row">' + people + '</div>' +
    (children.length ? '<div class="branch-stem"></div><button type="button" class="branch-toggle" data-action="toggle" data-id="' + esc(member.id) +
    '" aria-label="' + esc(toggleText + ' · ' + member.name) + '" aria-expanded="' + open + '" aria-controls="children-' + esc(member.id) + '">' + icon(open ? 'up' : 'down', 15) +
    toggleText + '</button>' : '') + '</div>' +
    (children.length ? '<ul class="children" id="children-' + esc(member.id) + '"' + (open ? '' : ' hidden') + '>' +
    (open ? children.map(child => branch(child, data, depth + 1)).join('') : '') + '</ul>' : '') + '</li>';
}
function node(member, depth) {
  const date = member.birth?.slice(0, 4);
  const meId = activeMeId();
  const meRel = meId ? (meId === member.id ? t('youBadge') : computeRelation(meId, member.id)?.label || '') : '';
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
function drawConnectors() {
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
  const measurePt = (rect, baseRect) => ({
    x: (rect.left - baseRect.left) / z + rect.width / (2 * z),
    left: (rect.left - baseRect.left) / z,
    right: (rect.right - baseRect.left) / z,
    top: (rect.top - baseRect.top) / z,
    bottom: (rect.bottom - baseRect.top) / z,
    cy: (rect.top - baseRect.top) / z + rect.height / (2 * z)
  });
  let dRect = diagram.getBoundingClientRect();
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
  // Center children & toggle directly below the marriage midpoint for adjacent cross-branch couples
  const centeredToggles = new Map();
  let extraLeft = 0;
  let extraRight = 0;
  const diagWidth = dRect.width / z;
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
    dRect = diagram.getBoundingClientRect();
    pt = rect => measurePt(rect, dRect);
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
  svg.setAttribute('viewBox', '0 0 ' + Math.max(1, diagram.offsetWidth) + ' ' + Math.max(1, diagram.offsetHeight));
  svg.innerHTML = markup;
}
window.addEventListener('resize', () => requestAnimationFrame(drawConnectors));
window.addEventListener('beforeprint', drawConnectors);
function treeModeTabsMarkup() {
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
function pickFocusMember(members) {
  const map = memberMap();
  if (state.focusMemberId && map.has(state.focusMemberId)) return map.get(state.focusMemberId);
  const meId = activeMeId();
  if (meId && map.has(meId)) return map.get(meId);
  return [...members].reverse().find(m => m.parentId || m.otherParentId) || members[0] || null;
}
function focusSelectorMarkup(members, focus) {
  const items = members.map(m => ({ value: m.id, label: m.name }));
  return '<div class="focus-picker"><span>Focus person:</span>' +
    uiSelect('', items, focus?.id || '', { id: 'tree-focus-select', searchable: members.length > 6, ariaLabel: 'Focus member' }) +
    '</div>';
}
function renderPedigreeMarkup(members, focus) {
  const map = memberMap();
  const buildAnc = (id, gen) => {
    const m = map.get(id);
    if (!m || gen > 3) return '';
    const p1 = m.parentId ? map.get(m.parentId) : null;
    const p2 = m.otherParentId ? map.get(m.otherParentId) : null;
    const hasParents = (p1 || p2) && gen < 3;
    return '<div class="ped-node">' +
      '<div class="ped-card-wrap">' + node(m, gen) + '</div>' +
      (hasParents ? '<div class="ped-parents">' +
        (p1 ? buildAnc(p1.id, gen + 1) : '<div class="ped-empty">Unknown parent</div>') +
        (p2 ? buildAnc(p2.id, gen + 1) : '<div class="ped-empty">Unknown parent</div>') +
      '</div>' : '') +
    '</div>';
  };
  return focusSelectorMarkup(members, focus) +
    '<div class="pedigree-scroll"><div class="pedigree-board">' + buildAnc(focus.id, 0) + '</div></div>';
}
function renderFanChartMarkup(members, focus) {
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
function renderFamilyMapMarkup(members) {
  const groups = new Map();
  for (const m of members) {
    const loc = (m.address || m.houseName || '').trim() || 'Location not added yet';
    if (!groups.has(loc)) groups.set(loc, []);
    groups.get(loc).push(m);
  }
  const sorted = [...groups.entries()].sort((a, b) => {
    if (a[0] === 'Location not added yet') return 1;
    if (b[0] === 'Location not added yet') return -1;
    return b[1].length - a[1].length;
  });
  return '<div class="family-map-grid">' + sorted.map(([loc, list]) => {
    const isMissing = loc === 'Location not added yet';
    return '<section class="map-cluster' + (isMissing ? ' is-missing' : '') + '">' +
      '<header class="map-cluster-head"><span class="stat-icon ' + (isMissing ? 'sand' : 'green') + '">' + icon('pin', 18) + '</span>' +
      '<div><h3>' + esc(loc) + '</h3><small>' + list.length + (list.length === 1 ? ' member' : ' members') + '</small></div></header>' +
      '<div class="map-cluster-list">' + list.map(m => personRow(m, m.houseName && m.address && m.houseName !== m.address ? m.houseName : '')).join('') + '</div>' +
    '</section>';
  }).join('') + '</div>';
}
function buildTimelineEvents(members) {
  const byId = memberMap();
  const editable = canEditTree();
  const meId = activeMeId();
  const events = [];
  const seenWeddings = new Set();
  const datedMemberIds = new Set();
  const isoRe = /^\d{4}-\d{2}-\d{2}$/;
  const flexDateRe = /^(?:\d{4}-\d{2}-\d{2}|\d{4})$/;
  const normalizeSortDate = d => /^\d{4}$/.test(d) ? d + '-01-01' : d;
  for (const m of members) {
    const meRel = meId ? (meId === m.id ? t('youBadge') : computeRelation(meId, m.id)?.label || '') : '';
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
function renderTimelineMarkup(members) {
  const { events, counts, minYear, maxYear, undated } = buildTimelineEvents(members);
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
function prepareOrderedForest() {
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
        // Collect connected component and prefer starting at a degree-1 endpoint so chains align without jumps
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
    // Reorder siblings inside every parent branch so cross-lineage spouses sit on the edge facing each other (avoids dotted bridge arcs)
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
function drawTree(cursor) {
  const data = prepareOrderedForest();
  const { visibleRoots } = data;
  const content = document.querySelector('#content');
  if (!state.tree?.members.length) {
    content.innerHTML = empty('tree', state.tree ? 'Plant your family tree' : 'Create your first family tree',
      'Start with one person and connect the next generation as you go.',
      act(state.tree ? 'add' : 'new-tree', state.tree ? 'Add first member' : 'Create family tree', 'plus', 'primary'));
    return;
  }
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
  if (state.treeMode === 'pedigree') {
    stageMarkup = '<div class="canvas">' + renderPedigreeMarkup(state.tree.members, focus) + '</div>';
  } else if (state.treeMode === 'fan') {
    stageMarkup = '<div class="canvas">' + renderFanChartMarkup(state.tree.members, focus) + '</div>';
  } else if (state.treeMode === 'map') {
    stageMarkup = '<div class="canvas">' + renderFamilyMapMarkup(state.tree.members) + '</div>';
  } else if (state.treeMode === 'timeline') {
    stageMarkup = '<div class="canvas">' + renderTimelineMarkup(state.tree.members) + '</div>';
  } else {
    stageMarkup = '<div class="canvas">' + printWatermark + '<div class="tree-viewport" tabindex="0" aria-label="Scrollable tree diagram"><div class="diagram" style="zoom:' + state.zoom + '">' +
      '<svg class="tree-connectors" aria-hidden="true"></svg>' +
      '<div class="generation-label"><span></span> ' + t('rootGen') + ' <span></span></div><ul class="roots">' +
      visibleRoots.map(member => branch(member, data, 0)).join('') + '</ul></div></div>' +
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
  const focusSel = content.querySelector('#tree-focus-select');
  if (focusSel) {
    focusSel.addEventListener('change', () => {
      state.focusMemberId = focusSel.value || null;
      drawTree();
    });
  }
  if (state.treeMode !== 'tree') return;
  const viewport = content.querySelector('.tree-viewport');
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
  if (revealTarget) {
    const targetCard = content.querySelector('[data-action="member"][data-id="' + CSS.escape(revealTarget) + '"]');
    targetCard?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    if (targetCard && window.gsap && !reducedMotion()) {
      window.gsap.fromTo(targetCard,
        { boxShadow: '0 0 0 0 rgba(78, 122, 86, 0.55)' },
        { boxShadow: '0 0 0 12px rgba(78, 122, 86, 0)', duration: 0.85, repeat: 1, ease: 'power2.out', clearProps: 'boxShadow' });
    }
    revealTarget = null;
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
function empty(symbol, title, description, actions = '') {
  return '<section class="empty"><span class="empty-icon">' + icon(symbol, 30) + '</span><h2>' + title + '</h2><p>' + description + '</p>' + actions + '</section>';
}
function personRow(member, role = '') {
  const subtitle = member.birth ? t('born') + ' ' + member.birth.slice(0, 4) : t('familyMember');
  const voiceTag = member.voices?.length ? ' · 🎙 ' + member.voices.length : '';
  return '<button type="button" class="person-row" data-action="member" data-id="' + esc(member.id) + '">' + avatar(member, 'small') +
    '<span><strong>' + esc(member.name) + '</strong><small>' + esc((role ? role + ' · ' + subtitle : subtitle) + voiceTag) +
    '</small></span>' + icon('chevron', 17) + '</button>';
}
function renderContent() {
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
function photoTile(member, photo) {
  return '<button type="button" class="photo-tile" data-action="photo" data-id="' + esc(member.id + ':' + photo.id) + '">' +
    photoImage(photo, '') + '<span>' + esc(member.name) + '</span></button>';
}
let activeOriginCard = null;
function modal(title, content, options = {}) {
  if (activeOriginCard && !options.keepOrigin) {
    activeOriginCard.style.opacity = '';
    activeOriginCard = null;
  }
  if (!dialog.open) dialogReturn = document.activeElement;
  const activeToast = document.querySelector('#toast');
  const hadVisibleToast = Boolean(activeToast?.classList.contains('visible'));
  if (activeToast && activeToast.parentElement === dialog) document.body.appendChild(activeToast);
  dialog.className = options.className || '';
  dialog.innerHTML = '<header class="modal-head"><h2 id="dialog-title">' + esc(title) + '</h2>' + tool('close', 'Close dialog', 'close') +
    '</header><div class="modal-body">' + content + '</div>';
  if (!dialog.open) {
    dialog.showModal();
    syncAds();
    if (!options.skipAnim && window.gsap && !reducedMotion()) {
      window.gsap.fromTo(dialog,
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }
  if (hadVisibleToast) showToastTopLayer(activeToast);
  dialog.querySelector(options.focus || '.modal-head button')?.focus({ preventScroll: true });
}
function closeDialog() {
  if (!dialog.open) return;
  const origin = activeOriginCard;
  if (origin?.isConnected && dialog.classList.contains('feature-modal') && window.gsap && !reducedMotion()) {
    activeOriginCard = null;
    const fromRect = dialog.getBoundingClientRect();
    const toRect = origin.getBoundingClientRect();
    const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
    const sx = Math.max(0.2, toRect.width / Math.max(1, fromRect.width));
    const sy = Math.max(0.15, toRect.height / Math.max(1, fromRect.height));
    window.gsap.to(dialog.querySelectorAll('.modal-head, .modal-body'), { opacity: 0, duration: 0.14, ease: 'power1.in' });
    window.gsap.to(dialog, {
      x: dx, y: dy, scaleX: sx, scaleY: sy, borderRadius: 16, opacity: 0.15,
      duration: 0.32, ease: 'power3.inOut',
      onComplete: () => {
        origin.style.opacity = '';
        window.gsap.set(dialog, { clearProps: 'all' });
        dialog.close();
      }
    });
    return;
  }
  if (origin) { origin.style.opacity = ''; activeOriginCard = null; }
  dialog.close();
}
dialog.addEventListener('cancel', event => {
  if (document.querySelector('.ui-select.open, .ui-date.open')) {
    event.preventDefault();
    const openTrigger = document.querySelector('.ui-select.open .ui-select-trigger, .ui-date.open .ui-date-trigger');
    closeSelects();
    openTrigger?.focus({ preventScroll: true });
    return;
  }
  if (activeOriginCard && dialog.classList.contains('feature-modal')) {
    event.preventDefault();
    closeDialog();
  }
});
dialog.addEventListener('click', event => {
  if (event.target === dialog && dialog.open) {
    if (document.querySelector('.ui-select.open, .ui-date.open')) {
      closeSelects();
      return;
    }
    closeDialog();
  }
});
dialog.addEventListener('close', () => {
    if (activeOriginCard) { activeOriginCard.style.opacity = ''; activeOriginCard = null; }
  const toastBox = document.querySelector('#toast');
  if (toastBox && toastBox.parentElement === dialog) document.body.appendChild(toastBox);
  if (activeRecorder && activeRecorder.state === 'recording') { try { activeRecorder.stop(); } catch {} }
  clearInterval(recordTimer);
  recordTimer = null;
  if (dialogReturn?.isConnected) dialogReturn.focus({ preventScroll: true });
  syncAds();
});
let uiDateSeq = 0;
function uiDate(label, name, value = '') {
  const display = value ? formatDate(value) : t('selectDate');
  const lblId = 'ui-date-lbl-' + (++uiDateSeq);
  return '<div class="ui-field"><span class="ui-field-label" id="' + lblId + '">' + label + '</span><div class="ui-date">' +
    '<input type="hidden" name="' + esc(name) + '" value="' + esc(value) + '">' +
    '<button type="button" class="ui-date-trigger' + (value ? '' : ' empty-val') + '" aria-expanded="false" aria-labelledby="' + lblId + '">' +
    '<span>' + esc(display) + '</span>' + icon('calendar', 16) + '</button>' +
    '<div class="ui-date-menu" role="dialog" aria-labelledby="' + lblId + '" hidden></div></div></div>';
}
function input(label, name, value = '', options = {}) {
  if (options.type === 'date') return uiDate(label, name, value);
  const fieldHtml = '<input name="' + name + '" type="' + (options.type || 'text') + '" value="' + esc(value) + '"' +
    (options.className ? ' class="' + esc(options.className) + '"' : '') +
    (options.max ? ' maxlength="' + options.max + '"' : '') + (options.min ? ' minlength="' + options.min + '"' : '') +
    (options.inputMode ? ' inputmode="' + options.inputMode + '"' : '') +
    (options.pattern ? ' pattern="' + options.pattern + '"' : '') +
    (options.placeholder ? ' placeholder="' + esc(options.placeholder) + '"' : '') +
    (options.auto ? ' autocomplete="' + options.auto + '"' : '') + (options.required ? ' required' : '') + '>';
  if (options.type === 'password') {
    return '<label>' + label + '<div class="pw-wrap">' + fieldHtml +
      '<button type="button" class="pw-toggle" data-action="toggle-pw">Show</button></div></label>';
  }
  return '<label>' + label + fieldHtml + '</label>';
}
function form(action, id, fields, label, extras = '') {
  return '<form data-form="' + action + '" data-id="' + esc(id) + '">' + fields +
    '<p class="form-message" role="status"></p><div class="form-actions"><button class="button primary" type="submit">' + label + '</button>' + extras + '</div></form>';
}
function startOtpCooldown() {
  clearInterval(otpCountdownTimer);
  const update = () => {
    const btn = dialog.querySelector('[data-action="resend-otp"]');
    if (!dialog.open || !btn) { clearInterval(otpCountdownTimer); otpCountdownTimer = null; return; }
    const remaining = Math.max(0, Math.ceil(((state.otpPending?.cooldownUntil || 0) - Date.now()) / 1000));
    btn.disabled = remaining > 0;
    btn.textContent = remaining > 0 ? t('resendCode') + ' (' + remaining + 's)' : t('resendCode');
    if (remaining <= 0) { clearInterval(otpCountdownTimer); otpCountdownTimer = null; }
  };
  update();
  if ((state.otpPending?.cooldownUntil || 0) > Date.now()) {
    otpCountdownTimer = setInterval(update, 500);
  }
}
function authStepsMarkup(step) {
  const steps = [t('stepName'), t('stepEmail'), t('stepVerify')];
  return '<div class="auth-steps" aria-label="Sign up steps">' +
    steps.map((label, idx) => {
      const n = idx + 1;
      const cls = n < step ? 'done' : n === step ? 'active' : '';
      return '<span class="auth-step ' + cls + '">' + esc(label) + '</span>';
    }).join('') + '</div>';
}
function authDialog(mode, token = '', opts = {}) {
  clearInterval(otpCountdownTimer);
  otpCountdownTimer = null;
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
async function loadAccount(preferredId = '', opts = {}) {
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
  if (isAndroidPlayBilling() && state.user && state.playBilling?.enabled && !playRestoreRan) {
    playRestoreRan = true;
    restorePlayPurchases(true).catch(() => {});
  }
}
async function loadTree(id, reset = false) {
  const current = ++treeRequest;
  const tree = await api('/api/trees/' + id);
  if (current !== treeRequest) return;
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
  if (isAndroidPlayBilling() && state.user && state.playBilling?.enabled && !playRestoreRan) {
    playRestoreRan = true;
    restorePlayPurchases(true).catch(() => {});
  }
}
function treeList() {
  const cap = treeLimit();
  const countNote = state.user
    ? '<p class="modal-intro">' + (cap === Infinity ? state.trees.length + ' family trees · Unlimited' : state.trees.length + ' / ' + cap + (cap === 1 ? ' family tree' : ' family trees')) + '</p>'
    : (isDraft() ? '<p class="modal-intro">You are editing a local draft. Sign in to save or manage multiple trees.</p>' : '');
  const listTrees = state.user ? state.trees : isDraft() ? [state.tree] : [{ id: 'demo', name: demo.name }];
  const treeRoleBadge = t => t.role && t.role !== 'owner' ? ' · ' + (t.role === 'editor' ? 'Editor' : 'Viewer') : '';
  modal('Your family trees', countNote + '<div class="modal-list">' +
    listTrees.map(tree =>
      '<button type="button" class="person-row" data-action="select-tree" data-id="' + esc(tree.id) + '">' + icon('tree') +
      '<span><strong>' + esc(tree.name) + '</strong>' + (treeRoleBadge(tree) ? '<small>' + esc(treeRoleBadge(tree).slice(3)) + '</small>' : '') + '</span>' +
      icon(tree.id === state.tree?.id ? 'check' : 'chevron', 17) + '</button>').join('') +
    '</div><div class="form-actions">' + act('new-tree', 'Create family tree', 'plus', 'primary') +
    (state.user && state.trees.length > 1 && canEditTree() ? act('merge-tree', 'Merge another tree', 'merge', 'outline') : '') + '</div>');
}
function treeForm(edit) {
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
function relationLabel(member, kind) {
  const g = member?.gender || '';
  if (kind === 'spouse') return g === 'male' ? t('husband') : g === 'female' ? t('wife') : t('spouse');
  if (kind === 'parent') return g === 'male' ? t('father') : g === 'female' ? t('mother') : t('parent');
  if (kind === 'child') return g === 'male' ? t('son') : g === 'female' ? t('daughter') : t('child');
  if (kind === 'sibling') return g === 'male' ? t('brother') : g === 'female' ? t('sister') : t('sibling');
  return '';
}
function uiSelect(name, items, selected = '', options = {}) {
  const current = items.find(item => item.value === selected && !item.disabled) || items.find(item => !item.disabled) || items[0] || { value: '', label: '' };
  const searchable = options.searchable ?? items.length > 6;
  return '<div class="ui-select">' +
    '<input type="hidden"' + (name ? ' name="' + esc(name) + '"' : '') + (options.id ? ' id="' + esc(options.id) + '"' : '') + ' value="' + esc(current.value) + '">' +
    '<button type="button" class="ui-select-trigger" aria-expanded="false"' + (options.ariaLabel ? ' aria-label="' + esc(options.ariaLabel) + '"' : '') + '>' +
    '<span>' + esc(current.label) + '</span>' + icon('down', 15) + '</button>' +
    '<div class="ui-select-menu" role="listbox" hidden>' +
    (searchable ? '<input type="search" class="ui-select-search" placeholder="Search…" autocomplete="off">' : '') +
    items.map(item => '<button type="button" class="ui-select-option' + (item.value === current.value ? ' selected' : '') + (item.disabled ? ' is-locked' : '') +
      '" role="option" data-value="' + esc(item.value) + '"' +
      (item.disabled ? ' aria-disabled="true" data-locked-msg="' + esc(item.lockMsg || ('Available in ' + (item.badge || 'Heritage Pack & Premium') + '.')) + '"' : '') +
      ' aria-selected="' + (item.value === current.value) + '">' +
      '<span>' + esc(item.label) + '</span>' +
      (item.disabled
        ? '<small class="ui-opt-lock">' + icon('lock', 12) + '<span>' + esc(item.badge || 'Heritage & Premium') + '</span></small>'
        : (item.value === current.value ? icon('check', 15) : '')) +
      '</button>').join('') +
    '</div></div>';
}
function genderPills(selected = '') {
  const opts = [
    { value: 'male', label: t('male') },
    { value: 'female', label: t('female') },
    { value: 'other', label: t('other') }
  ];
  return '<fieldset class="gender-pills"><legend>' + t('gender') + '</legend><div class="gender-pill-row">' +
    opts.map(opt => '<label class="gender-pill"><input type="radio" name="gender" value="' + opt.value + '"' +
      (selected === opt.value ? ' checked' : '') + '><span>' + esc(opt.label) + '</span></label>').join('') +
    '</div></fieldset>';
}
let activeRelPreset = null;
function childPickerMarkup(id, membersList, selectedIds = [], excludedIds = new Set()) {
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
function memberForm(id, preset = {}) {
  if (!canEditTree()) return enterDraftMode();
  if (!id && isDraft() && (state.tree?.members?.length || 0) >= DRAFT_MEMBER_LIMIT) {
    return showDraftLimitGate();
  }
  const membersList = state.tree?.members || [];
  const membersById = memberMap();
  const current = membersById.get(id);
  const memberItems = emptyLabel => [{ value: '', label: emptyLabel },
    ...membersList.filter(member => member.id !== id).map(member => ({ value: member.id, label: member.name }))];
  const genderValue = current ? (current.gender || '') : (preset.gender || '');
  const genderItems = [{ value: '', label: t('unspecified') }, { value: 'male', label: t('male') }, { value: 'female', label: t('female') }, { value: 'other', label: t('other') }];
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
    activeRelPreset = { ...preset };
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
      modeTabsMarkup = '<div class="rel-mode-tabs" role="tablist">' +
        tabs.map(tb => '<button type="button" role="tab" aria-selected="' + (mode === tb.id) + '" class="rel-mode-tab' +
          (mode === tb.id ? ' active' : '') + '" data-action="rel-mode" data-mode="' + tb.id + '">' + tb.label + '</button>').join('') +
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
    activeRelPreset = null;
  }
  const cap = isDraft() ? DRAFT_MEMBER_LIMIT : memberCap();
  const used = isDraft() ? membersList.length : (state.user.memberCount ?? membersList.length);
  const planLabel = isDraft() ? t('draftWs') : state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan';
  const usageNote = !current && cap !== Infinity
    ? '<div class="member-usage-pill' + (used >= cap ? ' at-limit' : '') + '"><span><strong>' + used + ' / ' + cap + '</strong> members used · ' + planLabel + '</span>' +
      (isDraft() ? act('save-account', t('saveAndSync'), 'arrow', 'outline') : (used >= cap ? act('plans', 'Upgrade', 'crown', 'outline') : '')) + '</div>'
    : '';
  const photoCap = state.user ? (state.user.plan === 'premium' ? Infinity : state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos) : 0;
  const membersWithPhoto = membersList.filter(m => m.photos?.length && m.id !== id).length;
  const existingPhoto = current?.photos?.[0];
  const photoHint = isDraft()
    ? 'Sign in to upload & save family profile photos'
    : photoCap === Infinity
      ? 'Optional · JPEG, PNG, or WebP · Max 2 MB'
      : membersWithPhoto + ' / ' + photoCap + ' photo slots · Max 2 MB';
  const photoPickerMarkup = '<div class="form-photo-picker">' +
    '<div class="avatar large form-photo-preview" data-default="' + esc(current ? initials(current.name) : '') + '">' +
    (existingPhoto ? photoImage(existingPhoto, current.name) : icon('photos', 24)) + '</div>' +
    '<div class="form-photo-meta"><strong>' + (existingPhoto ? 'Profile photo' : 'Add profile photo') + '</strong>' +
    '<small class="form-photo-status">' + esc(isDraft() ? 'Optional · JPEG, PNG, or WebP · Max 2 MB' : photoHint) + '</small>' +
    '<div class="form-photo-actions">' +
    '<label class="button outline photo-pick-btn">' + icon('photos', 16) + '<span>' + (existingPhoto ? 'Change photo' : 'Choose photo') + '</span>' +
    (isDraft() ? '' : '<input class="sr-only" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/*">') + '</label>' +
    '<button type="button" class="button subtle photo-clear-btn" data-action="clear-picked-photo" hidden>Remove selection</button>' +
    '</div></div></div>';
  const photoPicker = isDraft()
    ? signInGate(photoPickerMarkup, 'Profile photos', 'Sign in to add & save family photos.', { compact: true, action: 'draft-photo-gate', btnLabel: t('signIn') })
    : photoPickerMarkup;
  const initParentId = current ? (current.parentId || '') : (preset.parentId || '');
  const initOtherParentId = current ? (current.otherParentId || '') : (preset.otherParentId || '');
  const initSpouseId = current ? (current.spouseId || '') : (preset.spouseId || '');
  const preselectedChildren = current
    ? membersList.filter(m => m.parentId === id || m.otherParentId === id).map(m => m.id)
    : [...new Set([...(preset.linkChildId ? [preset.linkChildId] : []), ...(preset.childIds || [])])];
  const excludedChildren = new Set([initParentId, initOtherParentId, initSpouseId].filter(Boolean));
  const childrenPicker = childPickerMarkup(id, membersList, preselectedChildren, excludedChildren);
  const relPair1 = '<div class="form-pair"><label>' + t('gender') + uiSelect('gender', genderItems, genderValue) + '</label>' +
    '<label>' + t('spouseSec') + uiSelect('spouseId', memberItems(t('noSpouse')), initSpouseId) + '</label></div>';
  const relPair2 = '<div class="form-pair"><label>' + t('parentInTree') + uiSelect('parentId', memberItems(t('noParent')), initParentId) + '</label>' +
    '<label>' + t('secondParent') + uiSelect('otherParentId', memberItems(t('noSecondParent')), initOtherParentId) + '</label></div>';
  const extraFields = '<div class="form-pair">' + input(t('birthDate'), 'birth', current?.birth, { type: 'date' }) +
    input(t('deathDate'), 'death', current?.death, { type: 'date' }) + '</div>' +
    (isDraft() && !current ? '<label>' + t('spouseSec') + uiSelect('spouseId', memberItems(t('noSpouse')), initSpouseId) + '</label>' + relPair2 : relPair1 + relPair2) +
    childrenPicker +
    '<div class="form-pair">' + input(t('anniversaryLabel'), 'anniversary', current?.anniversary, { type: 'date' }) +
    input(t('nakshatraLabel'), 'nakshatra', current?.nakshatra, { max: 60, placeholder: 'e.g. Rohini / രോഹിണി' }) + '</div>' +
    '<div class="form-pair">' + input(t('houseNameLabel'), 'houseName', current?.houseName, { max: 120 }) +
    input(t('occupationLabel'), 'occupation', current?.occupation, { max: 100 }) + '</div>' +
    '<div class="form-pair">' + input(t('phoneLabel'), 'phone', current?.phone, { type: 'tel', max: 40 }) +
    input(t('addressLabel'), 'address', current?.address, { max: 500, auto: 'off' }) + '</div>' +
    '<label>' + t('notesLabel') + '<textarea name="note" maxlength="3000" rows="3">' + esc(current?.note) + '</textarea></label>';
  const bodyFields = (isDraft() && !current)
    ? (preset.linkChildId ? '<input type="hidden" name="linkChildId" value="' + esc(preset.linkChildId) + '">' : '') +
      coParentSpouseBox +
      input(t('fullName'), 'name', '', { max: 120, required: true }) +
      genderPills(genderValue) +
      photoPicker +
      '<details class="more-fields"' + (preselectedChildren.length ? ' open' : '') + '><summary>More details (dates, links &amp; notes)</summary><div class="more-fields-body">' + extraFields + '</div></details>'
    : (preset.linkChildId ? '<input type="hidden" name="linkChildId" value="' + esc(preset.linkChildId) + '">' : '') +
      coParentSpouseBox +
      photoPicker +
      input(t('fullName'), 'name', current?.name, { max: 120, required: true }) +
      extraFields;
  modal(current ? t('editMember') : (preset.title || t('addNewMember')), modeTabsMarkup + usageNote + form('save-member', id, bodyFields,
    current ? t('saveChanges') : t('addMember')), { focus: 'input[name="name"]' });
}
function memberDialog(id) {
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
  const quickRelButtons = editable
    ? '<div class="quick-rel-bar"><small>' + esc(t('quickAddHint')) + '</small><div class="quick-rel-actions">' +
      act('add-parent', t('addParent'), 'plus', 'outline quick-rel-btn', id) +
      act('add-spouse', t('addSpouse'), 'plus', 'outline quick-rel-btn', id) +
      act('add-child', t('addChild'), 'plus', 'outline quick-rel-btn', id) +
      act('add-sibling', t('addSibling'), 'plus', 'outline quick-rel-btn', id) +
      '</div></div>'
    : '';
  const profilePhoto = member.photos?.[0];
  const membersWithPhoto = [...members.values()].filter(m => m.photos?.length).length;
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
        ? '<form class="compact-media-form" data-form="add-memory" data-id="' + esc(id) + '">' +
          '<div class="form-pair"><input name="caption" type="text" maxlength="200" placeholder="Caption (e.g. Onam 1998)">' +
          '<input name="year" type="text" maxlength="12" placeholder="Year (e.g. 1998)"></div>' +
          '<label class="dropzone" id="memory-dropzone"><input class="sr-only" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/*" required>' +
          '<span class="dropzone-icon">' + icon('photos', 20) + '</span>' +
          '<span class="dropzone-text"><strong>Choose memory photo</strong><small>JPG, PNG, or WebP · Max 2 MB · Tap to preview &amp; crop</small></span></label>' +
          '<div class="form-actions"><button type="submit" class="button primary">Add to album</button></div><p class="form-message" role="status"></p></form>'
        : '<div class="plan-upgrade-inline"><small>Multi-photo Memory Albums are included in Heritage Pack (₹99 once) &amp; Premium.</small>' + act('plans', 'Upgrade to add memories', 'crown', 'outline') + '</div>') : '') +
      '</section>'
    : '';
  const voices = member.voices || [];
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
        ? '<div class="voice-recorder-box" data-member-id="' + esc(id) + '">' +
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
          '</div><small class="field-note" id="voice-rec-status">Up to 60s live recording or 2 MB audio file (WebM, MP4/M4A, MP3, WAV).</small><audio id="voice-preview" controls playsinline preload="metadata" hidden></audio></div>'
        : '<div class="plan-upgrade-inline"><small>Elder Voice Stories (60s audio recordings) are included in Aalayam Premium.</small>' + act('plans', 'Upgrade to Premium', 'crown', 'outline') + '</div>') : '') +
      '</section>'
    : '';
  const tributes = member.tributes || [];
  const tributesSection = state.user
    ? '<section class="profile-section"><h3>' + (member.death ? 'Remembrances & tributes' : 'Family notes & tributes') + ' (' + tributes.length + ')</h3>' +
      (tributes.length ? '<div class="tribute-list">' + tributes.map(tr =>
        '<div class="tribute-card"><p>“' + esc(tr.message) + '”</p>' +
        '<div class="tribute-meta"><span>— ' + esc(tr.authorName) + '</span>' +
        ((editable || tr.authorId === state.user?.id) ? '<button type="button" class="button text-button" data-action="delete-tribute" data-id="' + esc(id + ':' + tr.id) + '">Remove</button>' : '') +
        '</div></div>').join('') + '</div>' : '<p class="modal-intro">Share a loving memory, blessing, or tribute for ' + esc(member.name) + '.</p>') +
      '<form class="compact-media-form" data-form="add-tribute" data-id="' + esc(id) + '">' +
      '<textarea name="message" maxlength="1000" rows="2" required placeholder="Write a tribute or memory…"></textarea>' +
      '<div class="form-actions"><button type="submit" class="button outline">' + icon('heart', 15) + '<span>Post tribute</span></button></div>' +
      '<p class="form-message" role="status"></p></form></section>'
    : '';
  modal(member.name, memorialBanner + '<div class="profile-header' + (member.death ? ' memorial-header' : '') + '">' + avatar(member, 'large') + '<div>' +
    (!member.death && [birth, death].filter(Boolean).length ? '<p>' + icon('calendar', 17) + esc([birth, death].filter(Boolean).join(' · ')) + '</p>' : '') +
    (member.address ? '<p>' + icon('pin', 17) + esc(member.address) + '</p>' : '') +
    (culturalPills.length ? '<div class="cultural-pills">' + culturalPills.map(p => '<span>' + esc(p) + '</span>').join('') + '</div>' : '') +
    '<div class="form-actions">' +
    (editable ? act('edit', t('editProfile'), 'pencil', 'outline', id) : '') +
    (state.user && editable && profilePhoto ? act('confirm-photo', 'Remove photo', 'trash', 'danger', id + ':' + profilePhoto.id) : '') +
    '</div></div></div>' +
    (member.note ? '<p class="profile-note">' + esc(member.note) + '</p>' : '') +
    '<div class="profile-actions">' +
    act('reveal', t('showInTree'), 'tree', 'outline', id) +
    act('set-me', isMe ? 'You (unset)' : t('setAsMe'), 'users', isMe ? 'primary' : 'outline', id) +
    act('focus-pedigree', 'Ancestors', 'layers', 'outline', id) +
    (state.user && owner ? act('claim-link', 'Invite to update', 'link', 'outline', id) : '') +
    '</div>' +
    quickRelButtons +
    relationship(t('spouseSec'), spouse ? [spouse] : [], 'spouse') +
    relationship(t('parents'), parents, 'parent') +
    relationship(t('siblings'), siblings, 'sibling') +
    relationship(t('children'), children, 'child') +
    (state.user && editable ? '<section class="profile-section"><h3>Profile photo</h3><form class="upload-card" data-form="upload" data-id="' + esc(id) + '"><label class="dropzone">' +
      '<input class="sr-only" name="photos" type="file" accept="image/*" required>' +
      '<span class="dropzone-icon">' + icon('photos', 22) + '</span>' +
      '<span class="dropzone-text"><strong>' + (profilePhoto ? 'Tap or drop a new photo to replace' : t('chooseDropPhotos')) + '</strong><small>' + t('photoHint') + '</small></span></label>' +
      '<div class="upload-footer"><small class="field-note">' + (state.user.plan === 'premium' ? t('unlimitedPhotos') : membersWithPhoto + ' / ' + (state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos) + ' ' + t('statMembers')) +
      '</small><button type="submit" class="button primary upload-submit-btn">' + icon('plus', 17) + (profilePhoto ? 'Save new photo' : 'Upload profile photo') + '</button></div><p class="form-message" role="status"></p></form></section>'
      : (isDraft() ? '<section class="profile-section"><h3>Photos, albums, voice stories &amp; tributes</h3>' +
        signInGate(
          '<div class="collective-gate-preview">' +
            '<div class="upload-card"><div class="dropzone">' +
              '<span class="dropzone-icon">' + icon('photos', 22) + '</span>' +
              '<span class="dropzone-text"><strong>' + t('chooseDropPhotos') + '</strong><small>' + t('photoHint') + '</small></span></div></div>' +
            '<div class="memory-grid"><div class="memory-tile"><div class="memory-placeholder"></div></div><div class="memory-tile"><div class="memory-placeholder"></div></div><div class="memory-tile"><div class="memory-placeholder"></div></div></div>' +
            '<div class="voice-item"><strong>Elder voice story · 42s</strong><div class="voice-wave-mock"></div></div>' +
          '</div>',
          'Unlock photos, memory albums, voice stories & tributes',
          'Sign in free once to upload profile photos, save multi-photo albums, record 60-second elder voice stories, and post family tributes.',
          { btnLabel: 'Sign in to unlock all' }
        ) + '</section>' : '')) +
    memoriesSection +
    voiceSection +
    tributesSection +
    (editable ? '<div class="danger-area">' + act('confirm-member', t('deleteMember'), 'trash', 'danger', id) + '</div>' : ''),
  { className: 'profile-modal' });
  hydrateVoicePlayers();
}
function relationship(label, members, kind = '') {
  return members.length ? '<section class="profile-section"><h3>' + label + '</h3><div class="modal-list">' +
    members.map(m => personRow(m, kind ? relationLabel(m, kind) : '')).join('') + '</div></section>' : '';
}
function formatDate(date) {
  if (!date) return '';
  if (/^\d{4}$/.test(String(date).trim())) return String(date).trim();
  const parsed = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(parsed.getTime())) return String(date);
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(parsed);
}
function showPhoto(value) {
  const [memberId, id] = value.split(':');
  const member = memberMap().get(memberId);
  const photo = member?.photos.find(item => item.id === id);
  if (!photo) return;
  modal(member.name + ' · Photo', photoImage(photo, 'Family photo for ' + member.name, 'photo-large') +
    '<div class="form-actions">' + act('member', 'Member profile', 'users', 'outline', memberId) +
    (state.user ? act('confirm-photo', 'Delete photo', 'trash', 'danger', value) : '') + '</div>');
}
function findMembers() {
  state.query = '';
  modal(t('findMember'), '<label>' + t('searchPlaceholder') + '<input id="member-search" type="search" autocomplete="off" placeholder="Robert Bennett"></label>' +
    '<div id="search-results" class="modal-list"></div>', { focus: '#member-search' });
  updateSearch();
}
function updateSearch() {
  const query = state.query.trim().toLowerCase();
  const matches = (state.tree?.members || []).filter(member => (member.name + ' ' + member.address).toLowerCase().includes(query)).slice(0, 40);
  document.querySelector('#search-results').innerHTML = matches.map(m => personRow(m)).join('') || '<p class="modal-intro">' + t('noMatches') + '</p>';
}
function formatRenewalDate(ts) {
  return formatDateIST(ts);
}
function planUsageHtml() {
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
  const renewTs = account.planRenewsAt || (plan === 'premium' ? ((normalizeEpochMs(account.planUpdatedAt) || Date.now()) + (isYearly ? 365 : 30) * 86_400_000) : null);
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
function showSettings() {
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
    /*
    (isNativeApp() && adConsentState.privacyRequired ? '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon sand">' + icon('lock', 20) + '</span><div><h3>Privacy choices</h3><p>Manage ad consent and privacy preferences.</p></div></div>' +
      '<div class="settings-card-actions">' + act('privacy-choices', 'Privacy choices', 'lock', 'outline') + '</div></section>' : '') +
    */
    /* Server connection hidden from end users in Settings.
    (isNativeApp() ? '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('tree', 20) + '</span><div><h3>Server connection</h3><p>Backend API URL</p></div></div>' +
      '<form data-form="server-url" data-id=""><input name="apiBase" type="url" placeholder="https://aalayam.midhunmoorthiyedam.in" value="' + esc(apiBase()) + '"><p class="form-message" role="status"></p><button type="submit" class="button outline">Save server URL</button></form></section>' : '') +
    */
    (!isNativeApp() ? '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('phone', 20) + '</span><div><h3>' + t('mobileApp') + '</h3><p>Android Closed Beta · iPhone Web App (iOS coming soon)</p></div></div>' +
    '<div class="settings-card-actions">' + act('install', t('installKinfolk'), 'phone', 'outline') + act('android-app', 'Join Android Beta', 'arrow', 'outline') + '</div></section>' : '') +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon sand">' + icon('pencil', 20) + '</span><div><h3>Support &amp; Privacy</h3><p>Contact our team or review our privacy policy</p></div></div>' +
    '<div class="settings-card-actions">' + act('support-form', 'Send feedback / Support', 'pencil', 'outline') + '<a class="button outline" href="/privacy.html">Privacy Policy</a></div></section>' +
    '<section class="settings-card"><div class="settings-card-head"><span class="stat-icon green">' + icon('spark', 20) + '</span><div><h3>' + esc(t('whatsNew')) + '</h3><p>See release notes and every feature added in each version.</p></div></div>' +
    '<div class="settings-card-actions"><a class="button outline" href="/updates.html">' + icon('arrow', 16) + '<span>View release history</span></a></div></section>' +
    '</div>');
}
function featureDetailModal(id, sourceCard = null) {
  const catalog = {
    relationships: {
      title: 'All Family Relationships & Cultural Profiles',
      icon: 'users',
      tone: 'green',
      tier: 'Included in Free, Heritage & Premium',
      lead: 'Build an accurate portrait of your family with rich cultural heritage fields and remembrance tributes—mapped naturally across English, Malayalam, and Hindi.',
      points: [
        'Add Parents, Spouses, Siblings & Children with one tap, plus Set-as-Me perspective badges on every card.',
        'Record Ancestral House / Tharavadu, Wedding Anniversary, Birth Star / Nakshatra, Occupation & Phone.',
        'Includes Descendant Tree & Pedigree views, Smart Suggestions, and Remembrance & Tribute boards.',
        'Switch languages anytime between English, മലയാളം, and हिन्दी.'
      ]
    },
    finder: {
      title: 'Relationship Finder, Fan Chart & Family Map',
      icon: 'search',
      tone: 'sand',
      tier: 'Heritage Pack (₹99 once) & Premium (₹99/month)',
      lead: 'Trace how any two relatives are connected across paternal and maternal branches, explore radial ancestor Fan Charts, and browse relatives on the Family Map.',
      points: [
        'Computes the shortest path with step labels (Father, Mother, Wife, etc.) between any two members.',
        'Switch to radial ancestor Fan Chart and Family Map location clusters.',
        'Unlock Multi-Photo Memory Albums (up to 50/tree on Heritage Pack, unlimited on Premium).',
        'Send one-time Invite-to-update links so relatives can submit details for your approval.'
      ]
    },
    poster: {
      title: 'PNG/JPEG Family Tree Poster',
      icon: 'print',
      tone: 'rose',
      tier: 'Free (JPEG) · Heritage & Premium (PNG/JPEG, Styles & HD)',
      lead: 'Turn your living digital tree into a keepsake PNG/JPEG poster with member photos—ideal for WhatsApp sharing, framing, weddings, and reunions.',
      points: [
        'Free plan exports Classic Cream 2400px JPEG posters with a diagonal looped Aalayam watermark.',
        'Heritage Pack (₹99 once) & Premium (₹99/month) unlock lossless PNG or JPEG poster export, Classic Cream / Royal Emerald / Minimalist White styles, and up to 4800px resolution.',
        'Download PNG/JPEG files or print straight from desktop and mobile.',
        'Zero watermark on Heritage Pack and Premium exports.'
      ]
    },
    milestones: {
      title: 'Milestones & WhatsApp Cards',
      icon: 'calendar',
      tone: 'green',
      tier: 'Premium (₹99/month)',
      lead: 'Track upcoming birthdays, wedding anniversaries, and remembrance dates in one feed—and share 1080×1080 branded PNG cards straight to family WhatsApp groups.',
      points: [
        'Automatically scans birth, wedding anniversary, and remembrance dates over the next 90 days.',
        'Generate 1080×1080 PNG WhatsApp Milestone Cards featuring member photos, Aalayam branding, and Google Play badge.',
        'Pair with 60-second Elder Voice Stories to preserve grandparents’ voices and blessings.',
        'Download PNGs or share directly via mobile Share / WhatsApp with the Play Store link included.'
      ]
    },
    share: {
      title: 'Co-Editor Invites, Invite-to-Update & Tree Sharing',
      icon: 'share',
      tone: 'sand',
      tier: 'Heritage Pack (Invite-to-update) · Premium (Co-Editors & Share)',
      lead: 'Collaborate with family safely: invite Co-Editors to help build branches, send revocable Invite-to-update links, or share read-only tree links.',
      points: [
        'Co-Editor & Viewer Invite Links (Premium): Build the tree together with spouse, siblings, or cousins.',
        'Tree Merging (Premium): Merge another branch or spouse’s family tree without re-entering anyone.',
        'Invite-to-update Links (Heritage Pack & Premium): Let relatives submit updates for your approval with expiry & revoke control.',
        'Read-Only Share Links (Premium): Private view-only links with expiry, revoke, and addresses/phones/notes hidden.'
      ]
    },
    plans: {
      title: 'Simple, Transparent ₹99 Plans',
      icon: 'crown',
      tone: 'rose',
      tier: 'Free · ₹99 once · ₹99/month',
      lead: 'Try Guest Draft (5 local members) with no sign-in, sign in free for 50 members, or upgrade via UPI, GPay, PhonePe, or Card.',
      points: [
        'Free (₹0 forever): ' + getPlanCatalog().free.summary + '.',
        'Heritage Pack (₹99 once): ' + getPlanCatalog().pack.summary + '.',
        'Premium (₹99/month): ' + getPlanCatalog().premium.summary + '.',
        'Your existing members, albums, and voice stories always remain safe and viewable even if a subscription ends.'
      ]
    }
  };
  const item = catalog[id];
  if (!item) return;
  const fromRect = sourceCard?.getBoundingClientRect?.();
  if (sourceCard) {
    activeOriginCard = sourceCard;
    sourceCard.style.opacity = '0.25';
  }
  modal(item.title,
    '<div class="feature-detail-head"><span class="stat-icon ' + item.tone + '">' + icon(item.icon, 24) + '</span>' +
    '<div><span class="feature-tier-tag">' + esc(item.tier) + '</span></div></div>' +
    '<p class="feature-detail-lead">' + esc(item.lead) + '</p>' +
    '<ul class="feature-detail-list">' + item.points.map(p => '<li>' + icon('check', 16) + '<span>' + esc(p) + '</span></li>').join('') + '</ul>' +
    '<div class="form-actions">' +
    act('register', hasSavedDraft() ? t('continueTree') : t('createAccount'), 'arrow', 'primary') +
    '</div>', { className: 'feature-modal', skipAnim: Boolean(fromRect), keepOrigin: true });
  if (window.gsap && !reducedMotion()) {
    if (fromRect) {
      const toRect = dialog.getBoundingClientRect();
      const dx = (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2);
      const dy = (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2);
      const sx = Math.max(0.2, fromRect.width / Math.max(1, toRect.width));
      const sy = Math.max(0.15, fromRect.height / Math.max(1, toRect.height));
      window.gsap.fromTo(dialog,
        { x: dx, y: dy, scaleX: sx, scaleY: sy, borderRadius: 16, opacity: 0.72 },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 18, opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity,borderRadius' });
    }
    window.gsap.fromTo('.feature-detail-head, .feature-detail-lead, .feature-detail-list li, .feature-modal .form-actions',
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, stagger: 0.045, delay: 0.12, ease: 'power2.out', clearProps: 'transform,opacity' });
  }
}
function supportDialog() {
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
function plans() {
  const plan = state.user?.plan || 'free';
  const catalog = getPlanCatalog();
  const androidBilling = isAndroidPlayBilling();
  const playReady = androidBilling && Boolean(state.playBilling?.enabled);
  const packPriceText = androidBilling && playProductsCache?.pack?.price ? esc(playProductsCache.pack.price) : '₹99';
  const premPriceText = androidBilling && playProductsCache?.premium?.price ? esc(playProductsCache.premium.price) : '₹99';
  const freeCard = '<section class="plan-card' + (state.user && plan === 'free' ? ' plan-current' : '') + '">' +
    '<div class="plan-head"><span class="plan-tier">' + esc(catalog.free.title) + '</span>' +
    (state.user && plan === 'free' ? '<span class="plan-badge">Current</span>' : '') + '</div>' +
    '<div class="plan-price"><strong>₹0</strong><span>forever</span></div>' +
    '<ul class="plan-list">' + catalog.free.features.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' +
    (!state.user ? '<div class="plan-cta">' + act('register', t('createTree'), 'plus', 'outline') + '</div>' : '') +
    '</section>';
  const canBuyPack = androidBilling ? playReady : state.packBillingEnabled;
  const canBuyPrem = androidBilling ? playReady : state.billingEnabled;
  const packCard = '<section class="plan-card plan-pack' + (plan === 'pack' ? ' plan-current' : '') + '">' +
    '<div class="plan-head"><span class="plan-tier">Heritage Pack</span>' +
    '<span class="plan-badge">' + (plan === 'pack' ? 'Current' : '₹99 once') + '</span></div>' +
    '<div class="plan-price"><strong>' + packPriceText + '</strong><span>once (one-time)</span></div>' +
    '<ul class="plan-list">' + catalog.pack.features.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' +
    '<div class="plan-cta">' + (!state.user ? act('register', t('createTree'), 'plus', 'outline') :
      plan === 'free' && canBuyPack ? act('checkout-pack', 'Get Heritage Pack · ' + packPriceText + ' once', 'plus', 'outline') :
      plan === 'pack' ? '<span class="plan-active-note">Active on your account (lifetime)</span>' : '') + '</div>' +
    '</section>';
  const premiumCard = '<section class="plan-card plan-featured' + (plan === 'premium' ? ' plan-current' : '') + '">' +
    '<div class="plan-head"><span class="plan-tier">' + icon('crown', 16) + ' ' + esc(catalog.premium.title) + '</span>' +
    '<span class="plan-badge plan-badge-gold">' + (plan === 'premium' ? 'Current' : '₹99/mo · ₹499/yr') + '</span></div>' +
    '<div class="plan-price"><strong>' + premPriceText + '</strong><span>/ month (or ₹499 / year)</span></div>' +
    '<ul class="plan-list">' + catalog.premium.features.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' +
    '<div class="plan-cta">' + (!state.user ? act('register', t('createTree'), 'crown', 'primary') :
      plan !== 'premium' && canBuyPrem ? act('checkout', 'Go Premium · ' + premPriceText + '/month', 'crown', 'primary') :
      plan === 'premium' ? '<span class="plan-active-note">' + (state.user?.planRenewsAt ? 'Active · Renews ' + esc(formatRenewalDate(state.user.planRenewsAt)) : 'Active subscription') + '</span>' : '') + '</div>' +
    '</section>';
  const gateNote = '<p class="modal-intro" style="margin-bottom:10px">Guest draft allows up to 5 members on this device without sign-in. Sign in free for 50 members, cloud sync, photos &amp; JPEG poster export (ad-supported).</p>';
  const footer = androidBilling
    ? (state.user && playReady
        ? '<div class="form-actions">' + act('restore-purchases', 'Restore purchases', 'check', 'outline') + '</div>'
        : state.user
          ? '<p class="modal-intro">Google Play Billing is being configured for this environment.</p>'
          : '')
    : isNativeApp()
      ? '<p class="modal-intro">In-app purchases are not enabled on this platform.</p>'
      : (state.user && !state.billingEnabled && !state.packBillingEnabled ?
        '<p class="modal-intro">Online checkout is being configured for this environment.</p>' : '') +
        (state.user?.canManageBilling ? '<div class="form-actions">' + act('portal', 'Manage billing', '', 'outline') + '</div>' : '');
  modal('Aalayam plans', gateNote + planUsageHtml() + '<div class="plan-grid">' + freeCard + packCard + premiumCard + '</div>' + footer, { className: 'pricing-modal' });
  if (androidBilling && !playProductsCache) {
    loadPlayProducts().then(loaded => {
      if (loaded && dialog.open && dialog.querySelector('.pricing-modal')) plans();
    }).catch(() => {});
  }
}
function showPlanSuccess(tier) {
  const isPrem = tier === 'premium';
  const catalog = getPlanCatalog();
  const features = isPrem ? catalog.premium.features : catalog.pack.features;
  modal(isPrem ? 'Premium Activated' : 'Heritage Pack Activated',
    '<div class="plan-success' + (isPrem ? ' is-premium' : '') + '">' +
      '<div class="success-emblem">' + icon(isPrem ? 'crown' : 'check', 30) + '</div>' +
      '<h3>' + (isPrem ? 'Welcome to Aalayam Premium!' : 'Welcome to Heritage Pack!') + '</h3>' +
      '<p>Your payment succeeded and your account has been upgraded.</p>' +
      '<ul class="success-features">' + features.map(f => '<li>' + icon('check', 16) + '<span>' + esc(f) + '</span></li>').join('') + '</ul>' +
      '<div class="form-actions" style="justify-content:center">' + act('close', 'Start exploring', 'arrow', 'primary') + '</div>' +
    '</div>');
  if (window.gsap && !reducedMotion()) {
    window.gsap.fromTo('.success-emblem', { scale: 0.3, rotation: -18, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.8)' });
    window.gsap.fromTo('.success-features li', { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.32, stagger: 0.06, delay: 0.15, ease: 'power2.out' });
  }
}
function computeRelation(aId, bId) {
  const members = memberMap();
  if (!members.has(aId) || !members.has(bId)) return null;
  if (aId === bId) return { label: 'Same person', steps: [members.get(aId).name], stepEdges: [{ name: members.get(aId).name, rel: '' }] };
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
  const edgeLabel = (toId, dir) => {
    const m = members.get(toId);
    const g = m?.gender || '';
    if (dir === 'up') return g === 'male' ? 'Father' : g === 'female' ? 'Mother' : 'Parent';
    if (dir === 'down') return g === 'male' ? 'Son' : g === 'female' ? 'Daughter' : 'Child';
    return g === 'male' ? 'Husband' : g === 'female' ? 'Wife' : 'Spouse';
  };
  const queue = [{ id: aId, path: [aId], dirs: [] }];
  const visited = new Set([aId]);
  while (queue.length) {
    const cur = queue.shift();
    if (cur.id === bId) {
      const target = members.get(bId);
      const sig = cur.dirs.join(',');
      const side = (() => {
        if (cur.dirs[0] !== 'up') return '';
        const p = members.get(cur.path[1]);
        return p?.gender === 'male' ? 'Paternal ' : p?.gender === 'female' ? 'Maternal ' : '';
      })();
      let label = cur.dirs.length + '-step relative';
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
      else if (cur.dirs.includes('spouse') && cur.dirs.length === 2) label = 'In-law';
      const stepEdges = cur.path.map((id, i) => ({
        name: members.get(id)?.name || '',
        rel: i === 0 ? '' : edgeLabel(id, cur.dirs[i - 1])
      }));
      return { label, steps: stepEdges.map(s => s.name), stepEdges };
    }
    for (const next of adj.get(cur.id) || []) {
      if (visited.has(next.id)) continue;
      visited.add(next.id);
      queue.push({ id: next.id, path: [...cur.path, next.id], dirs: [...cur.dirs, next.dir] });
    }
  }
  return { label: 'Not directly connected in this tree', steps: [], stepEdges: [] };
}
function findRelationModal() {
  if (state.user && !isAdFree()) {
    plans();
    toast('Relationship Finder is included in Heritage Pack and Premium.');
    return;
  }
  const members = state.tree?.members || [];
  if (members.length < 2) { toast('Add at least two members to trace relationships.'); return; }
  const opts = members.map(m => ({ value: m.id, label: m.name }));
  const renderOutput = (aId, bId) => {
    const res = computeRelation(aId, bId);
    if (!res) return '';
    const aName = memberMap().get(aId)?.name || '';
    const bName = memberMap().get(bId)?.name || '';
    const chainHtml = res.stepEdges?.length
      ? '<div class="relation-chain">' + res.stepEdges.map((s, idx) =>
          (idx > 0 ? '<span class="relation-step-arrow">→ <em class="relation-step-chip">' + esc(s.rel) + '</em> →</span>' : '') +
          '<span class="relation-person-chip">' + esc(s.name) + '</span>'
        ).join('') + '</div>'
      : '';
    return '<div class="relation-result"><p class="relation-headline"><strong>' + esc(bName) + '</strong> is <strong>' + esc(aName) + '’s</strong></p>' +
      '<h3>' + esc(res.label) + '</h3>' + chainHtml + '</div>';
  };
  modal('Relationship finder', '<p class="modal-intro">Choose two family members to trace how they are connected.</p>' +
    '<label>From (anchor person)' + uiSelect('', opts, members[0].id, { id: 'rel-person-a', searchable: true }) + '</label>' +
    '<label>To (relative)' + uiSelect('', opts, members[1].id, { id: 'rel-person-b', searchable: true }) + '</label>' +
    '<div class="form-actions" style="margin-top:4px;margin-bottom:8px">' +
      '<button type="button" class="button outline" data-action="swap-relation-people">' + icon('merge', 14) + '<span>Swap direction</span></button>' +
    '</div>' +
    '<div id="relation-output">' + renderOutput(members[0].id, members[1].id) + '</div>');
  const updateRel = () => {
    const a = dialog.querySelector('#rel-person-a')?.value;
    const b = dialog.querySelector('#rel-person-b')?.value;
    const out = dialog.querySelector('#relation-output');
    if (out && a && b) out.innerHTML = renderOutput(a, b);
  };
  dialog.querySelectorAll('#rel-person-a, #rel-person-b').forEach(el => el.addEventListener('change', updateRel));
}
async function loadPhotoBitmap(photo) {
  if (!photo?.url) return null;
  try {
    const rawUrl = mediaUrl(photo.url);
    const sep = rawUrl.includes('?') ? '&' : '?';
    const bustedUrl = (photo.id && photo.tile === undefined)
      ? rawUrl + sep + 'v=' + encodeURIComponent(photo.id)
      : rawUrl;
    const headers = {};
    if (isNativeApp()) {
      const token = getNativeSessionToken();
      if (token) headers.Authorization = 'Bearer ' + token;
    }
    const res = await fetch(bustedUrl, { credentials: 'include', headers, cache: 'no-store' });
    if (!res.ok) return null;
    const blob = await res.blob();
    const bmp = await createImageBitmap(blob);
    if (photo.tile === undefined) return bmp;
    const tileW = Math.floor(bmp.width / 3);
    const tileH = Math.floor(bmp.height / 3);
    const col = photo.tile % 3;
    const row = Math.floor(photo.tile / 3);
    const c = document.createElement('canvas');
    c.width = tileW;
    c.height = tileH;
    c.getContext('2d').drawImage(bmp, col * tileW, row * tileH, tileW, tileH, 0, 0, tileW, tileH);
    bmp.close();
    const cropped = await createImageBitmap(c);
    return cropped;
  } catch {
    return null;
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawAalayamLogo(ctx, x, y, size, bg = '#326148', fg = '#ffffff') {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, size * 0.26);
  ctx.fillStyle = bg;
  ctx.fill();
  const s = size / 24;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = fg;
  ctx.fillStyle = fg;
  ctx.lineWidth = 1.75;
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
  for (const [cx, cy] of [[9.3, 14.3], [14.7, 14.3], [12, 17.8]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 3.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGooglePlayBadge(ctx, x, y, width = 230, height = 66) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, width, height, 14);
  ctx.fillStyle = '#111814';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const ix = x + 18;
  const iy = y + height / 2;
  const r = 13;
  // Google Play multi-color triangle
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.lineTo(ix, iy + r);
  ctx.closePath();
  ctx.fillStyle = '#34A853';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + r * 1.45, iy - r * 0.32);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.closePath();
  ctx.fillStyle = '#4285F4';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix + r * 0.9, iy);
  ctx.lineTo(ix + r * 1.45, iy + r * 0.32);
  ctx.lineTo(ix, iy + r);
  ctx.closePath();
  ctx.fillStyle = '#EA4335';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix + r * 1.45, iy - r * 0.32);
  ctx.lineTo(ix + r * 1.85, iy);
  ctx.lineTo(ix + r * 1.45, iy + r * 0.32);
  ctx.lineTo(ix + r * 0.9, iy);
  ctx.closePath();
  ctx.fillStyle = '#FBBC05';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('AVAILABLE ON', x + 52, y + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText('Google Play', x + 52, y + 48);
  ctx.restore();
}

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

function drawDiagonalLoopedWatermark(ctx, width, height, label = 'AALAYAM · FREE EDITION · aalayam.midhunmoorthiyedam.in', darkBg = false) {
  ctx.save();
  const diag = Math.hypot(width, height);
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-28 * Math.PI / 180);
  const fontSize = Math.max(16, Math.round(Math.min(width, height) * 0.022));
  ctx.font = '700 ' + fontSize + 'px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = darkBg ? 'rgba(255, 255, 255, 0.09)' : 'rgba(32, 46, 38, 0.075)';
  const stepX = Math.max(460, ctx.measureText(label).width + 110);
  const stepY = Math.max(145, fontSize * 6.5);
  let rowIdx = 0;
  for (let y = -diag; y <= diag; y += stepY) {
    const offset = (rowIdx % 2) * (stepX * 0.5);
    for (let x = -diag - stepX; x <= diag + stepX; x += stepX) {
      ctx.fillText(label, x + offset, y);
    }
    rowIdx++;
  }
  ctx.restore();
}

let activePosterBlobUrl = '';
let activePosterBlob = null;
let activePosterMime = 'image/png';
let activePosterExt = 'png';
const posterConfig = { style: 'cream', width: 3600, format: 'png', includePhotos: true };

async function renderPosterCanvas({ style = 'cream', targetWidth = 3600, format = 'png', includePhotos = true } = {}) {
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

async function refreshPosterPreview() {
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

function printTreePoster() {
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
function computeSuggestions() {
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
function suggestionsModal() {
  const items = computeSuggestions();
  modal('Smart suggestions', items.length
    ? '<p class="modal-intro">Quick ways to enrich and connect your family tree.</p><div class="suggestions-list">' +
      items.map(s => '<div class="suggestion-card"><div><strong>' + esc(s.title) + '</strong><p>' + esc(s.detail) + '</p></div>' +
        act(s.action, s.btn, 'spark', 'outline', s.id) + '</div>').join('') + '</div>'
    : '<p class="modal-intro">Everything looks great! All co-parents are linked and profiles are complete.</p>');
}
function milestonesModal() {
  if (state.sharedMode) {
    modal('Birthdays & milestones', '<p class="modal-intro">Milestone card exports and downloads are disabled on read-only share links.</p>' +
      '<div class="form-actions">' + act('register', 'Start your own tree', 'plus', 'primary') + act('close', 'Close', '', 'outline') + '</div>');
    return;
  }
  if (state.user && !isPremium()) {
    plans();
    toast('Birthdays & Milestones is a Premium feature.');
    return;
  }
  const now = new Date();
  const todayMid = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const items = [];
  for (const m of state.tree?.members || []) {
    for (const [kind, iso] of [['Birthday', m.birth], ['Anniversary', m.anniversary], ['Remembrance', m.death]]) {
      if (!iso || !/^\d{4}-\d\d-\d\d$/.test(iso)) continue;
      const [y, mo, d] = iso.split('-').map(Number);
      let next = Date.UTC(now.getUTCFullYear(), mo - 1, d);
      if (next < todayMid) next = Date.UTC(now.getUTCFullYear() + 1, mo - 1, d);
      const days = Math.round((next - todayMid) / 86_400_000);
      if (days <= 90) {
        const yrs = new Date(next).getUTCFullYear() - y;
        items.push({ id: m.id, member: m, name: m.name, kind, days, yrs, date: iso });
      }
    }
  }
  items.sort((a, b) => a.days - b.days);
  modal('Birthdays & milestones', (items.length
    ? '<p class="modal-intro">Upcoming birthdays, wedding anniversaries, and remembrances over the next 90 days.</p><div class="modal-list">' +
      items.map(it => '<div class="milestone-item-row">' +
        '<button type="button" class="person-row milestone-row" data-action="member" data-id="' + esc(it.id) + '">' +
        avatar(it.member, 'small') +
        '<span><strong>' + esc(it.name) + '</strong><small>' + esc(it.kind) + ' · ' + it.yrs + (it.yrs === 1 ? ' yr' : ' yrs') + '</small></span>' +
        '<span class="milestone-badge">' + (it.days === 0 ? 'Today' : 'In ' + it.days + 'd') + '</span></button>' +
        '<button type="button" class="button outline milestone-share-btn" data-action="milestone-card" data-id="' + esc(it.id + '|' + it.kind + '|' + it.yrs + '|' + it.date) + '">' + icon('share', 14) + '<span>Card</span></button>' +
        '</div>').join('') + '</div>'
    : '<p class="modal-intro">No birthdays, anniversaries, or remembrances in the next 90 days. Add dates to member profiles to see them here.</p>') +
    (state.tree?.members?.length ? '<div class="form-actions">' + act('milestone-card', 'Share family tree WhatsApp card', 'share', 'outline', '__tree__|Family Tree|0|') + '</div>' : ''));
}
let lastMilestonePngBlob = null;
let lastMilestoneBlobUrl = '';
async function milestoneCardModal(spec) {
  if (state.sharedMode) {
    toast('Card downloads are disabled in read-only share links.');
    return;
  }
  const [memberId, kind = 'Birthday', yrsRaw = '0', date = ''] = String(spec || '').split('|');
  const member = memberId === '__tree__' ? null : memberMap().get(memberId);
  const titleName = member ? member.name : (state.tree?.name || 'Our Family');
  const yrs = Number(yrsRaw || 0);
  const subtitle = member
    ? (kind === 'Birthday' ? (yrs > 0 ? 'Turning ' + yrs + '!' : 'Birthday Celebration') :
       kind === 'Anniversary' ? (yrs > 0 ? yrs + ' Years Together' : 'Wedding Anniversary') :
       (yrs > 0 ? yrs + ' Years in Loving Memory' : 'In Loving Memory'))
    : (state.tree?.members?.length || 0) + ' Family Members Preserved';

  modal('WhatsApp Milestone Card', '<div class="wa-card-preview"><div class="poster-loading">Preparing milestone card…</div></div>');

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const isMem = kind === 'Remembrance';
  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, isMem ? '#211c17' : '#142b1d');
  grad.addColorStop(1, isMem ? '#3d3124' : '#2d5c42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Decorative corner glow & double heritage frame
  const glow = ctx.createRadialGradient(540, 410, 40, 540, 410, 440);
  glow.addColorStop(0, isMem ? 'rgba(231, 201, 143, 0.14)' : 'rgba(52, 211, 153, 0.15)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = 'rgba(212, 175, 114, 0.5)';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, 42, 42, 996, 996, 36);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, 60, 60, 960, 960, 28);
  ctx.stroke();

  // Top Header: App Logo + App Name + Milestone Tag
  drawAalayamLogo(ctx, 96, 94, 62, isMem ? '#b48a4e' : '#34d399', isMem ? '#ffffff' : '#062116');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('Aalayam', 174, 123);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('THE FAMILY TREE', 174, 147);

  const tagLabel = (kind || 'FAMILY MILESTONE').toUpperCase();
  ctx.font = '700 18px system-ui, sans-serif';
  const tagW = Math.max(160, ctx.measureText(tagLabel).width + 44);
  drawRoundedRectPath(ctx, 984 - tagW, 101, tagW, 44, 22);
  ctx.fillStyle = 'rgba(231, 201, 143, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(231, 201, 143, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3d89f';
  ctx.fillText(tagLabel, 984 - tagW / 2, 129);

  // Center Portrait / Tree Avatars
  let yAfterHero = 485;
  if (member) {
    const bmp = member.photos?.[0] ? await loadPhotoBitmap(member.photos[0]) : null;
    const cx = 540, cy = 345, r = 118;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(231, 201, 143, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#e7c98f';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (bmp) {
      const side = Math.min(bmp.width, bmp.height);
      ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
      bmp.close();
    } else {
      ctx.fillStyle = isMem ? '#4a3b2a' : '#254f38';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = '#f3d89f';
      ctx.font = '700 84px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials(member.name) || 'A', cx, cy + 4);
    }
    ctx.restore();
    yAfterHero = 550;
  } else {
    const featured = (state.tree?.members || []).slice(0, 4);
    const bitmaps = await Promise.all(featured.map(m => m.photos?.[0] ? loadPhotoBitmap(m.photos[0]) : Promise.resolve(null)));
    const r = 58;
    const gap = 104;
    const startX = 540 - ((featured.length - 1) * gap) / 2;
    featured.forEach((m, i) => {
      const cx = startX + i * gap, cy = 335;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = '#1f3d28';
      ctx.fill();
      ctx.strokeStyle = '#e7c98f';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const bmp = bitmaps[i];
      if (bmp) {
        const side = Math.min(bmp.width, bmp.height);
        ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
        bmp.close();
      } else {
        ctx.fillStyle = '#2c5b41';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = '#f3d89f';
        ctx.font = '700 38px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initials(m.name) || 'A', cx, cy + 2);
      }
      ctx.restore();
    });
    yAfterHero = 495;
  }

  // Name & Milestone Copy
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f7f8f3';
  ctx.font = '700 66px Georgia, serif';
  const words = titleName.split(/\s+/);
  let line = '', y = yAfterHero;
  const lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > 840 && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  for (const ln of lines.slice(0, 2)) {
    ctx.fillText(ln, 540, y);
    y += 76;
  }
  ctx.fillStyle = '#e2efe6';
  ctx.font = '600 36px system-ui, sans-serif';
  ctx.fillText(subtitle, 540, y + 18);
  if (date) {
    ctx.fillStyle = '#f3d89f';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText(formatDate(date), 540, y + 74);
  } else if (state.tree?.name && member) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.fillText(state.tree.name, 540, y + 74);
  }

  // Bottom Template Footer: Family Archive Link + Available on Google Play Badge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 890);
  ctx.lineTo(984, 890);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7f8f3';
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText(state.tree?.name || 'Aalayam Family Archive', 96, 940);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 20px system-ui, sans-serif';
  ctx.fillText('aalayam.midhunmoorthiyedam.in', 96, 974);

  drawGooglePlayBadge(ctx, 754, 914, 230, 68);

  // Diagonal watermark only on Free plan
  if (!isAdFree()) {
    drawDiagonalLoopedWatermark(ctx, 1080, 1080, 'AALAYAM · FREE EDITION · aalayam.midhunmoorthiyedam.in', true);
  }

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    modal('WhatsApp Milestone Card', '<p class="form-message">Could not render milestone card. Please try again.</p>');
    return;
  }
  if (lastMilestoneBlobUrl) URL.revokeObjectURL(lastMilestoneBlobUrl);
  lastMilestonePngBlob = blob;
  lastMilestoneBlobUrl = URL.createObjectURL(blob);
  const fileSlug = (titleName + '-' + kind).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  modal('WhatsApp Milestone Card', '<div class="wa-card-preview"><img src="' + lastMilestoneBlobUrl + '" alt="Milestone card preview"></div>' +
    '<p class="modal-intro">Download or share this WhatsApp card — includes Aalayam branding and Google Play download link.</p>' +
    '<div class="form-actions">' +
      '<a class="button outline" href="' + lastMilestoneBlobUrl + '" download="' + esc(fileSlug) + '.png">Download PNG</a>' +
      act('share-wa-card', 'Share to WhatsApp', 'share', 'primary', titleName + ' — ' + subtitle) +
    '</div>');
}
async function collaboratorsModal() {
  if (!state.user || !isTreeOwner()) return;
  if (!isPremium()) {
    plans();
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
async function claimsReviewModal() {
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
async function mergeTreeModal() {
  if (!state.user || !canEditTree()) return;
  if (!isPremium()) {
    plans();
    toast('Tree Merging requires Premium.');
    return;
  }
  const others = (state.trees || []).filter(t => t.id !== state.tree?.id);
  if (!others.length) { toast('Create or join a second tree first to merge branches.'); return; }
  const sourceItems = others.map(t => ({ value: t.id, label: t.name }));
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
async function inviteLandingModal(token) {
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
async function claimLandingModal(token) {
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
function formatShortExpiry(ts) {
  if (!ts) return 'No expiry';
  return 'Expires ' + new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(Number(ts)));
}

function shareTreeModal() {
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
    plans();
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

async function inviteToUpdateModal(memberId) {
  if (state.user && !isAdFree()) {
    plans();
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

async function manageActiveLinksModal() {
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
function reveal(id) {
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
  revealTarget = id;
  layout();
  document.querySelector('.person-card[data-id="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true });
}
function fitTree() {
  const viewport = document.querySelector('.tree-viewport');
  const diagram = document.querySelector('.diagram, .banyan-stage');
  if (!viewport || !diagram) return;
  state.zoom = Math.min(1, Math.max(.1, Math.min(viewport.clientWidth / diagram.scrollWidth, viewport.clientHeight / diagram.scrollHeight)));
  drawTree();
}
async function install() {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    return;
  }
  modal('Install Aalayam', '<p class="modal-intro">Open Aalayam in Safari on iPhone, then tap Share and Add to Home Screen. On Android, open Chrome’s menu and tap Install app or Add to Home screen.</p><p class="modal-intro">Connect to the internet to access your saved family trees.</p>');
}
async function confirmDelete(kind, id) {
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
const actions = {
  view(button) { state.view = button.dataset.id; layout(); document.querySelector('h1').setAttribute('tabindex', '-1'); document.querySelector('h1').focus(); },
  menu(button) {
    const open = document.querySelector('.sidebar').classList.toggle('mobile-open');
    button.setAttribute('aria-expanded', String(open));
    syncAds();
  },
  'set-lang'(button) {
    const next = button.dataset.id;
    setLang(next);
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
    location.assign(apiBase() + '/api/auth/google');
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
  async 'privacy-choices'() {
    const AdMob = window.Capacitor?.Plugins?.AdMob;
    if (!AdMob) return;
    try {
      await AdMob.showPrivacyOptionsForm();
      adConsentState.checked = false;
      await ensureAdConsent(AdMob, true);
      syncAds();
    } catch (error) {
      toast(error?.message || 'Unable to open privacy choices right now.');
    }
  },
  'support-form': supportDialog,
  'feature-info'(button) { featureDetailModal(button.dataset.id, button); },
  plans,
  install,
  close: closeDialog,
  search: findMembers,
  trees: treeList,
  'new-tree'() {
    if (isDraft()) return treeForm(false);
    if (state.user && state.trees.length >= treeLimit()) {
      const cap = treeLimit();
      plans();
      toast('Your ' + (state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan') + ' allows up to ' + cap + (cap === 1 ? ' family tree.' : ' family trees.') + ' Upgrade to create more.');
      return;
    }
    treeForm(false);
  },
  'rename-tree'() { treeForm(true); },
  'tree-options'() {
    const owner = isTreeOwner();
    const editable = canEditTree();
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
    if (state.user && (mode === 'fan' || mode === 'map') && !isAdFree()) {
      plans();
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
  suggestions: suggestionsModal,
  'pick-me-prompt'() {
    const members = state.tree?.members || [];
    if (!members.length) return;
    modal('Who are you in this tree?', '<p class="modal-intro">Choose your profile so every card shows your exact relationship.</p><div class="modal-list">' +
      members.map(m => '<button type="button" class="person-row" data-action="set-me" data-id="' + esc(m.id) + '">' + avatar(m, 'small') +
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
    const a = memberMap().get(aId);
    const b = memberMap().get(bId);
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
    suggestionsModal();
    toast(a.name + ' & ' + b.name + ' linked as spouses.');
  },
  async 'milestone-card'(button) { await milestoneCardModal(button.dataset.id); },
  async 'share-wa-card'(button) {
    const headline = button.dataset.id || 'Aalayam Family Milestone';
    const text = headline + '\n\nBuilt with Aalayam - The family tree\nDownload on Google Play: ' + PLAY_STORE_URL + '\nWeb: https://aalayam.midhunmoorthiyedam.in';
    if (lastMilestonePngBlob && navigator.canShare) {
      try {
        const file = new File([lastMilestonePngBlob], 'aalayam-milestone.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Aalayam - The family tree', text });
          return;
        }
      } catch {}
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  },
  async 'poster-download'() {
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
  },
  async 'poster-print'() {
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
  },
  async 'poster-share'() {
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
  },
  'manage-collabs': collaboratorsModal,
  'review-claims': claimsReviewModal,
  'merge-tree': mergeTreeModal,
  async 'copy-text'(button) {
    await navigator.clipboard?.writeText(button.dataset.id || '').catch(() => {});
    toast('Copied to clipboard.');
  },
  async 'revoke-invite'(button) {
    await api('/api/trees/' + state.tree.id + '/invites/' + encodeURIComponent(button.dataset.id), 'DELETE');
    collaboratorsModal();
    toast('Invite link revoked.');
  },
  async 'remove-collab'(button) {
    await api('/api/trees/' + state.tree.id + '/collaborators/' + encodeURIComponent(button.dataset.id), 'DELETE');
    collaboratorsModal();
    toast('Collaborator removed.');
  },
  async 'claim-link'(button) {
    await inviteToUpdateModal(button.dataset.id);
  },
  async 'create-claim-link'(button) {
    const memberId = button.dataset.id;
    const days = Number(dialog.querySelector('#claim-expiry-sel')?.value || 14);
    await api('/api/members/' + encodeURIComponent(memberId) + '/claim-link', 'POST', { expiresInDays: days });
    await inviteToUpdateModal(memberId);
    toast('Update link created.');
  },
  async 'revoke-claim-link'(button) {
    const [memberId, token] = String(button.dataset.id || '').split(':');
    await api('/api/trees/' + encodeURIComponent(state.tree.id) + '/claim-links/' + encodeURIComponent(token), 'DELETE');
    await inviteToUpdateModal(memberId);
    toast('Update link revoked.');
  },
  async 'manage-links'() {
    await manageActiveLinksModal();
  },
  async 'revoke-share-from-links'() {
    await api('/api/trees/' + state.tree.id + '/share', 'DELETE');
    state.tree.shareToken = null;
    state.tree.shareExpires = null;
    await manageActiveLinksModal();
    toast('Share link revoked.');
  },
  async 'revoke-invite-from-links'(button) {
    await api('/api/trees/' + state.tree.id + '/invites/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await manageActiveLinksModal();
    toast('Invite link revoked.');
  },
  async 'revoke-claim-from-links'(button) {
    await api('/api/trees/' + state.tree.id + '/claim-links/' + encodeURIComponent(button.dataset.id), 'DELETE');
    await manageActiveLinksModal();
    toast('Update link revoked.');
  },
  async 'approve-claim'(button) {
    await api('/api/claims/' + button.dataset.id + '/resolve', 'POST', { action: 'approve' });
    await loadTree(state.tree.id);
    claimsReviewModal();
    toast('Profile update published.');
  },
  async 'reject-claim'(button) {
    await api('/api/claims/' + button.dataset.id + '/resolve', 'POST', { action: 'reject' });
    await loadTree(state.tree.id);
    claimsReviewModal();
    toast('Update dismissed.');
  },
  'view-memory'(button) {
    const [memberId, memId] = button.dataset.id.split(':');
    const member = memberMap().get(memberId);
    const mem = member?.memories?.find(m => m.id === memId);
    if (!mem) return;
    modal(member.name + (mem.year ? ' · ' + mem.year : ''), '<img class="photo-large" src="' + esc(mediaUrl(mem.url)) + '" alt="' + esc(mem.caption || member.name) + '">' +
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
  'cancel-voice-preview'(button) {
    recordedAudioBlob = null;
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
    if (activeRecorder && activeRecorder.state === 'recording') {
      activeRecorder.stop();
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
    recordedAudioBlob = null;
    recordStart = Date.now();
    activeRecorder = new MediaRecorder(stream);
    activeRecorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
    activeRecorder.onstop = () => {
      clearInterval(recordTimer);
      recordTimer = null;
      stream.getTracks().forEach(t => t.stop());
      const mime = activeRecorder?.mimeType || chunks[0]?.type || 'audio/webm';
      recordedAudioBlob = new Blob(chunks, { type: mime });
      const dur = Math.max(1, Math.round((Date.now() - recordStart) / 1000));
      recordedAudioBlob._durationSec = dur;
      if (previewEl) {
        if (previewEl.dataset.blobUrl) URL.revokeObjectURL(previewEl.dataset.blobUrl);
        const u = URL.createObjectURL(recordedAudioBlob);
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
    activeRecorder.start();
    button.querySelector('span').textContent = 'Stop recording';
    if (saveBtn) saveBtn.hidden = true;
    if (cancelBtn) cancelBtn.hidden = true;
    recordTimer = setInterval(() => {
      const sec = Math.floor((Date.now() - recordStart) / 1000);
      if (statusEl) statusEl.textContent = 'Recording… ' + sec + 's / 60s';
      if (sec >= 60 && activeRecorder?.state === 'recording') activeRecorder.stop();
    }, 500);
  },
  async 'save-recorded-voice'(button) {
    const memberId = button.dataset.id;
    if (!recordedAudioBlob) { toast('Record or choose an audio file first.'); return; }
    if (recordedAudioBlob.size > 2 * 1024 * 1024) { toast('Audio clip exceeds 2 MB limit.'); return; }
    const rawTitle = (dialog.querySelector('#voice-title-input')?.value || '').trim() || 'Voice story';
    const lang = (dialog.querySelector('#voice-lang-sel')?.value || '').trim();
    const title = (lang && !rawTitle.includes('[' + lang + ']')) ? (rawTitle + ' [' + lang + ']').slice(0, 120) : rawTitle;
    const transcript = (dialog.querySelector('#voice-transcript-input')?.value || '').trim().slice(0, 2000);
    const dur = Math.max(0, Math.round(recordedAudioBlob._durationSec || 0));
    const uploadMime = inferAudioMime(recordedAudioBlob);
    const uploadBody = recordedAudioBlob.type === uploadMime ? recordedAudioBlob : new Blob([recordedAudioBlob], { type: uploadMime });
    await api('/api/members/' + memberId + '/voices?title=' + encodeURIComponent(title) + '&duration=' + dur + '&transcript=' + encodeURIComponent(transcript), 'POST', uploadBody);
    recordedAudioBlob = null;
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Voice story saved!');
  },
  'find-relation': findRelationModal,
  'print-tree': printTreePoster,
  milestones: milestonesModal,
  'share-tree': shareTreeModal,
  async 'generate-share'() {
    const days = Number(dialog.querySelector('#share-expiry-sel')?.value ?? 30);
    const { shareToken, shareExpires } = await api('/api/trees/' + state.tree.id + '/share', 'POST', { expiresInDays: days });
    state.tree.shareToken = shareToken;
    state.tree.shareExpires = shareExpires || null;
    shareTreeModal();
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
    shareTreeModal();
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
    if (!activeRelPreset) return;
    memberForm('', { ...activeRelPreset, mode: button.dataset.mode || 'create' });
  },
  'insert-source'(button) {
    if (!activeRelPreset) return;
    const insertAnchorId = dialog.querySelector('[name="insertAnchorId"]')?.value || activeRelPreset.insertAnchorId;
    memberForm('', { ...activeRelPreset, mode: 'insert', insertSource: button.dataset.source || 'new', insertAnchorId });
  },
  'quick-relative'(button, forcedKind) {
    const id = button.dataset.id;
    const member = memberMap().get(id);
    const kind = forcedKind || button.dataset.kind || 'child';
    if (!member) return;
    if (isDraft() && (state.tree?.members?.length || 0) >= DRAFT_MEMBER_LIMIT) {
      return showDraftLimitGate();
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
  edit(button) { memberForm(button.dataset.id); },
  'clear-picked-photo'(button) {
    const picker = button.closest('.form-photo-picker');
    const fileInput = picker?.querySelector('input[type="file"]');
    const preview = picker?.querySelector('.form-photo-preview');
    const status = picker?.querySelector('.form-photo-status');
    if (fileInput) {
      croppedPhotoMap.delete(fileInput);
      fileInput.value = '';
    }
    if (preview) preview.innerHTML = preview.dataset.default ? esc(preview.dataset.default) : icon('photos', 24);
    if (status) status.textContent = 'Optional · JPG, PNG, or WebP · Max 2 MB';
    button.hidden = true;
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
    playRestoreRan = false;
    try { await api('/api/auth/logout', 'POST'); }
    finally {
      setNativeSessionToken('');
      localStorage.removeItem('kinfolk_has_session');
    }
    dialog.close();
    await loadAccount();
    toast('Signed out.');
  },
  async 'checkout-pack'() { await startCheckout('pack'); },
  async checkout() { await startCheckout('premium'); },
  async 'restore-purchases'() { await restorePlayPurchases(false); },
  async portal() { location.assign((await api('/api/billing/portal', 'POST')).url); }
};
async function loadPlayProducts(force = false) {
  if (!isAndroidPlayBilling()) return null;
  if (!force && playProductsCache) return playProductsCache;
  if (playProductsPromise) return playProductsPromise;
  const PlayBilling = window.Capacitor?.Plugins?.PlayBilling;
  playProductsPromise = PlayBilling.queryProducts({
    packProductId: state.playBilling?.packProductId || 'aalayam_heritage_pack',
    premiumProductId: state.playBilling?.premiumProductId || 'aalayam_premium'
  }).then(res => {
    if (res && (res.pack || res.premium)) playProductsCache = res;
    return playProductsCache;
  }).catch(err => {
    console.warn('PlayBilling queryProducts:', err?.message || err);
    return null;
  }).finally(() => {
    playProductsPromise = null;
  });
  return playProductsPromise;
}
async function restorePlayPurchases(silent = false) {
  if (!isAndroidPlayBilling() || !state.user) return false;
  if (!state.playBilling?.enabled) {
    if (!silent) toast('Google Play Billing is not configured on the server yet.');
    return false;
  }
  const PlayBilling = window.Capacitor?.Plugins?.PlayBilling;
  try {
    const res = await PlayBilling.queryPurchases();
    const purchased = (res?.purchases || []).filter(p => p.purchaseState === 1 && p.purchaseToken);
    if (!purchased.length) {
      if (!silent) toast('No active Google Play purchases found for this Google account.');
      return false;
    }
    const result = await api('/api/play/restore', 'POST', { purchases: purchased }, silent ? { silent: true } : {});
    for (const p of purchased) {
      if (!p.isAcknowledged) {
        await PlayBilling.acknowledgePurchase({ purchaseToken: p.purchaseToken }).catch(() => {});
      }
    }
    if (result?.restored?.length) {
      await loadAccount();
      if (dialog.open && dialog.querySelector('.pricing-modal')) plans();
      if (!silent) toast('Google Play purchases restored.');
      return true;
    }
    if (!silent) toast('Your Google Play purchases are already up to date.');
    return false;
  } catch (error) {
    if (!silent) toast(error?.message || 'Could not restore Google Play purchases.');
    return false;
  }
}
function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Razorpay checkout.'));
    document.head.appendChild(script);
  });
}
async function startCheckout(tier) {
  if (isAndroidPlayBilling()) {
    if (!state.user) { authDialog(state.emailEnabled ? 'otp' : 'login'); return; }
    if (!state.playBilling?.enabled) {
      toast('Google Play Billing is being configured for this environment.');
      return;
    }
    const PlayBilling = window.Capacitor?.Plugins?.PlayBilling;
    const products = await loadPlayProducts();
    const product = tier === 'pack' ? products?.pack : products?.premium;
    const productId = product?.productId || (tier === 'pack' ? (state.playBilling?.packProductId || 'aalayam_heritage_pack') : (state.playBilling?.premiumProductId || 'aalayam_premium'));
    const productType = tier === 'pack' ? 'inapp' : 'subs';
    try {
      const res = await PlayBilling.purchase({
        productId,
        productType,
        offerToken: product?.offerToken || '',
        accountId: state.user.id
      });
      const purchases = res?.purchases || [];
      const match = purchases.find(p => p.productId === productId) || purchases[0];
      if (!match) {
        await restorePlayPurchases(false);
        return;
      }
      if (match.purchaseState === 2) {
        toast('Google Play payment is pending confirmation. Your plan will activate once completed.');
        return;
      }
      if (match.purchaseState !== 1 || !match.purchaseToken) {
        toast('Google Play purchase was not completed.');
        return;
      }
      const verified = await api('/api/play/verify', 'POST', {
        tier,
        productId: match.productId || productId,
        purchaseToken: match.purchaseToken
      });
      if (verified?.pending) {
        toast('Google Play payment is pending confirmation.');
        return;
      }
      if (!match.isAcknowledged) {
        await PlayBilling.acknowledgePurchase({ purchaseToken: match.purchaseToken }).catch(() => {});
      }
      await loadAccount();
      showPlanSuccess(tier);
    } catch (error) {
      const code = String(error?.code || '');
      const msg = String(error?.message || '');
      if (code === 'USER_CANCELED' || /cancel/i.test(msg)) {
        toast('Purchase cancelled.');
        return;
      }
      if (code === '7' || /already owned/i.test(msg)) {
        await restorePlayPurchases(false);
        return;
      }
      toast(msg || 'Google Play purchase failed.');
    }
    return;
  }
  if (isNativeApp()) {
    toast('In-app purchases are not enabled on this platform.');
    return;
  }
  const data = await api('/api/billing/checkout', 'POST', { tier });
  if (data.provider === 'razorpay') {
    await loadRazorpayScript();
    if (dialog.open) dialog.close();
    const rzp = new window.Razorpay({
      key: data.keyId,
      name: 'Aalayam - The family tree',
      description: tier === 'pack' ? 'Heritage Pack · One-time ₹99' : 'Premium · ₹99 / month',
      ...(data.orderId ? { order_id: data.orderId, amount: data.amount, currency: data.currency } : { subscription_id: data.subscriptionId }),
      prefill: data.prefill || {},
      theme: { color: '#326148' },
      modal: {
        ondismiss: () => toast('Payment cancelled.')
      },
      handler: async response => {
        try {
          await api('/api/razorpay/verify', 'POST', { tier, ...response });
          await loadAccount();
          showPlanSuccess(tier);
        } catch (err) {
          toast(err.message);
        }
      }
    });
    rzp.on('payment.failed', res => toast(res?.error?.description || 'Payment failed. Please try again.'));
    rzp.open();
    return;
  }
  if (data.url) location.assign(data.url);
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
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const croppedPhotoMap = new WeakMap();

async function openPhotoCropper(file, opts = {}) {
  const cropTitle = opts.title || 'Adjust profile photo';
  const cropIntro = opts.intro || 'Drag the photo and use the slider to center the face inside the circle.';
  const cropShape = opts.shape === 'square' ? 'square' : 'circle';
  if (file.size > MAX_PHOTO_BYTES) throw new Error(file.name + ' exceeds the 2 MB photo limit.');
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error('Could not open ' + file.name + '. Choose a JPG, PNG, or WebP photo.'); }

  return new Promise(resolve => {
    const cropDlg = document.createElement('dialog');
    cropDlg.className = 'crop-dialog';
    cropDlg.setAttribute('aria-label', cropTitle);
    cropDlg.innerHTML =
      '<header class="modal-head"><h2>' + esc(cropTitle) + '</h2>' +
        '<button type="button" class="icon-button" data-crop-cancel aria-label="Cancel crop">' + icon('close', 18) + '</button></header>' +
      '<div class="modal-body">' +
        '<p class="modal-intro">' + esc(cropIntro) + '</p>' +
        '<div class="crop-stage-wrap"><canvas class="crop-stage" width="280" height="280"></canvas></div>' +
        '<label class="crop-zoom-row"><span>Zoom</span><input type="range" class="crop-zoom-slider" min="1" max="3" step="0.02" value="1"></label>' +
        '<div class="form-actions">' +
          '<button type="button" class="button outline" data-crop-reset>Center</button>' +
          '<button type="button" class="button outline" data-crop-cancel>Cancel</button>' +
          '<button type="button" class="button primary" data-crop-apply>' + icon('check', 16) + '<span>Use photo</span></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cropDlg);

    const canvas = cropDlg.querySelector('.crop-stage');
    const ctx = canvas.getContext('2d');
    const slider = cropDlg.querySelector('.crop-zoom-slider');
    const baseScale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height);
    let zoom = 1;
    let panX = 0;
    let panY = 0;

    const clampPan = () => {
      const sc = baseScale * zoom;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const maxX = Math.max(0, (drawW - canvas.width) / 2);
      const maxY = Math.max(0, (drawH - canvas.height) / 2);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
    };

    const redraw = () => {
      clampPan();
      const sc = baseScale * zoom;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const dx = (canvas.width - drawW) / 2 + panX;
      const dy = (canvas.height - drawH) / 2 + panY;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#111814';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, dx, dy, drawW, drawH);

      // Overlay crop frame preview (circle for profile, rounded square for album memory)
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, canvas.height);
      if (cropShape === 'square') {
        ctx.rect(canvas.width - 14, 14, -(canvas.width - 28), canvas.height - 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
      } else {
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 10, 0, Math.PI * 2, true);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture?.(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, px: panX, py: panY };
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      panX = drag.px + (e.clientX - drag.x);
      panY = drag.py + (e.clientY - drag.y);
      redraw();
    });
    const endDrag = () => { drag = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    slider.addEventListener('input', () => {
      zoom = Number(slider.value) || 1;
      redraw();
    });
    cropDlg.querySelector('[data-crop-reset]')?.addEventListener('click', () => {
      zoom = 1; panX = 0; panY = 0; slider.value = '1'; redraw();
    });

    let settled = false;
    const finish = result => {
      if (settled) return;
      settled = true;
      try { bitmap.close(); } catch {}
      if (cropDlg.open) cropDlg.close();
      cropDlg.remove();
      resolve(result);
    };

    cropDlg.querySelectorAll('[data-crop-cancel]').forEach(btn => btn.addEventListener('click', () => finish(null)));
    cropDlg.addEventListener('cancel', e => { e.preventDefault(); finish(null); });
    cropDlg.querySelector('[data-crop-apply]')?.addEventListener('click', async () => {
      const out = document.createElement('canvas');
      out.width = 800;
      out.height = 800;
      const octx = out.getContext('2d', { alpha: false });
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, out.width, out.height);
      const factor = out.width / canvas.width;
      const sc = baseScale * zoom * factor;
      const drawW = bitmap.width * sc;
      const drawH = bitmap.height * sc;
      const dx = (out.width - drawW) / 2 + panX * factor;
      const dy = (out.height - drawH) / 2 + panY * factor;
      octx.drawImage(bitmap, dx, dy, drawW, drawH);
      let blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.88));
      if (blob && blob.size > MAX_PHOTO_BYTES) blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.72));
      if (!blob) { finish(null); return; }
      const croppedFile = new File([blob], (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
      finish(croppedFile);
    });

    cropDlg.showModal();
    redraw();
  });
}

async function jpeg(file) {
  if (file.size > MAX_PHOTO_BYTES) throw new Error(file.name + ' exceeds the 2 MB photo limit.');
  if (file.type === 'image/jpeg' && file.size <= 900_000 && /cropped/i.test(file.name || '')) return file;
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error('Could not open ' + file.name + '. Choose a JPEG, PNG or WebP photo.'); }
  try {
    const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let image = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .87));
    if (image && image.size > MAX_PHOTO_BYTES) {
      image = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .7));
    }
    if (!image) throw new Error('Could not prepare the photo.');
    if (image.size > MAX_PHOTO_BYTES) throw new Error('Photo must be 2 MB or smaller.');
    return image;
  } finally { bitmap.close(); }
}
async function submit(type, id, input, message) {
  if (type === 'auth-otp-name') {
    const name = String(input.name || '').trim();
    if (!name) throw new Error('Enter your name.');
    state.otpPending = { ...(state.otpPending || {}), name: name.slice(0, 100), signup: true };
    authDialog('otp-email');
    return;
  }
  if (type.startsWith('auth-')) {
    const mode = type.slice(5);
    const result = await api('/api/auth/' + mode, 'POST', { ...input, token: id });
    if (mode === 'otp-send') {
      state.otpPending = {
        email: result.email || input.email,
        name: input.name || '',
        signup: Boolean(state.otpPending?.signup),
        cooldownUntil: Date.now() + (result.cooldownSeconds || 45) * 1000
      };
      authDialog('otp-verify');
      toast(result.message || 'Verification code sent.');
    } else if (result.user) {
      localStorage.setItem('kinfolk_has_session', '1');
      if (result.sessionToken) setNativeSessionToken(result.sessionToken);
      state.otpPending = null;
      clearInterval(otpCountdownTimer);
      otpCountdownTimer = null;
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
    const res = await api('/api/beta-signup', 'POST', input);
    const betaForm = dialog.querySelector('form[data-form="beta-signup"]');
    betaForm?.reset();
    message.classList.add('is-success');
    message.textContent = res.message || 'You’re on the Android beta list!';
    toast('Beta request submitted!');
    return;
  }
  if (type === 'support') {
    await api('/api/support', 'POST', input);
    const supportForm = dialog.querySelector('form[data-form="support"]');
    supportForm?.reset();
    message.classList.add('is-success');
    message.textContent = 'Message sent! Thank you for reaching out.';
    toast('Support message sent.');
    return;
  }
  if (type === 'server-url') {
    const url = (input.apiBase || '').trim().replace(/\/+$/, '');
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
      draft.name = (input.name || '').trim().slice(0, 100) || 'My Family Tree';
      saveDraft(draft);
      state.tree = draft;
      dialog.close();
      layout();
      toast('Tree renamed.');
      return;
    }
    const tree = await api('/api/trees' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', input);
    dialog.close();
    await loadAccount(tree.id);
    toast(id ? 'Tree renamed.' : 'Family tree created.');
    if (!id) memberForm('');
    return;
  }
  if (type === 'link-relative') {
    const kind = String(input.kind || '');
    const anchorId = id;
    const targetId = String(input.targetId || '');
    const linkSpouseWithParentId = String(input.linkSpouseWithParentId || '') || null;
    let replaceParentId = null;
    let insertAnchorMemberId = anchorId;
    let insertMiddleId = targetId;
    if (kind === 'insert-between') {
      const dir = String(input.insertDirection || 'parent');
      const selectedAnchor = String(input.insertAnchorId || '');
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
    const insertDirection = String(input.insertDirection || '');
    const insertTargetId = String(input.insertTargetId || '');
    const insertAnchorId = String(input.insertAnchorId || '');
    const insertBetween = insertDirection && insertTargetId && insertAnchorId
      ? (insertDirection === 'parent' ? { parentId: insertAnchorId, childId: insertTargetId } : { parentId: insertTargetId, childId: insertAnchorId })
      : null;
    const rawChildIds = Array.isArray(input.childIds) ? input.childIds : [];
    const hasChildIdsField = Boolean(input.hasChildIdsField);
    const linkSpouseWithParentId = String(input.linkSpouseWithParentId || '') || '';
    if (isDraft()) {
      const draft = loadDraft();
      if (!id && draft.members.length >= DRAFT_MEMBER_LIMIT) {
        dialog.close();
        showDraftLimitGate();
        return;
      }
      const name = String(input.name || '').trim();
      if (!name) throw new Error('Enter a name.');
      const birth = String(input.birth || '').trim();
      const death = String(input.death || '').trim();
      if (birth && death && birth > death) throw new Error('The death date must come after the birth date.');
      let parentId = input.parentId || (insertBetween ? insertBetween.parentId : null) || null;
      let otherParentId = input.otherParentId || null;
      const spouseId = input.spouseId || null;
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
        address: String(input.address || '').trim().slice(0, 500),
        note: String(input.note || '').trim().slice(0, 3000),
        houseName: String(input.houseName || '').trim().slice(0, 120),
        anniversary: String(input.anniversary || '').trim(),
        nakshatra: String(input.nakshatra || '').trim().slice(0, 60),
        occupation: String(input.occupation || '').trim().slice(0, 100),
        phone: String(input.phone || '').trim().slice(0, 40),
        parentId,
        otherParentId,
        spouseId,
        gender: String(input.gender || '').toLowerCase(),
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
      const combinedChildren = [...new Set([...(input.linkChildId ? [input.linkChildId] : []), ...rawChildIds])]
        .filter(cid => cid && cid !== insertBetween?.childId);
      if (id ? hasChildIdsField : combinedChildren.length) {
        draftSyncChildren(draft.members, savedId, combinedChildren, [parentId, otherParentId, spouseId].filter(Boolean), Boolean(id));
      }
      saveDraft(draft);
      state.tree = loadDraft();
      if (parentId) state.open.add(parentId);
      if (otherParentId) state.open.add(otherParentId);
      if (insertBetween) { state.open.add(insertBetween.parentId); state.open.add(savedId); }
      if (input.linkChildId || combinedChildren.length) state.open.add(savedId);
      dialog.close();
      reveal(savedId);
      toast(id ? 'Member updated.' : draft.members.length === 1 ? 'Added! Tap their card to add parents, spouse, or children.' : 'Member added.');
      return;
    }
    const treeId = state.tree.id;
    const { photo, hasChildIdsField: _omitFlag, insertDirection: _d, insertTargetId: _t, insertAnchorId: _a, ...memberInput } = input;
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
        await api('/api/members/' + savedId + '/photos', 'POST', await jpeg(photoFile));
      }
    }
    if (insertBetween) { state.open.add(insertBetween.parentId); state.open.add(savedId); }
    if (input.linkChildId || rawChildIds.length) state.open.add(savedId);
    dialog.close();
    await loadTree(treeId);
    reveal(savedId);
    if (photoSkipped) {
      plans();
      toast('Member saved, but your plan photo limit (' + (state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos) + ') is full.');
    } else {
      toast(photoFile ? (id ? 'Member & photo updated.' : 'Member & photo added.') : (id ? 'Member updated.' : 'Member added.'));
    }
    if (!id) maybeShowInterstitial();
    return;
  }
  if (type === 'upload') {
    const inputEl = dialog.querySelector('form[data-form="upload"] input[name="photos"]');
    const file = (inputEl && croppedPhotoMap.get(inputEl)) || input.photos?.[0];
    if (!file) return;
    const member = memberMap().get(id);
    const membersWithPhoto = (state.tree?.members || []).filter(m => m.photos?.length && m.id !== id).length;
    const photoCap = state.user.plan === 'premium' ? Infinity : state.user.plan === 'pack' ? (state.limits.packPhotos || 50) : state.limits.photos;
    if (membersWithPhoto >= photoCap) {
      plans();
      throw new Error('Your ' + (state.user.plan === 'pack' ? 'Heritage Pack' : 'Free plan') + ' allows profile photos for up to ' + photoCap + ' members per tree. Upgrade your plan to add more.');
    }
    message.textContent = 'Uploading profile photo…';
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
    playRestoreRan = false;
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
    const rawFile = input.photo instanceof File && input.photo.size > 0 ? input.photo : null;
    const file = (memInputEl && croppedPhotoMap.get(memInputEl)) || rawFile;
    if (!file) throw new Error('Choose a photo to add.');
    message.textContent = 'Uploading memory…';
    const qs = 'caption=' + encodeURIComponent(String(input.caption || '').trim()) + '&year=' + encodeURIComponent(String(input.year || '').trim());
    await api('/api/members/' + id + '/memories?' + qs, 'POST', await jpeg(file));
    await loadTree(state.tree.id);
    memberDialog(id);
    toast('Added to memory album.');
  } else if (type === 'edit-voice') {
    const [memberId, voiceId] = id.split(':');
    const rawTitle = String(input.title || '').trim() || 'Voice story';
    const lang = String(input.lang || '').trim();
    const title = (lang && !rawTitle.includes('[' + lang + ']')) ? (rawTitle + ' [' + lang + ']').slice(0, 120) : rawTitle.slice(0, 120);
    const transcript = String(input.transcript || '').trim().slice(0, 2000);
    await api('/api/voices/' + encodeURIComponent(voiceId), 'PATCH', { title, transcript });
    await loadTree(state.tree.id);
    memberDialog(memberId);
    toast('Voice story updated.');
  } else if (type === 'add-tribute') {
    await api('/api/members/' + id + '/tributes', 'POST', { message: input.message });
    await loadTree(state.tree.id);
    memberDialog(id);
    toast('Tribute posted.');
  } else if (type === 'create-invite') {
    await api('/api/trees/' + id + '/invites', 'POST', input);
    await collaboratorsModal();
    toast('Invite link created.');
  } else if (type === 'merge-tree') {
    await api('/api/trees/' + id + '/merge', 'POST', input);
    dialog.close();
    await loadTree(id, true);
    toast('Trees merged successfully!');
  } else if (type === 'claim-submit') {
    const { photo, ...rest } = input;
    const claimInputEl = dialog.querySelector('form[data-form="claim-submit"] input[name="photo"]');
    const chosenPhoto = (claimInputEl && croppedPhotoMap.get(claimInputEl)) || (photo instanceof File && photo.size > 0 ? photo : null);
    let photoBase64 = '';
    if (chosenPhoto) {
      message.textContent = 'Preparing photo…';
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
  if (button.disabled) return;
  message.classList.remove('is-success');
  message.textContent = '';
  const origHtml = button.innerHTML;
  button.disabled = true;
  button.textContent = type === 'support' || type === 'auth-otp-send' || type === 'beta-signup' ? 'Sending…' : type === 'auth-otp-verify' ? 'Verifying…' : 'Saving…';
  try { await submit(type, id, inputData, message); }
  catch (error) {
    if (message.isConnected) message.textContent = error.message;
    else toast(error.message);
  } finally {
    if (button.isConnected) { button.disabled = false; button.innerHTML = origHtml; }
  }
});
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; });
window.addEventListener('appinstalled', () => { installPrompt = null; toast('Aalayam installed.'); });
window.addEventListener('online', () => { layout(); toast('Back online.'); });
window.addEventListener('offline', () => { layout(); toast('You’re offline. Connect to make changes.'); });

async function routeLink() {
  const value = location.hash.slice(1);
  const cleanUrl = () => location.pathname + location.search;
  if (value === 'google-unavailable') { history.replaceState(null, '', cleanUrl()); toast('Google sign-in is not configured in .env yet.'); return; }
  if (value === 'google-error') { history.replaceState(null, '', cleanUrl()); toast('Google sign-in could not be completed. Please try again.'); return; }
  if (value.startsWith('share=')) {
    const shareToken = value.slice(6).trim();
    const hadPriorTree = Boolean(state.tree || app.querySelector('.tree-panel'));
    if (dialog.open) dialog.close();
    // Immediately wipe any loaded workspace or shared tree from memory and DOM so invalid tokens never expose family data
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
    if (invToken) await inviteLandingModal(invToken);
    return;
  }
  if (value.startsWith('claim=')) {
    const claimToken = value.slice(6);
    history.replaceState(null, '', cleanUrl());
    if (claimToken) await claimLandingModal(claimToken);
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
    plans();
    if (value === 'billing-success') {
      toast('Checkout completed. Checking your subscription…');
      for (let attempt = 0; attempt < 8 && state.user?.plan !== 'premium'; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 1400));
        const result = await api('/api/session');
        if (result.user?.plan === 'premium') {
          state.user = result.user;
          layout();
          if (dialog.open) plans();
          toast('Your Premium plan is active.');
          return;
        }
      }
    }
  }
}
async function start() {
  try {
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
function applyTheme(next, persist = true) {
  const theme = next === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  if (persist) localStorage.setItem('kinfolk_theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070b09' : '#f7f8f3');
  window.Capacitor?.Plugins?.SystemBars?.setStyle?.({ style: theme === 'dark' ? 'DARK' : 'LIGHT' }).catch(() => {});
}
(() => {
  const saved = localStorage.getItem('kinfolk_theme');
  const initial = saved === 'dark' || saved === 'light'
    ? saved
    : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial, false);
})();

function closeSelects(except = null) {
  document.querySelectorAll('.ui-select.open, .ui-date.open').forEach(el => {
    if (el === except) return;
    el.classList.remove('open');
    el.querySelector('.ui-select-trigger, .ui-date-trigger')?.setAttribute('aria-expanded', 'false');
    const menu = el.querySelector('.ui-select-menu, .ui-date-menu');
    if (menu) menu.hidden = true;
  });
}
const DATE_WHEEL_MIN_YEAR = 1800;
const DATE_WHEEL_MAX_YEAR = 2100;
const DATE_WHEEL_ITEM_H = 38;
const shortMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
let dateWheelUid = 0;
function daysInUtcMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}
function buildIsoDate(year, month, day) {
  return String(year).padStart(4, '0') + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}
function setUiDateInput(wrap, iso) {
  const hidden = wrap.querySelector('input[type="hidden"]');
  const trig = wrap.querySelector('.ui-date-trigger');
  if (hidden) hidden.value = iso;
  if (trig) {
    trig.classList.toggle('empty-val', !iso);
    const span = trig.querySelector('span');
    if (span) span.textContent = iso ? formatDate(iso) : t('selectDate');
  }
}
function getWheelItemHeight(col) {
  return col?.querySelector('.ui-date-opt')?.offsetHeight || DATE_WHEEL_ITEM_H;
}
function scrollWheelTo(col, idx, smooth = true) {
  if (!col) return;
  const top = Math.max(0, idx) * getWheelItemHeight(col);
  if (typeof col.scrollTo === 'function') {
    col.scrollTo({ top, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
  } else {
    col.scrollTop = top;
  }
}
function buildDayOptionsMarkup(maxDays, activeDay, uid) {
  let html = '';
  for (let d = 1; d <= maxDays; d++) {
    const sel = d === activeDay;
    html += '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-d-' + d +
      '" role="option" tabindex="-1" data-val="' + d + '" aria-selected="' + sel + '">' + String(d).padStart(2, '0') + '</button>';
  }
  return html;
}
function updateWheelColumnActive(col, activeVal) {
  if (!col) return;
  let activeId = '';
  col.querySelectorAll('.ui-date-opt').forEach(opt => {
    const isSel = Number(opt.dataset.val) === activeVal;
    opt.classList.toggle('active', isSel);
    opt.setAttribute('aria-selected', String(isSel));
    if (isSel) activeId = opt.id;
  });
  if (activeId) col.setAttribute('aria-activedescendant', activeId);
}
function syncDateWheelState(wrap, commit = true) {
  const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(wrap.dataset.year) || DATE_WHEEL_MIN_YEAR));
  const m = Math.min(11, Math.max(0, Number(wrap.dataset.month) || 0));
  const maxD = daysInUtcMonth(y, m);
  const prefDay = Math.min(31, Math.max(1, Number(wrap.dataset.prefDay || wrap.dataset.day) || 1));
  const d = Math.min(prefDay, maxD);
  wrap.dataset.year = String(y);
  wrap.dataset.month = String(m);
  wrap.dataset.day = String(d);
  const menu = wrap.querySelector('.ui-date-menu');
  const yearCol = menu?.querySelector('[data-wheel="year"]');
  const monthCol = menu?.querySelector('[data-wheel="month"]');
  const dayCol = menu?.querySelector('[data-wheel="day"]');
  if (dayCol) {
    const currentDayOpts = dayCol.querySelectorAll('.ui-date-opt').length;
    if (currentDayOpts !== maxD) {
      const uid = wrap.dataset.uid || 'dw';
      wrap._dayLock = true;
      dayCol.innerHTML = buildDayOptionsMarkup(maxD, d, uid);
      dayCol.scrollTop = (d - 1) * getWheelItemHeight(dayCol);
      requestAnimationFrame(() => { wrap._dayLock = false; });
    }
  }
  updateWheelColumnActive(yearCol, y);
  updateWheelColumnActive(monthCol, m);
  updateWheelColumnActive(dayCol, d);
  const iso = buildIsoDate(y, m, d);
  const preview = menu?.querySelector('.ui-date-preview');
  if (preview) preview.textContent = formatDate(iso);
  const yearJump = menu?.querySelector('.ui-date-year-jump');
  if (yearJump && document.activeElement !== yearJump) yearJump.value = String(y);
  const typedInput = menu?.querySelector('.ui-date-typed');
  if (typedInput && document.activeElement !== typedInput) typedInput.value = toDmyDisplay(iso);
  if (commit) {
    wrap.dataset.dirty = '1';
    setUiDateInput(wrap, iso);
  }
}
function attachWheelScroll(wrap, col) {
  if (!col) return;
  col.addEventListener('scroll', () => {
    if (wrap._wheelInit) return;
    const wheel = col.dataset.wheel;
    if (wheel === 'day' && wrap._dayLock) return;
    const opts = col.querySelectorAll('.ui-date-opt');
    if (!opts.length) return;
    const itemH = getWheelItemHeight(col);
    const idx = Math.min(opts.length - 1, Math.max(0, Math.round(col.scrollTop / itemH)));
    const val = Number(opts[idx].dataset.val);
    if (wheel === 'year') {
      if (Number(wrap.dataset.year) === val) return;
      wrap.dataset.year = String(val);
    } else if (wheel === 'month') {
      if (Number(wrap.dataset.month) === val) return;
      wrap.dataset.month = String(val);
    } else if (wheel === 'day') {
      if (Number(wrap.dataset.day) === val && Number(wrap.dataset.prefDay) === val) return;
      wrap.dataset.prefDay = String(val);
      wrap.dataset.day = String(val);
    }
    syncDateWheelState(wrap, true);
  }, { passive: true });
}
function parseTypedDate(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^\d{4}$/.test(s)) {
    const y = Number(s);
    if (y >= DATE_WHEEL_MIN_YEAR && y <= DATE_WHEEL_MAX_YEAR) return { iso: s, year: y, yearOnly: true };
    return null;
  }
  let y, mo, d;
  let m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
  if (m) {
    d = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
  } else {
    m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/);
    if (m) { y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]); }
  }
  if (!y || y < DATE_WHEEL_MIN_YEAR || y > DATE_WHEEL_MAX_YEAR || mo < 1 || mo > 12) return null;
  const maxD = daysInUtcMonth(y, mo - 1);
  if (d < 1 || d > maxD) return null;
  return { iso: buildIsoDate(y, mo - 1, d), year: y, month: mo - 1, day: d, yearOnly: false };
}
function toDmyDisplay(iso) {
  if (!iso) return '';
  if (/^\d{4}$/.test(iso)) return iso;
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? (m[3] + '/' + m[2] + '/' + m[1]) : iso;
}
function renderCalendar(wrap, year, month, day = 1, hasValue = false, yearOnly = false) {
  const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(year) || new Date().getUTCFullYear()));
  const m = Math.min(11, Math.max(0, Number(month) || 0));
  const maxD = daysInUtcMonth(y, m);
  const d = Math.min(maxD, Math.max(1, Number(day) || 1));
  const uid = wrap.dataset.uid || ('dw' + (++dateWheelUid));
  wrap.dataset.uid = uid;
  wrap.dataset.year = String(y);
  wrap.dataset.month = String(m);
  wrap.dataset.day = String(d);
  wrap.dataset.prefDay = String(d);
  wrap.dataset.dirty = hasValue ? '1' : '';
  const menu = wrap.querySelector('.ui-date-menu');
  let yearOpts = '';
  for (let yr = DATE_WHEEL_MIN_YEAR; yr <= DATE_WHEEL_MAX_YEAR; yr++) {
    const sel = yr === y;
    yearOpts += '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-y-' + yr +
      '" role="option" tabindex="-1" data-val="' + yr + '" aria-selected="' + sel + '">' + yr + '</button>';
  }
  const monthOpts = shortMonthNames.map((label, idx) => {
    const sel = idx === m;
    return '<button type="button" class="ui-date-opt' + (sel ? ' active' : '') + '" id="' + uid + '-m-' + idx +
      '" role="option" tabindex="-1" data-val="' + idx + '" aria-selected="' + sel + '">' + label + '</button>';
  }).join('');
  const dayOpts = buildDayOptionsMarkup(maxD, d, uid);
  const iso = yearOnly ? String(y) : buildIsoDate(y, m, d);
  menu.innerHTML =
    '<div class="ui-date-head">' +
      '<span class="ui-date-preview">' + esc(formatDate(iso)) + '</span>' +
      '<label class="ui-date-jump-wrap"><span>' + esc(t('yearLabel')) + '</span>' +
      '<input type="number" class="ui-date-year-jump" value="' + y + '" min="' + DATE_WHEEL_MIN_YEAR + '" max="' + DATE_WHEEL_MAX_YEAR + '" inputmode="numeric" aria-label="' + esc(t('yearLabel')) + '"></label>' +
    '</div>' +
    '<div class="ui-date-typed-row">' +
      '<input type="text" class="ui-date-typed" value="' + esc(hasValue ? toDmyDisplay(iso) : '') + '" placeholder="Type DD/MM/YYYY or YYYY" inputmode="numeric" aria-label="Type date as DD/MM/YYYY or year only">' +
    '</div>' +
    '<div class="ui-date-col-labels" aria-hidden="true"><span>' + esc(t('yearLabel')) + '</span><span>' + esc(t('monthLabel')) + '</span><span>' + esc(t('dayLabel')) + '</span></div>' +
    '<div class="ui-date-wheels">' +
      '<div class="ui-date-highlight" aria-hidden="true"></div>' +
      '<div class="ui-date-col" data-wheel="year" role="listbox" tabindex="0" aria-label="' + esc(t('yearLabel')) + '" aria-activedescendant="' + uid + '-y-' + y + '">' + yearOpts + '</div>' +
      '<div class="ui-date-col" data-wheel="month" role="listbox" tabindex="0" aria-label="' + esc(t('monthLabel')) + '" aria-activedescendant="' + uid + '-m-' + m + '">' + monthOpts + '</div>' +
      '<div class="ui-date-col" data-wheel="day" role="listbox" tabindex="0" aria-label="' + esc(t('dayLabel')) + '" aria-activedescendant="' + uid + '-d-' + d + '">' + dayOpts + '</div>' +
    '</div>' +
    '<div class="ui-date-foot">' +
      '<button type="button" data-cal="today">' + esc(t('today')) + '</button>' +
      '<button type="button" data-cal="year-only" title="Save year only if exact day/month is unknown">Year only</button>' +
      '<button type="button" data-cal="clear">' + esc(t('clear')) + '</button>' +
      '<button type="button" class="ui-date-done" data-cal="done">' + esc(t('dateDone')) + '</button>' +
    '</div>';
  const yearCol = menu.querySelector('[data-wheel="year"]');
  const monthCol = menu.querySelector('[data-wheel="month"]');
  const dayCol = menu.querySelector('[data-wheel="day"]');
  wrap._wheelInit = true;
  scrollWheelTo(yearCol, y - DATE_WHEEL_MIN_YEAR, false);
  scrollWheelTo(monthCol, m, false);
  scrollWheelTo(dayCol, d - 1, false);
  attachWheelScroll(wrap, yearCol);
  attachWheelScroll(wrap, monthCol);
  attachWheelScroll(wrap, dayCol);
  requestAnimationFrame(() => requestAnimationFrame(() => { wrap._wheelInit = false; }));
}
document.addEventListener('click', event => {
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
      if (search) { search.value = ''; menu.querySelectorAll('.ui-select-option').forEach(o => { o.hidden = false; }); search.focus(); }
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
      setLang(hidden.value);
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
      const rect = dateTrigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      menu.classList.toggle('flip-up', window.innerWidth > 760 && spaceBelow < 320 && rect.top > spaceBelow);
      const val = wrap.querySelector('input[type="hidden"]').value;
      const isYearOnly = /^\d{4}$/.test(val);
      const base = val ? new Date((isYearOnly ? val + '-01-01' : val) + 'T00:00:00Z') : new Date();
      renderCalendar(wrap, base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), Boolean(val), isYearOnly);
      menu.querySelector('.ui-date-typed')?.focus({ preventScroll: true });
      if (window.gsap && !reducedMotion()) {
        window.gsap.fromTo(menu, { opacity: 0, y: -6, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    }
    return;
  }
  const calBtn = event.target.closest('[data-cal]');
  if (calBtn) {
    const wrap = calBtn.closest('.ui-date');
    const act = calBtn.dataset.cal;
    const trig = wrap.querySelector('.ui-date-trigger');
    if (act === 'today' || act === 'clear') {
      const iso = act === 'today' ? new Date().toISOString().slice(0, 10) : '';
      setUiDateInput(wrap, iso);
    } else if (act === 'year-only') {
      const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(wrap.dataset.year) || new Date().getUTCFullYear()));
      setUiDateInput(wrap, String(y));
    } else if (act === 'done') {
      const typed = wrap.querySelector('.ui-date-typed')?.value?.trim();
      const parsed = typed ? parseTypedDate(typed) : null;
      if (parsed?.yearOnly) setUiDateInput(wrap, parsed.iso);
      else syncDateWheelState(wrap, true);
    }
    closeSelects();
    trig?.focus({ preventScroll: true });
    return;
  }
  const wheelOpt = event.target.closest('.ui-date-opt');
  if (wheelOpt) {
    const wrap = wheelOpt.closest('.ui-date');
    const col = wheelOpt.closest('.ui-date-col');
    const wheel = col?.dataset.wheel;
    const opts = [...(col?.querySelectorAll('.ui-date-opt') || [])];
    const idx = opts.indexOf(wheelOpt);
    if (idx < 0) return;
    if (wheel === 'year' && wheelOpt.classList.contains('active')) {
      const yearJump = wrap.querySelector('.ui-date-year-jump');
      yearJump?.focus();
      yearJump?.select?.();
      return;
    }
    const val = Number(wheelOpt.dataset.val);
    if (wheel === 'year') wrap.dataset.year = String(val);
    else if (wheel === 'month') wrap.dataset.month = String(val);
    else if (wheel === 'day') { wrap.dataset.prefDay = String(val); wrap.dataset.day = String(val); }
    scrollWheelTo(col, idx, true);
    syncDateWheelState(wrap, true);
    col?.focus({ preventScroll: true });
    return;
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
  if (event.target.classList?.contains('ui-date-typed')) {
    const wrap = event.target.closest('.ui-date');
    const parsed = parseTypedDate(event.target.value);
    if (!parsed) return;
    wrap.dataset.year = String(parsed.year);
    scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), parsed.year - DATE_WHEEL_MIN_YEAR, true);
    if (parsed.yearOnly) {
      const preview = wrap.querySelector('.ui-date-preview');
      if (preview) preview.textContent = parsed.iso + ' (year only)';
      const yearJump = wrap.querySelector('.ui-date-year-jump');
      if (yearJump) yearJump.value = String(parsed.year);
      setUiDateInput(wrap, parsed.iso);
    } else {
      wrap.dataset.month = String(parsed.month);
      wrap.dataset.day = String(parsed.day);
      wrap.dataset.prefDay = String(parsed.day);
      scrollWheelTo(wrap.querySelector('[data-wheel="month"]'), parsed.month, true);
      scrollWheelTo(wrap.querySelector('[data-wheel="day"]'), parsed.day - 1, true);
      syncDateWheelState(wrap, true);
    }
    return;
  }
  if (event.target.classList?.contains('ui-date-year-jump')) {
    const raw = String(event.target.value || '').trim();
    const y = Number(raw);
    if (raw.length === 4 && Number.isInteger(y) && y >= DATE_WHEEL_MIN_YEAR && y <= DATE_WHEEL_MAX_YEAR) {
      const wrap = event.target.closest('.ui-date');
      wrap.dataset.year = String(y);
      scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), y - DATE_WHEEL_MIN_YEAR, true);
      syncDateWheelState(wrap, true);
    }
    return;
  }
  if (event.target.classList?.contains('children-search')) {
    const query = event.target.value.trim().toLowerCase();
    event.target.closest('.children-picker-wrap')?.querySelectorAll('.child-check-row').forEach(row => {
      row.hidden = query ? !row.textContent.toLowerCase().includes(query) : false;
    });
    return;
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
  if (event.target.classList?.contains('ui-date-typed') && event.key === 'Enter') {
    event.preventDefault();
    const wrap = event.target.closest('.ui-date');
    const parsed = parseTypedDate(event.target.value);
    if (!parsed) {
      toast('Enter date as DD/MM/YYYY or a 4-digit year (1800–2100).');
      return;
    }
    if (parsed.yearOnly) setUiDateInput(wrap, parsed.iso);
    else syncDateWheelState(wrap, true);
    const trig = wrap.querySelector('.ui-date-trigger');
    closeSelects();
    trig?.focus({ preventScroll: true });
    return;
  }
  if (event.target.classList?.contains('ui-date-year-jump') && event.key === 'Enter') {
    event.preventDefault();
    const wrap = event.target.closest('.ui-date');
    const y = Math.min(DATE_WHEEL_MAX_YEAR, Math.max(DATE_WHEEL_MIN_YEAR, Number(event.target.value) || Number(wrap.dataset.year)));
    event.target.value = String(y);
    wrap.dataset.year = String(y);
    scrollWheelTo(wrap.querySelector('[data-wheel="year"]'), y - DATE_WHEEL_MIN_YEAR, true);
    syncDateWheelState(wrap, true);
    wrap.querySelector('[data-wheel="month"]')?.focus({ preventScroll: true });
    return;
  }
  const col = event.target.closest?.('.ui-date-col');
  if (!col) return;
  const wrap = col.closest('.ui-date');
  const wheel = col.dataset.wheel;
  const opts = [...col.querySelectorAll('.ui-date-opt')];
  if (!opts.length) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    syncDateWheelState(wrap, true);
    const trig = wrap.querySelector('.ui-date-trigger');
    closeSelects();
    trig?.focus({ preventScroll: true });
    return;
  }
  if (wheel === 'year' && /^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    const yearJump = wrap.querySelector('.ui-date-year-jump');
    if (yearJump) {
      yearJump.value = event.key;
      yearJump.focus();
    }
    return;
  }
  const currentVal = wheel === 'year' ? Number(wrap.dataset.year) : wheel === 'month' ? Number(wrap.dataset.month) : Number(wrap.dataset.day);
  let curIdx = opts.findIndex(o => Number(o.dataset.val) === currentVal);
  if (curIdx < 0) curIdx = 0;
  let nextIdx = null;
  const pageJump = wheel === 'year' ? 10 : wheel === 'month' ? 3 : 7;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIdx = Math.min(opts.length - 1, curIdx + 1);
  else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIdx = Math.max(0, curIdx - 1);
  else if (event.key === 'PageDown') nextIdx = Math.min(opts.length - 1, curIdx + pageJump);
  else if (event.key === 'PageUp') nextIdx = Math.max(0, curIdx - pageJump);
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = opts.length - 1;
  if (nextIdx === null) return;
  event.preventDefault();
  const nextVal = Number(opts[nextIdx].dataset.val);
  if (wheel === 'year') wrap.dataset.year = String(nextVal);
  else if (wheel === 'month') wrap.dataset.month = String(nextVal);
  else if (wheel === 'day') { wrap.dataset.prefDay = String(nextVal); wrap.dataset.day = String(nextVal); }
  scrollWheelTo(col, nextIdx, true);
  syncDateWheelState(wrap, true);
});
document.addEventListener('change', async event => {
  if (event.target.name === 'childIds') {
    const picker = event.target.closest('[data-child-picker]');
    const badge = picker?.querySelector('.children-count-badge');
    if (badge) {
      const count = picker.querySelectorAll('input[name="childIds"]:checked').length;
      badge.textContent = count ? count + ' selected' : 'Optional';
    }
    return;
  }
  if (event.target.id === 'voice-file-input') {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      event.target.value = '';
      toast('Audio file must be 2 MB or smaller.');
      return;
    }
    const mime = inferAudioMime(file);
    recordedAudioBlob = file.type === mime ? file : new Blob([file], { type: mime });
    recordedAudioBlob._fileName = file.name;
    const previewEl = dialog.querySelector('#voice-preview');
    const saveBtn = dialog.querySelector('#voice-save-btn');
    const cancelBtn = dialog.querySelector('#voice-cancel-btn');
    const statusEl = dialog.querySelector('#voice-rec-status');
    if (previewEl) {
      if (previewEl.dataset.blobUrl) URL.revokeObjectURL(previewEl.dataset.blobUrl);
      const u = URL.createObjectURL(recordedAudioBlob);
      previewEl.dataset.blobUrl = u;
      previewEl.onloadedmetadata = () => {
        if (Number.isFinite(previewEl.duration) && previewEl.duration > 0) {
          const secs = Math.max(1, Math.round(previewEl.duration));
          if (recordedAudioBlob) recordedAudioBlob._durationSec = secs;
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
      const status = picker.querySelector('.form-photo-status');
      const clearBtn = picker.querySelector('.photo-clear-btn');
      if (preview) preview.innerHTML = preview.dataset.default ? esc(preview.dataset.default) : icon('photos', 24);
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
    const status = picker.querySelector('.form-photo-status');
    const clearBtn = picker.querySelector('.photo-clear-btn');
    if (chosenFile && preview) {
      const url = URL.createObjectURL(chosenFile);
      preview.innerHTML = '<img src="' + url + '" alt="Selected profile preview">';
      if (status) status.textContent = chosenFile.name + ' (' + Math.max(1, Math.round(chosenFile.size / 1024)) + ' KB · cropped)';
      if (clearBtn) clearBtn.hidden = false;
    }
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
function setTreeZoom(nextZoom, clientX = null, clientY = null, fixedDoc = null, redrawSvg = true) {
  const viewport = document.querySelector('.tree-viewport');
  const diagram = viewport?.querySelector('.diagram');
  const clamped = Math.min(2.0, Math.max(0.2, Number(nextZoom) || 1));
  const prevZoom = state.zoom || 1;
  state.zoom = clamped;
  if (!viewport || !diagram) { drawTree(); return; }

  const rect = viewport.getBoundingClientRect();
  const hasPoint = Number.isFinite(clientX) && Number.isFinite(clientY);
  const viewX = hasPoint ? (clientX - rect.left) : (viewport.clientWidth / 2);
  const viewY = hasPoint ? (clientY - rect.top) : (viewport.clientHeight / 2);
  const docX = fixedDoc ? fixedDoc.docX : ((viewport.scrollLeft + viewX) / prevZoom);
  const docY = fixedDoc ? fixedDoc.docY : ((viewport.scrollTop + viewY) / prevZoom);

  diagram.style.zoom = String(clamped);
  const out = document.querySelector('.zoom-group output');
  if (out) out.textContent = Math.round(clamped * 100) + '%';

  viewport.scrollLeft = Math.max(0, docX * clamped - viewX);
  viewport.scrollTop = Math.max(0, docY * clamped - viewY);
  if (redrawSvg) requestAnimationFrame(drawConnectors);
}

let panState = null;
let pinchState = null;
document.addEventListener('touchstart', event => {
  if (event.touches.length !== 2) {
    pinchState = null;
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
  const rect = viewport.getBoundingClientRect();
  const midX = (t1.clientX + t2.clientX) / 2;
  const midY = (t1.clientY + t2.clientY) / 2;
  pinchState = {
    viewport,
    startDist,
    startZoom,
    docX: (viewport.scrollLeft + (midX - rect.left)) / startZoom,
    docY: (viewport.scrollTop + (midY - rect.top)) / startZoom
  };
}, { passive: false });
document.addEventListener('touchmove', event => {
  if (!pinchState || event.touches.length < 2) return;
  const [t1, t2] = event.touches;
  const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  if (dist < 4) return;
  event.preventDefault();
  const ratio = dist / pinchState.startDist;
  const nextZoom = Math.min(2.0, Math.max(0.2, Math.round(pinchState.startZoom * ratio * 100) / 100));
  const midX = (t1.clientX + t2.clientX) / 2;
  const midY = (t1.clientY + t2.clientY) / 2;
  setTreeZoom(nextZoom, midX, midY, { docX: pinchState.docX, docY: pinchState.docY }, false);
}, { passive: false });
document.addEventListener('touchend', event => {
  if (!pinchState) return;
  if (event.touches.length < 2) {
    pinchState = null;
    requestAnimationFrame(drawConnectors);
  }
});
document.addEventListener('touchcancel', () => {
  if (!pinchState) return;
  pinchState = null;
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
  panState = { viewport, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
  viewport.classList.add('grabbing');
});
document.addEventListener('pointermove', event => {
  if (!panState) return;
  panState.viewport.scrollLeft = panState.left - (event.clientX - panState.x);
  panState.viewport.scrollTop = panState.top - (event.clientY - panState.y);
});
document.addEventListener('pointerup', () => {
  if (!panState) return;
  panState.viewport.classList.remove('grabbing');
  panState = null;
});
document.addEventListener('pointercancel', () => {
  if (!panState) return;
  panState.viewport.classList.remove('grabbing');
  panState = null;
});
window.addEventListener('blur', () => {
  if (!panState) return;
  panState.viewport.classList.remove('grabbing');
  panState = null;
});
function syncViewport() {
  const vv = window.visualViewport;
  const height = vv ? vv.height : window.innerHeight;
  document.documentElement.style.setProperty('--vvh', Math.round(height) + 'px');
  const active = document.activeElement;
  const isField = Boolean(active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active.type !== 'file' && active.type !== 'hidden');
  const keyboardOpen = window.innerWidth <= 900 && (window.innerHeight - height > 120 || (isField && vv && vv.height < window.innerHeight * 0.85));
  const wasKeyboardOpen = document.body.classList.contains('keyboard-open');
  const nextKeyboardOpen = Boolean(keyboardOpen);
  document.body.classList.toggle('keyboard-open', nextKeyboardOpen);
  if (wasKeyboardOpen !== nextKeyboardOpen) syncAds();
}
/*
let adResizeTimer = null;
*/
window.visualViewport?.addEventListener('resize', syncViewport);
window.visualViewport?.addEventListener('scroll', syncViewport);
window.addEventListener('resize', () => {
  syncViewport();
  /*
  clearTimeout(adResizeTimer);
  adResizeTimer = setTimeout(() => syncAds(), 160);
  */
});
/*
document.addEventListener('visibilitychange', () => {
  adAppBackgrounded = document.visibilityState !== 'visible';
  syncAds();
});
document.addEventListener('fullscreenchange', () => syncAds());
window.addEventListener('online', () => syncAds());
window.addEventListener('aalayam:ad-dock-change', () => setBannerReservedHeight(0));
*/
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
let lastNativeBackAt = 0;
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
  if (now - lastNativeBackAt < 2000) {
    lastNativeBackAt = 0;
    return 'exit';
  }
  lastNativeBackAt = now;
  toast('Press back again to exit');
  return true;
};
syncViewport();
start();
