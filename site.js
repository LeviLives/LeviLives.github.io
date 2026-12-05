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

// Picture rows (.shots): arrow buttons for mouse users, shown only when there is more to scroll to.
(function () {
  document.querySelectorAll('.shots').forEach(row => {
    const wrap = document.createElement('div');
    wrap.className = 'shots-wrap';
    row.parentNode.insertBefore(wrap, row);
    wrap.appendChild(row);
    const make = (cls, label, text, dir) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'shots-btn ' + cls; b.setAttribute('aria-label', label); b.textContent = text;
      b.addEventListener('click', () => row.scrollBy({ left: dir * Math.max(200, row.clientWidth * 0.8), behavior: 'smooth' }));
      wrap.appendChild(b);
      return b;
    };
    const prev = make('prev', 'Earlier pictures', '‹', -1);
    const next = make('next', 'More pictures', '›', 1);
    const update = () => {
      const max = row.scrollWidth - row.clientWidth;
      prev.hidden = row.scrollLeft < 4;
      next.hidden = row.scrollLeft > max - 4;
      const img = row.querySelector('img');
      if (img) wrap.style.setProperty('--btn-top', (img.offsetHeight / 2 + 2) + 'px');
    };
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    row.querySelectorAll('img').forEach(i => i.addEventListener('load', update));
    update();
  });
})();

// Picture viewer: click a picture for a bigger preview in front of the page.
// Close: the X, a click outside the picture, or Escape. Next/previous: arrow keys, the arrow buttons, or a swipe.
(function () {
  const pictures = () => Array.from(document.querySelectorAll('main figure img'))
    .filter(i => !i.closest('a') && i.offsetParent !== null);
  const all = Array.from(document.querySelectorAll('main figure img')).filter(i => !i.closest('a'));
  if (!all.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Picture viewer');
  box.innerHTML = '<button type="button" class="lb-close" aria-label="Close picture">×</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous picture">‹</button>' +
    '<figure class="lb-stage"><img alt=""><figcaption><span class="lb-text"></span><span class="lb-count"></span></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="Next picture">›</button>';
  document.body.appendChild(box);
  const pic = box.querySelector('img'), text = box.querySelector('.lb-text'), count = box.querySelector('.lb-count');
  const closeBtn = box.querySelector('.lb-close'), prevBtn = box.querySelector('.lb-prev'), nextBtn = box.querySelector('.lb-next');
  let list = [], at = 0, opener = null;

  const fit = () => {
    if (!pic.naturalWidth) return;
    const phone = window.innerWidth <= 700;
    const maxW = window.innerWidth - (phone ? 16 : 140);
    const maxH = window.innerHeight - (phone ? 190 : 130);
    const vector = /\.svg(\?|$)/i.test(pic.src);
    let scale = Math.min(maxW / pic.naturalWidth, maxH / pic.naturalHeight);
    if (!vector) scale = Math.min(scale, 1.25); // don't blow small photos up into a blur
    pic.style.width = Math.round(pic.naturalWidth * scale) + 'px';
    pic.style.height = Math.round(pic.naturalHeight * scale) + 'px';
  };
  const show = i => {
    at = (i + list.length) % list.length;
    const from = list[at];
    const fig = from.closest('figure'), cap = fig && fig.querySelector('figcaption');
    pic.style.width = pic.style.height = '';
    pic.src = from.dataset.full || from.currentSrc || from.src;
    pic.alt = from.alt || (cap ? cap.textContent : '');
    text.textContent = cap ? cap.textContent : from.alt;
    count.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
    prevBtn.hidden = nextBtn.hidden = list.length < 2;
  };
  const open = img => {
    list = pictures();
    opener = img;
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    show(Math.max(0, list.indexOf(img)));
    closeBtn.focus();
  };
  const close = () => {
    box.hidden = true;
    document.documentElement.style.overflow = '';
    pic.removeAttribute('src');
    if (opener) opener.focus({ preventScroll: true });
  };
  pic.addEventListener('load', fit);
  window.addEventListener('resize', () => { if (!box.hidden) fit(); });

  all.forEach(img => {
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', (img.alt || 'Picture') + ' (open a bigger preview)');
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(at - 1));
  nextBtn.addEventListener('click', () => show(at + 1));
  // A click anywhere that is not the picture or a button closes the viewer.
  box.addEventListener('click', e => { if (e.target !== pic && !e.target.closest('button')) close(); });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
    else if (e.key === 'Tab') { // keep focus inside the viewer
      const stops = [closeBtn, prevBtn, nextBtn].filter(b => !b.hidden);
      const i = stops.indexOf(document.activeElement);
      e.preventDefault();
      stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    }
  });
  // Swipe left or right to change picture.
  let x0 = null, y0 = 0;
  box.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && list.length > 1) { e.preventDefault(); show(at + (dx < 0 ? 1 : -1)); }
  });
})();
