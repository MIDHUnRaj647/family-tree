(() => {
  const saved = localStorage.getItem('kinfolk_theme');
  const theme = saved === 'dark' || saved === 'light'
    ? saved
    : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  if (window.Capacitor?.isNativePlatform?.()) document.documentElement.classList.add('native-app');
  if (localStorage.getItem('kinfolk_native_session_v1') || localStorage.getItem('kinfolk_has_session') === '1') {
    document.documentElement.classList.add('app-boot-loading');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070b09' : '#f7f8f3');
  window.Capacitor?.Plugins?.SystemBars?.setStyle?.({ style: theme === 'dark' ? 'DARK' : 'LIGHT' }).catch(() => {});
})();
