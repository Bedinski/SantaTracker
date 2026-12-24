// Shared by both pages: the saved rainbow count, the rainbow drawing, confetti and self-updating.
const ToyMeter = (() => {
  const STEPS = 10;
  const FULL_MESSAGE = 'SOPHIA CAN GET TOYS!';
  const LEVEL_KEY = 'sophia-toy-meter';
  const BANDS = [
    [158, '#ff5c8a'], [143, '#ff9a4d'], [128, '#ffd23f'],
    [113, '#4fcf9a'], [98, '#4db6f5'],
  ];

  function read(key, max) {
    try {
      return Math.min(max, Math.max(0, Math.round(Number(localStorage.getItem(key))) || 0));
    } catch { return 0; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* private mode: keep it for this visit */ }
  }

  const arcs = (dash) => BANDS.map(([r, color]) =>
    `<path d="M${180 - r} 186a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${color}"${dash ? ' pathLength="100"' : ''}/>`).join('');
  const cloud = (x) => `<path fill="#fff" transform="translate(${x} 158)" d="M22 50a18 18 0 0 1-1-36 25 25 0 0 1 46-5 21 21 0 0 1 11 41Z"/>`;

  // Fills in a .meter element. Its --progress custom property (0 to 1) moves the rainbow.
  function drawRainbow(meter) {
    meter.insertAdjacentHTML('afterbegin', `
      <svg viewBox="0 0 360 214" aria-hidden="true">
        <g class="track">${arcs(false)}</g>
        <g class="fill">${arcs(true)}</g>
        ${cloud(0)}${cloud(262)}
        <g class="rider"><g class="rider-star">
          <path d="M0.0 -24.0L7.1 -9.7L22.8 -7.4L11.4 3.7L14.1 19.4L0.0 12.0L-14.1 19.4L-11.4 3.7L-22.8 -7.4L-7.1 -9.7Z"/>
          <circle cx="-5" cy="-1" r="2"/><circle cx="5" cy="-1" r="2"/>
          <path class="smile" d="M-4.5 4q4.5 5 9 0"/>
        </g></g>
      </svg>`);
  }

  function showLevel(meter, level) {
    meter.style.setProperty('--progress', level / STEPS);
    meter.setAttribute('aria-valuemax', STEPS);
    meter.setAttribute('aria-valuenow', level);
    meter.setAttribute('aria-valuetext', `${level} out of ${STEPS}`);
  }

  function celebrate(box) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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

  // GitHub Pages lets phones keep old copies of the app for 10 minutes, and a Home Screen
  // app can stay open for days. Look for a newer version each time the app is shown.
  // isBusy() says whether reloading now would interrupt someone.
  function keepUpdated(isBusy) {
    const files = [
      location.href.split('#')[0],
      document.querySelector('link[rel=stylesheet]').href,
      ...Array.from(document.scripts, (script) => script.src),
    ];
    const readFiles = (cache) => Promise.all(files.map(async (url) => {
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
        if (current === null || current === latest || isBusy()) return;
        sessionStorage.setItem('last-update', Date.now());
        location.reload();
      } catch { /* offline: keep using this version */ }
    }

    document.addEventListener('visibilitychange', update);
    update();
  }

  return {
    STEPS, FULL_MESSAGE, LEVEL_KEY, read, write,
    loadLevel: () => read(LEVEL_KEY, STEPS),
    saveLevel: (level) => write(LEVEL_KEY, level),
    drawRainbow, showLevel, celebrate, keepUpdated,
  };
})();
