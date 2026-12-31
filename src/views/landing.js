import { esc, icon } from '../core/icons.js';
import { getLang, t } from '../core/i18n.js';
import {
  INSTAGRAM_URL,
  app,
  dialog,
  isNativeApp,
  reducedMotion,
  runtime,
  state,
  supportAddress
} from '../core/state.js';
import { syncAds } from '../core/ads.js';
import { getPlanCatalog } from '../core/catalog.js';
import { hasSavedDraft } from '../core/draft.js';
import { act, input, langToggleMarkup, modal, tool } from '../core/ui.js';

export function androidAppDialog() {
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

export function aboutDialog() {
  modal('About Aalayam', '<div class="settings-grid">' +
    '<section class="settings-card"><h3>Our Purpose</h3><p>Aalayam - The family tree helps families preserve their roots, connect generations, and share memories privately across English, Malayalam, and Hindi.</p></section>' +
    '<section class="settings-card"><h3>Platforms &amp; Sync</h3><p>Cloud-synced across Web and Android (currently in Google Play Closed Beta). Dedicated iOS app is coming soon — iPhone users can install the Web App to their Home Screen today.</p></section>' +
    '<section class="settings-card"><h3>Contact</h3><p>Questions or feedback? Email <strong>' + esc(supportAddress()) + '</strong> or use the in-app Support form.</p></section>' +
    '</div>');
}

export function contactDialog() {
  modal('Contact Aalayam', '<div class="settings-grid">' +
    '<section class="settings-card"><h3>Support &amp; Inquiries</h3><p>Have questions about your family tree, account, or plans? Reach us at <strong>' + esc(supportAddress()) + '</strong> or send a message directly below.</p>' +
    '<div class="form-actions">' + act('support-form', 'Send a message', 'pencil', 'primary') + '</div></section>' +
    '<section class="settings-card"><h3>Website</h3><p><strong>https://aalayam.midhunmoorthiyedam.in</strong></p></section>' +
    '</div>');
}

export function startLandingParticles() {
  if (runtime.landingRaf) { cancelAnimationFrame(runtime.landingRaf); runtime.landingRaf = null; }
  if (reducedMotion()) return;
  const canvas = document.querySelector('.landing-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width = window.innerWidth;
  const h = canvas.height = window.innerHeight;
  const leaves = Array.from({ length: 10 }, (_, i) => ({
    x: Math.random() * (w || 1200),
    y: Math.random() * (h || 800),
    size: 10 + Math.random() * 11,
    rot: Math.random() * Math.PI * 2,
    gold: i % 3 === 0
  }));
  const motes = Array.from({ length: 22 }, (_, i) => ({
    x: Math.random() * (w || 1200),
    y: Math.random() * (h || 800),
    r: 1.5 + Math.random() * 2.5,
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

export function buildHeroTreeSvg() {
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

  grow(800, 890, -Math.PI / 2, 195, 1, 5);
  grow(800, 890, -Math.PI / 2 - 0.52, 215, 1, 4);
  grow(800, 890, -Math.PI / 2 + 0.52, 215, 1, 4);
  grow(800, 890, -Math.PI / 2 - 0.96, 235, 1, 4);
  grow(800, 890, -Math.PI / 2 + 0.96, 235, 1, 4);

  return '<svg class="family-constellation-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none">' +
    paths.join('') + dots.join('') + labels.join('') +
    '</svg>';
}

export function startLandingAnimations(animateHero = true) {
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

export function landingPricingAndFaqMarkup() {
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

export function landingView() {
  if (runtime.landingLoop) { runtime.landingLoop.kill(); runtime.landingLoop = null; }
  if (runtime.landingRaf) { cancelAnimationFrame(runtime.landingRaf); runtime.landingRaf = null; }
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

export function featureDetailModal(id, sourceCard = null) {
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
    runtime.activeOriginCard = sourceCard;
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
