// Theme toggle (Light/Dark), like specklog.com. Starts from the system setting; a click is remembered.
(function () {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-control');
  const value = btn && btn.querySelector('.theme-value');
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.getAttribute('data-theme') === 'dark' ||
    (!root.hasAttribute('data-theme') && media.matches);
  const render = () => {
    if (!btn) return;
    const dark = isDark();
    value.textContent = dark ? 'Dark' : 'Light';
    btn.setAttribute('aria-pressed', String(dark));
  };
  if (btn) btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('levi-theme', next); } catch (e) {}
    render();
  });
  media.addEventListener && media.addEventListener('change', render);
  render();

  // Close the Sections menu after picking one.
  const pages = document.querySelector('.site-pages');
  if (pages) pages.querySelectorAll('a').forEach(a => a.addEventListener('click', () => pages.removeAttribute('open')));

  // Project rows are <details>. When a link or the URL hash points at a closed project
  // (or anything inside one), open it first so the jump lands on its content.
  const openFor = (hash) => {
    if (!hash || hash.length < 2) return null;
    let el = null;
    try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) {}
    if (!el) return null;
    for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) {
      if (!d.classList.contains('site-pages')) d.open = true;
    }
    return el;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute('href'));
  });
  window.addEventListener('hashchange', () => openFor(location.hash));
  if (location.hash) {
    const el = openFor(location.hash);
    if (el) requestAnimationFrame(() => el.scrollIntoView());
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
