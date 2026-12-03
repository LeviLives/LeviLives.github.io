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

  // Each project has its own page now. Old home-page links like index.html#qrv go to that page.
  const projectPages = { qrv: 'qrv', stm32: 'stm32', specklog: 'specklog', cruise: 'repcues', repcues: 'repcues',
    wildfire: 'wildfire', filtration: 'filtration', teams: 'teams' };
  const toProject = () => {
    if (!document.getElementById('projects')) return; // only on the home page
    const page = projectPages[location.hash.slice(1)];
    if (page) location.replace('projects/' + page + '.html');
  };
  toProject();
  window.addEventListener('hashchange', toProject);

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
