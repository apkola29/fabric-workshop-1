(() => {
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const store = {
    get: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
    set: (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage is optional */ } },
    del: (key) => { try { localStorage.removeItem(key); } catch { /* storage is optional */ } },
  };

  const status = document.createElement('div');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  document.body.append(status);
  const announce = (text) => { status.textContent = ''; setTimeout(() => { status.textContent = text; }, 50); };

  // Theme: follows the system until the reader picks one.
  const themeButton = $('.theme-btn');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const theme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  const syncTheme = () => themeButton?.setAttribute('aria-pressed', String(theme() === 'dark'));
  themeButton?.addEventListener('click', () => {
    const next = theme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('fw-theme', next);
    syncTheme();
  });
  systemDark.addEventListener('change', syncTheme);
  syncTheme();

  // Menu on small screens.
  const menuButton = $('.menu-btn');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    menuButton?.setAttribute('aria-expanded', String(open));
  };
  menuButton?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $('#sidebar')?.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

  // Checkpoint progress stays on this device.
  const KEY = 'fw-progress';
  let state = {};
  try { state = JSON.parse(store.get(KEY) || '{}'); } catch { state = {}; }
  const ticked = (lab) => Object.keys(state).filter((id) => id.startsWith(`${lab}-c`) && state[id]).length;
  const paint = () => {
    $$('[data-progress]').forEach((el) => {
      const total = Number(el.dataset.total) || 0;
      const count = Math.min(ticked(el.dataset.progress), total);
      const label = $('.count', el);
      if (label) label.textContent = `${count}/${total}`;
      el.style.setProperty('--p', String(total ? count / total : 0));
      el.closest('[data-lab]')?.classList.toggle('done', total > 0 && count === total);
    });
  };
  $$('input.check').forEach((box) => {
    box.checked = Boolean(state[box.dataset.id]);
    box.addEventListener('change', () => {
      if (box.checked) state[box.dataset.id] = true;
      else delete state[box.dataset.id];
      store.set(KEY, JSON.stringify(state));
      paint();
    });
  });
  $('.reset')?.addEventListener('click', () => {
    if (!confirm('Clear the checkpoint items you ticked on this device?')) return;
    state = {};
    store.del(KEY);
    $$('input.check').forEach((box) => { box.checked = false; });
    paint();
  });
  paint();

  // Copy buttons on code blocks.
  $$('.code').forEach((block) => {
    const button = $('.copy', block);
    const code = $('code', block);
    button?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
        announce('Copied to the clipboard');
      } catch {
        getSelection().selectAllChildren(code);
        button.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
  });

  // Click a picture to see it larger.
  let viewer;
  const show = (img) => {
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'lightbox';
      viewer.setAttribute('aria-label', 'Enlarged picture');
      viewer.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button">Close</button>';
      document.body.append(viewer);
      viewer.addEventListener('click', (event) => { if (event.target === viewer || event.target.tagName === 'BUTTON') viewer.close(); });
    }
    const big = $('img', viewer);
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    $('figcaption', viewer).textContent = img.alt;
    viewer.showModal();
  };
  document.addEventListener('click', (event) => {
    const zoom = event.target.closest('.zoom');
    if (zoom) show($('img', zoom));
  });

  // Wide code and tables scroll sideways: make them reachable by keyboard only when they do.
  const scrollers = $$('.table-wrap, .code pre');
  const markScrollers = () => scrollers.forEach((el) => {
    if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('tabindex', '0');
    else el.removeAttribute('tabindex');
  });
  markScrollers();
  addEventListener('load', markScrollers);
  addEventListener('resize', markScrollers);

  // Highlight the current section in "On this page".
  const links = $$('.rail a');
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  if (heads.length) {
    let waiting = false;
    const spy = () => {
      waiting = false;
      const current = heads.filter((h) => h.getBoundingClientRect().top <= 120).pop() || heads[0];
      links.forEach((a) => a.classList.toggle('active', decodeURIComponent(a.hash) === `#${current.id}`));
    };
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }
})();
