(() => {
  const STEPS = 10;
  const STORAGE_KEY = 'sophia-toy-meter';
  const BANDS = [
    [158, '#ff5c8a'], [143, '#ff9a4d'], [128, '#ffd23f'],
    [113, '#4fcf9a'], [98, '#4db6f5'],
  ];
  const NOT_YET = 'Sophia is a great listener and needs to continue being great!';
  const FULL = 'SOPHIA CAN GET TOYS!';

  const $ = (id) => document.getElementById(id);
  const app = $('app'), meter = $('meter'), menu = $('menu'), menuButton = $('menuButton');

  const arcs = (dash) => BANDS.map(([r, color]) =>
    `<path d="M${180 - r} 186a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${color}"${dash ? ' pathLength="100"' : ''}/>`).join('');
  $('track').innerHTML = arcs(false);
  $('fill').innerHTML = arcs(true);

  const clamp = (n) => Math.min(STEPS, Math.max(0, Math.round(n) || 0));

  function load() {
    try { return clamp(Number(localStorage.getItem(STORAGE_KEY))); } catch { return 0; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, String(level)); } catch { /* private mode: keep it for this visit */ }
  }

  let level = load();

  function render() {
    const full = level === STEPS;
    app.classList.toggle('full', full);
    app.style.setProperty('--progress', level / STEPS);
    $('answer').textContent = full ? 'YES' : 'SOON';
    $('count').textContent = `${level} out of ${STEPS}`;
    $('message').textContent = full ? FULL : NOT_YET;
    meter.setAttribute('aria-valuemax', STEPS);
    meter.setAttribute('aria-valuenow', level);
    meter.setAttribute('aria-valuetext', `${level} out of ${STEPS}`);
    // aria-disabled, not disabled, so keyboard focus is not lost at either end
    $('up').setAttribute('aria-disabled', full);
    $('down').setAttribute('aria-disabled', level === 0);
  }

  function change(by) {
    const next = clamp(level + by);
    if (next === level) return;
    level = next;
    save();
    render();
    $('live').textContent = level === STEPS ? `Yes! ${FULL}` : `${level} out of ${STEPS}`;
    if (level === STEPS) {
      setMenu(false);
      celebrate();
    }
  }

  function setMenu(open) {
    if (!open && menu.contains(document.activeElement)) menuButton.focus();
    menu.inert = !open;
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', open);
  }

  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = $('confetti');
    box.replaceChildren(...Array.from({ length: 48 }, () => {
      const bit = document.createElement('i');
      const size = 8 + Math.random() * 10;
      bit.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
        `background:${BANDS[Math.floor(Math.random() * BANDS.length)][1]};` +
        `animation-delay:${0.5 + Math.random() * 1.2}s;animation-duration:${2.2 + Math.random() * 1.6}s;` +
        `--drift:${Math.random() * 120 - 60}px;--spin:${Math.random() * 900 - 450}deg`;
      bit.onanimationend = () => bit.remove();
      return bit;
    }));
  }

  menuButton.addEventListener('click', () => setMenu(menu.inert));
  $('done').addEventListener('click', () => setMenu(false));
  $('up').addEventListener('click', () => change(1));
  $('down').addEventListener('click', () => change(-1));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.inert && !menu.contains(e.target) && !menuButton.contains(e.target)) setMenu(false);
  });
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === null) { level = load(); render(); }
  });

  // GitHub Pages lets phones keep old copies of the app for 10 minutes, and a Home Screen
  // app can stay open for days. Look for a newer version each time the app is shown.
  const FILES = ['./', document.currentScript.src, document.querySelector('link[rel=stylesheet]').href];
  const readFiles = (cache) => Promise.all(FILES.map(async (url) => {
    const response = await fetch(url, { cache });
    if (!response.ok) throw new Error(response.status);
    return response.text();
  })).then((texts) => texts.join('\n'));

  const running = readFiles('force-cache').catch(() => null);
  let lastReload = 0;
  try { lastReload = Number(sessionStorage.getItem('last-update')); } catch { /* no storage */ }

  async function update() {
    if (document.hidden || Date.now() - lastReload < 60000) return;
    try {
      const current = await running;
      const latest = await readFiles('no-cache');
      if (current === null || current === latest || !menu.inert) return;
      sessionStorage.setItem('last-update', Date.now());
      location.reload();
    } catch { /* offline: keep using this version */ }
  }

  document.addEventListener('visibilitychange', update);
  update();

  render();
})();
