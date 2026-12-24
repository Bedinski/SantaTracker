(() => {
  const { STEPS, FULL_MESSAGE } = ToyMeter;
  const NOT_YET = 'Sophia is a great listener and needs to continue being great!';

  const $ = (id) => document.getElementById(id);
  const app = $('app'), meter = $('meter'), menu = $('menu'), menuButton = $('menuButton');

  let level = ToyMeter.loadLevel();

  function render() {
    const full = level === STEPS;
    app.classList.toggle('full', full);
    ToyMeter.showLevel(meter, level);
    $('answer').textContent = full ? 'YES' : 'SOON';
    $('count').textContent = `${level} out of ${STEPS}`;
    $('message').textContent = full ? FULL_MESSAGE : NOT_YET;
    $('mathLabel').textContent = full ? 'Practice math' : 'Earn rainbow with math';
    // aria-disabled, not disabled, so keyboard focus is not lost at either end
    $('up').setAttribute('aria-disabled', full);
    $('down').setAttribute('aria-disabled', level === 0);
  }

  function change(by) {
    const next = Math.min(STEPS, Math.max(0, level + by));
    if (next === level) return;
    level = next;
    ToyMeter.saveLevel(level);
    render();
    $('live').textContent = level === STEPS ? `Yes! ${FULL_MESSAGE}` : `${level} out of ${STEPS}`;
    if (level === STEPS) {
      setMenu(false);
      ToyMeter.celebrate($('confetti'));
    }
  }

  function setMenu(open) {
    if (!open && menu.contains(document.activeElement)) menuButton.focus();
    menu.inert = !open;
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', open);
  }

  function reload() {
    level = ToyMeter.loadLevel();
    render();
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
    if (e.key === ToyMeter.LEVEL_KEY || e.key === null) reload();
  });
  // The back button can restore this page as it was before the math page changed the count
  window.addEventListener('pageshow', (e) => { if (e.persisted) reload(); });

  ToyMeter.drawRainbow(meter);
  render();
  ToyMeter.keepUpdated(() => !menu.inert);
})();
