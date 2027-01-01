export default function initThemeToggle() {
  const root = document.documentElement;
  const themeToggle = document.querySelector('.theme-toggle');
  const commandTheme = document.querySelector('.command-theme');
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    themeToggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggle.title = themeToggle.getAttribute('aria-label');
    if (commandTheme) commandTheme.textContent = themeToggle.title;
    document.querySelector('meta[name="theme-color"]').content = light ? '#f7f7f5' : '#08090b';
  }
  function applyNextTheme() {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
    syncTheme();
  }
  function toggleTheme() {
    if (typeof window.playThemeWave === 'function') window.playThemeWave(themeToggle, applyNextTheme);
    else applyNextTheme();
  }
  themeToggle.addEventListener('click', toggleTheme);
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') {
      root.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
      syncTheme();
    }
  });
  syncTheme();
  return toggleTheme;
}
