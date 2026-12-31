export function syncDockedBannerClasses() {
  document.documentElement.classList.remove('ad-docked-bottom', 'ad-docked-top');
}

export function setBannerReservedHeight() {
  document.documentElement.style.setProperty('--ad-banner-height', '0px');
}

export function syncAds() {
  syncDockedBannerClasses();
  setBannerReservedHeight();
}

export async function maybeShowInterstitial() {}

export function renderWebAd() { return ''; }
