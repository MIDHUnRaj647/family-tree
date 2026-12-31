import { esc, icon } from '../core/icons.js';
import { t } from '../core/i18n.js';
import {
  dialog,
  isAndroidPlayBilling,
  isNativeApp,
  reducedMotion,
  runtime,
  state
} from '../core/state.js';
import { api, toast } from '../core/api.js';
import { getPlanCatalog } from '../core/catalog.js';
import { act, modal } from '../core/ui.js';
import { authDialog, loadAccount, planUsageHtml } from '../views/modals.js';

export async function loadPlayProducts(force = false) {
  if (!isAndroidPlayBilling()) return null;
  if (!force && runtime.playProductsCache) return runtime.playProductsCache;
  if (runtime.playProductsPromise) return runtime.playProductsPromise;
  const PlayBilling = window.Capacitor?.Plugins?.PlayBilling;
  runtime.playProductsPromise = PlayBilling.queryProducts({
    packProductId: state.playBilling?.packProductId || 'aalayam_heritage_pack',
    premiumProductId: state.playBilling?.premiumProductId || 'aalayam_premium'
  }).then(res => {
    if (res && (res.pack || res.premium)) runtime.playProductsCache = res;
    return runtime.playProductsCache;
  }).catch(err => {
    console.warn('PlayBilling queryProducts:', err?.message || err);
    return null;
  }).finally(() => {
    runtime.playProductsPromise = null;
  });
  return runtime.playProductsPromise;
}

export async function restorePlayPurchases(silent = false) {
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

export function showPlanSuccess(tier) {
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

export function plans() {
  const plan = state.user?.plan || 'free';
  const catalog = getPlanCatalog();
  const androidBilling = isAndroidPlayBilling();
  const playReady = androidBilling && Boolean(state.playBilling?.enabled);
  const packPriceText = androidBilling && runtime.playProductsCache?.pack?.price ? esc(runtime.playProductsCache.pack.price) : '₹99';
  const premPriceText = androidBilling && runtime.playProductsCache?.premium?.price ? esc(runtime.playProductsCache.premium.price) : '₹99';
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
      plan === 'premium' ? '<span class="plan-active-note">' + (state.user?.planRenewsAt ? 'Active · Renews ' + esc(formatDateIST_or_fallback(state.user.planRenewsAt)) : 'Active subscription') + '</span>' : '') + '</div>' +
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
  if (androidBilling && !runtime.playProductsCache) {
    loadPlayProducts().then(loaded => {
      if (loaded && dialog.open && dialog.querySelector('.pricing-modal')) plans();
    }).catch(() => {});
  }
}

import { formatRenewalDate } from '../core/format.js';
function formatDateIST_or_fallback(ts) {
  return formatRenewalDate(ts);
}

export async function startCheckout(tier) {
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
