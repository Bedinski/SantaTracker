(() => {
  const SET_SIZE = 3;
  const SOLVED_KEY = 'sophia-math-solved'; // kept so leaving halfway does not lose stars
  const PRAISE = ['Yes!', 'You got it!', 'Great job!', 'Super!', 'Way to go!'];
  const HINTS = {
    sum: 'Count all the dots.',
    grow: 'Count the empty dots.',
    left: 'Count the dots that are left.',
    gave: 'Count the empty dots.',
    compare: 'Count the empty dots.',
  };

  const $ = (id) => document.getElementById(id);
  const deck = MathProblems.createDeck();
  let solved = ToyMeter.read(SOLVED_KEY, SET_SIZE - 1);
  let changedAt = -Infinity;
  let problem, entry, isRight, touched = false;
  let reward = null; // { before, after } once a set is finished

  function drawStars() {
    $('stars').innerHTML = Array.from({ length: SET_SIZE }, (_, i) =>
      `<svg viewBox="-28 -28 56 56" class="${i < solved ? 'won' : ''}"><path d="M0.0 -24.0L7.1 -9.7L22.8 -7.4L11.4 3.7L14.1 19.4L0.0 12.0L-14.1 19.4L-11.4 3.7L-22.8 -7.4L-7.1 -9.7Z"/></svg>`).join('');
    $('stars').setAttribute('aria-label', `${solved} of ${SET_SIZE} stars`);
  }

  // Dots that act out the story, in rows of 10, or two matching rows for comparing
  function drawPicture({ kind, x, y, t }) {
    const dots = (count, look) => Array(count).fill(`<i class="${look}"></i>`);
    const rows = {
      sum: [[...dots(x, 'one'), ...dots(y, 'two')]],
      grow: [[...dots(x, 'one'), ...dots(y, 'empty')]],
      left: [[...dots(x, 'one'), ...dots(y, 'gone')]],
      gave: [[...dots(x, 'one'), ...dots(y, 'empty')]],
      compare: [dots(t, 'one'), [...dots(x, 'two'), ...dots(y, 'empty')]],
    }[kind];
    $('picture').style.setProperty('--per-row', kind === 'compare' ? t : Math.min(10, t));
    $('picture').innerHTML = rows.map((row) => `<div class="dots">${row.join('')}</div>`).join('');
  }

  function showEntry() {
    $('entry').textContent = entry || '?';
    $('entry').classList.toggle('blank', !entry);
    $('check').setAttribute('aria-disabled', !entry);
  }

  function showProblem() {
    problem = deck.next(solved);
    entry = '';
    isRight = false;
    stopSpeaking();
    $('finishView').hidden = true;
    $('problemView').hidden = false;
    $('problem').textContent = problem.text;
    $('picture').hidden = true;
    $('feedback').textContent = '';
    $('entry').classList.remove('right');
    $('pad').inert = false;
    $('next').hidden = true;
    $('speak').disabled = false;
    drawStars();
    showEntry();
    changedAt = performance.now();
  }

  function press(key) {
    if (isRight) return;
    touched = true;
    if (key === 'Enter') return check();
    if (key === 'Backspace') entry = entry.slice(0, -1);
    else if (entry.length < 2) entry = entry === '0' ? key : entry + key;
    showEntry();
  }

  function check() {
    if (!entry) return;
    if (Number(entry) === problem.answer) return right();
    // Let her try again with a picture to count
    $('feedback').textContent = `Not quite. ${HINTS[problem.kind]}`;
    drawPicture(problem);
    $('picture').hidden = false;
    entry = '';
    showEntry();
    $('entry').classList.remove('wobble');
    void $('entry').offsetWidth; // restarts the animation
    $('entry').classList.add('wobble');
  }

  function right() {
    isRight = true;
    solved += 1;
    // Save now, so closing the page on this screen cannot lose or double the reward
    if (solved === SET_SIZE) {
      const before = ToyMeter.loadLevel();
      const after = Math.min(ToyMeter.STEPS, before + 1);
      ToyMeter.saveLevel(after);
      ToyMeter.write(SOLVED_KEY, 0);
      reward = { before, after };
    } else {
      ToyMeter.write(SOLVED_KEY, solved);
    }
    drawStars();
    $('feedback').textContent = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    $('entry').textContent = problem.equation;
    $('entry').classList.remove('wobble');
    $('entry').classList.add('right');
    $('pad').inert = true;
    $('next').hidden = false;
    $('next').focus({ preventScroll: true });
    changedAt = performance.now();
  }

  function showFinish() {
    const { before, after } = reward;
    const full = after === ToyMeter.STEPS;
    const grew = after > before;
    stopSpeaking();
    $('problemView').hidden = true;
    $('finishView').hidden = false;
    $('speak').disabled = true;
    ToyMeter.showLevel($('meter'), before);
    $('earned').textContent = grew ? '+1' : 'YES';
    $('count').textContent = `${after} out of ${ToyMeter.STEPS}`;
    $('finishMessage').textContent = full ? ToyMeter.FULL_MESSAGE : 'You made the rainbow grow!';
    $('finishMessage').focus({ preventScroll: true });
    scrollTo(0, 0);
    changedAt = performance.now();
    // Start from the old count so she sees the rainbow move
    setTimeout(() => {
      ToyMeter.showLevel($('meter'), after);
      $('app').classList.toggle('full', full);
      if (full) ToyMeter.celebrate($('confetti'));
    }, 500);
  }

  function next() {
    if (solved === SET_SIZE) return showFinish();
    showProblem();
    $('problem').focus({ preventScroll: true });
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  if ('speechSynthesis' in window) {
    $('speak').hidden = false;
    $('speak').addEventListener('click', () => {
      touched = true;
      stopSpeaking();
      const speech = new SpeechSynthesisUtterance(problem.text);
      speech.lang = 'en-US';
      speech.rate = 0.85;
      speechSynthesis.speak(speech);
    });
    window.addEventListener('pagehide', stopSpeaking);
  }

  // Buttons move when the screen changes, so a quick double tap must not press the new one
  document.addEventListener('click', (e) => {
    if (performance.now() - changedAt < 450) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  $('pad').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button) press(button.dataset.key);
  });
  document.addEventListener('keydown', (e) => {
    if ($('problemView').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    // Enter on a focused control already clicks it
    if (e.key === 'Enter' && e.target.closest('button, a')) return;
    if (/^[0-9]$/.test(e.key) || e.key === 'Backspace' || e.key === 'Enter') {
      e.preventDefault();
      press(e.key);
    }
  });
  $('next').addEventListener('click', next);
  $('again').addEventListener('click', () => {
    solved = 0;
    $('app').classList.remove('full');
    showProblem();
    $('problem').focus({ preventScroll: true });
  });

  ToyMeter.drawRainbow($('meter'));
  showProblem();
  ToyMeter.keepUpdated(() => touched);
})();
