// Letter Tower: boot, screens, the storm clock, and every guess.
// The game moves between three screens — how-to, play, game over — and the
// rules live in the modules: words.js (the list and the rack), rack.js (the
// picked tiles and the golden tile), tower.js (the floors), score.js (the
// points, the combo, and the clock), fx.js (the confetti).
//
// ?seed=N fixes the rack deals. ?shot=start|play|end (with &seed=N) stages
// one scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import {
  FLOORS_TO_WIN, START_SECONDS, WRONG_WORD_PENALTY_SECONDS,
  HINTS_PER_ROUND, HINT_COST_SECONDS,
  scoreWord, timeBonusSeconds, comboMultiplier,
} from './score.js';
import {
  createRack, freshRack, currentWord, toggleTile, undoLast, clearPick,
  pickLetter, goldenLetterUsed,
} from './rack.js';
import { createTower, addFloor, towerComplete, renderTower } from './tower.js';
import { isValidWord, findHintWord, LETTER_VALUES } from './words.js';
import { createFx } from './fx.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

/** A tiny seeded random so ?seed=N deals the same racks every run. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = Number.isInteger(seedParam) ? mulberry32(seedParam) : Math.random;

const $ = (id) => document.getElementById(id);
const towerEl = $('tower');
const rackEl = $('rack');
const messageEl = $('message');
const statusEl = $('status');
const popupEl = $('popup');
const fx = createFx($('fx'));

const state = {
  screen: 'howto',
  tower: createTower(),
  rack: createRack(random),
  score: 0,
  secondsLeft: START_SECONDS,
  wordsUsed: [],
  streak: 0,
  bestStreak: 0,
  hintsLeft: HINTS_PER_ROUND,
  bestWord: null, // { word, points }
  longestWord: '',
  hintFlash: [], // tile indexes a hint is pointing at
  timerId: null,
  lightningId: null,
  won: false,
};

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function announce(text) {
  statusEl.textContent = text;
}

function showMessage(text, kind) {
  messageEl.textContent = text;
  messageEl.className = `message${kind ? ` ${kind}` : ''}`;
}

function showPopup(text, kind) {
  popupEl.textContent = text;
  popupEl.className = `popup${kind === 'bad' ? ' bad' : ''}`;
  popupEl.hidden = false;
  // Restart the float animation so a repeated bonus pops again.
  popupEl.style.animation = 'none';
  void popupEl.offsetWidth;
  popupEl.style.animation = '';
  window.clearTimeout(showPopup._t);
  showPopup._t = window.setTimeout(() => { popupEl.hidden = true; }, 1400);
}

/** The sky darkens as the storm closes in: calm, gathering, then storm. */
function renderStorm() {
  const phase = state.secondsLeft > 45 ? 'calm'
    : state.secondsLeft > 20 ? 'gathering'
      : 'storm';
  document.body.dataset.storm = state.screen === 'play' ? phase : 'calm';
}

function renderHUD() {
  $('score').textContent = String(state.score);
  $('floors').textContent = `${state.tower.floors.length} / ${FLOORS_TO_WIN}`;
  $('timer').textContent = formatTime(Math.max(0, state.secondsLeft));
  document.querySelector('.hud-box.storm')
    .classList.toggle('low', state.secondsLeft <= 30 && state.screen === 'play');
  const comboBox = $('combo-box');
  const mult = comboMultiplier(state.streak);
  $('combo').textContent = state.streak >= 2 ? `×${mult}` : '—';
  $('combo-sub').textContent = state.streak >= 2
    ? `${state.streak} in a row`
    : 'spell to start';
  comboBox.classList.toggle('hot', state.streak >= 2);
  comboBox.classList.toggle('blazing', state.streak >= 4);
  $('btn-hint').textContent = `💡 Hint (${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.screen !== 'play';
  renderStorm();
}

function renderRack() {
  // Tiles are rebuilt on every render; remember which tile had keyboard
  // focus so it can be restored instead of dropping focus to <body>.
  const focusedIndex = rackEl.contains(document.activeElement)
    ? document.activeElement.dataset.index
    : null;
  rackEl.innerHTML = '';
  state.rack.letters.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    const classes = ['tile'];
    if (state.rack.picked.includes(i)) classes.push('picked');
    tile.setAttribute('aria-pressed', String(state.rack.picked.includes(i)));
    if (i === state.rack.golden) classes.push('golden');
    if (state.hintFlash.includes(i)) classes.push('hint-flash');
    tile.className = classes.join(' ');
    tile.dataset.index = String(i);
    tile.setAttribute(
      'aria-label',
      `Letter ${letter.toUpperCase()}, ${LETTER_VALUES[letter]} points${i === state.rack.golden ? ', golden tile, pays double' : ''}`,
    );
    tile.innerHTML = `${letter.toUpperCase()}<small>${LETTER_VALUES[letter]}</small>`
      + (i === state.rack.golden ? '<span class="gold-badge">×2</span>' : '');
    tile.addEventListener('click', () => {
      if (state.screen !== 'play') return;
      state.hintFlash = [];
      toggleTile(state.rack, i);
      renderWord();
      renderRack();
    });
    rackEl.appendChild(tile);
  });
  if (focusedIndex != null) rackEl.children[focusedIndex]?.focus();
}

function renderWord() {
  const word = currentWord(state.rack);
  $('current-word').innerHTML = word ? word.toUpperCase() : '&nbsp;';
  if (word.length >= 3) {
    // Live preview: golden tile, length bonus, and the combo this word would
    // land on are all priced in, so the player sees the real number.
    const points = scoreWord(word, {
      goldenLetter: goldenLetterUsed(state.rack),
      streak: state.streak + 1,
    });
    $('word-points').textContent = `worth ${points} pts`;
  } else {
    $('word-points').textContent = '';
  }
}

function renderAll(dropLast = false) {
  renderHUD();
  renderTower(towerEl, state.tower, { dropLast, roof: state.won });
  renderRack();
  renderWord();
}

/** Confetti from the top of the tower, where the new floor just landed. */
function celebrate(count) {
  const rect = towerEl.getBoundingClientRect();
  fx.burst(rect.left + rect.width / 2, rect.top + 40, count);
}

function startTimer() {
  stopTimer();
  state.timerId = window.setInterval(() => {
    state.secondsLeft -= 1;
    renderHUD();
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      endRound(false);
    }
  }, 1000);
  // Lightning flickers once the storm is on top of the tower.
  state.lightningId = window.setInterval(() => {
    if (state.screen === 'play' && state.secondsLeft <= 20 && Math.random() < 0.4) {
      const flash = $('lightning');
      flash.classList.remove('flash');
      void flash.offsetWidth;
      flash.classList.add('flash');
    }
  }, 2600);
}

function stopTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
  if (state.lightningId !== null) {
    window.clearInterval(state.lightningId);
    state.lightningId = null;
  }
}

function startRound() {
  state.tower = createTower();
  state.rack = createRack(random);
  state.score = 0;
  state.secondsLeft = START_SECONDS;
  state.wordsUsed = [];
  state.streak = 0;
  state.bestStreak = 0;
  state.hintsLeft = HINTS_PER_ROUND;
  state.bestWord = null;
  state.longestWord = '';
  state.hintFlash = [];
  state.won = false;
  state.screen = 'play';
  $('howto').hidden = true;
  $('gameover').hidden = true;
  showMessage('Spell a word to lay the first floor.', '');
  renderAll();
  startTimer();
  announce('Playing. Build 10 floors before the storm.');
}

function endRound(won) {
  stopTimer();
  state.won = won;
  state.screen = 'over';
  $('end-title').textContent = won ? '🏆 Tower complete!' : '⛈️ The storm got your tower!';
  $('end-line').textContent = won
    ? `You built all ${FLOORS_TO_WIN} floors with ${formatTime(state.secondsLeft)} to spare.`
    : `The storm hit with ${state.tower.floors.length} of ${FLOORS_TO_WIN} floors built.`;
  $('end-score').textContent = String(state.score);
  $('stat-floors').textContent = `${state.tower.floors.length} / ${FLOORS_TO_WIN}`;
  $('stat-longest').textContent = state.longestWord
    ? `${state.longestWord.toUpperCase()} (${state.longestWord.length})`
    : '—';
  $('stat-best').textContent = state.bestWord
    ? `${state.bestWord.word.toUpperCase()} +${state.bestWord.points}`
    : '—';
  $('stat-combo').textContent = state.bestStreak >= 2
    ? `×${comboMultiplier(state.bestStreak)} (${state.bestStreak} in a row)`
    : '—';
  const list = $('end-words');
  list.innerHTML = '';
  state.wordsUsed.forEach((word) => {
    const li = document.createElement('li');
    li.textContent = word;
    list.appendChild(li);
  });
  $('gameover').hidden = false;
  renderAll();
  if (won) fx.rain();
  announce(won ? `You win. Score ${state.score}.` : `Game over. Score ${state.score}.`);
}

function submitWord() {
  if (state.screen !== 'play') return;
  const word = currentWord(state.rack);
  if (word.length < 3) {
    showMessage('Too short — words need at least 3 letters.', 'bad');
    announce('Too short.');
    return;
  }
  if (!isValidWord(word, state.rack.letters)) {
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_WORD_PENALTY_SECONDS);
    towerEl.classList.remove('shake');
    void towerEl.offsetWidth;
    towerEl.classList.add('shake');
    showPopup(`-${WRONG_WORD_PENALTY_SECONDS}s`, 'bad');
    showMessage(
      `"${word.toUpperCase()}" is not a word here — the tower shakes, combo broken, −${WRONG_WORD_PENALTY_SECONDS}s.`,
      'bad',
    );
    announce(`Not a word. Combo broken. Minus ${WRONG_WORD_PENALTY_SECONDS} seconds.`);
    clearPick(state.rack);
    state.hintFlash = [];
    renderAll();
    if (state.secondsLeft <= 0) endRound(false);
    return;
  }
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = scoreWord(word, {
    goldenLetter: goldenLetterUsed(state.rack),
    streak: state.streak,
  });
  const bonus = timeBonusSeconds(word);
  state.score += points;
  state.wordsUsed.push(word);
  if (!state.bestWord || points > state.bestWord.points) {
    state.bestWord = { word, points };
  }
  if (word.length > state.longestWord.length) state.longestWord = word;
  addFloor(state.tower, word, points);
  if (bonus > 0) state.secondsLeft += bonus;
  const mult = comboMultiplier(state.streak);
  showPopup(state.streak >= 2 ? `+${points} ×${mult}` : `+${points}`, 'good');
  showMessage(
    bonus > 0
      ? `TOWER RISES! "${word.toUpperCase()}" +${points} pts, +${bonus}s.`
      : `TOWER RISES! "${word.toUpperCase()}" +${points} pts.`,
    'good',
  );
  announce(`Tower rises. ${word}, plus ${points} points.`);
  // Long words and hot combos earn confetti; the bigger the moment, the
  // bigger the spray.
  if (word.length >= 6 || state.streak >= 4) celebrate(90);
  else if (word.length >= 5 || state.streak >= 3) celebrate(55);
  state.hintFlash = [];
  freshRack(state.rack, random);
  renderAll(true);
  if (towerComplete(state.tower)) endRound(true);
}

function dealNewRack() {
  if (state.screen !== 'play') return;
  freshRack(state.rack, random);
  state.hintFlash = [];
  renderWord();
  renderRack();
  showMessage('Fresh rack dealt — find a new word. Combo kept!', '');
  announce('Fresh rack.');
}

/** Spend a hint: name a word the rack can spell and flash its tiles. */
function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const hint = findHintWord(state.rack.letters, state.wordsUsed);
  if (!hint) {
    showMessage('No hint in this rack — deal a fresh one (Shift+R).', 'bad');
    return;
  }
  state.hintsLeft -= 1;
  state.secondsLeft = Math.max(0, state.secondsLeft - HINT_COST_SECONDS);
  // Flash the tiles that spell the hint, in order, without picking them.
  const pool = state.rack.letters.map((letter, i) => ({ letter, i }));
  state.hintFlash = [];
  for (const letter of hint) {
    const at = pool.findIndex((t) => t.letter === letter);
    if (at === -1) break;
    state.hintFlash.push(pool[at].i);
    pool.splice(at, 1);
  }
  showMessage(`💡 Hint: try "${hint.toUpperCase()}" (−${HINT_COST_SECONDS}s, ${state.hintsLeft} left).`, 'good');
  announce(`Hint: ${hint}.`);
  renderAll();
  if (state.secondsLeft <= 0) endRound(false);
}

// ---- input: mouse buttons and keyboard ----
$('btn-submit').addEventListener('click', submitWord);
$('btn-clear').addEventListener('click', () => {
  if (state.screen !== 'play') return;
  clearPick(state.rack);
  state.hintFlash = [];
  renderWord();
  renderRack();
});
$('btn-rack').addEventListener('click', dealNewRack);
$('btn-hint').addEventListener('click', useHint);
$('btn-start').addEventListener('click', startRound);
$('btn-again').addEventListener('click', startRound);

document.addEventListener('keydown', (event) => {
  if (state.screen === 'howto' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    startRound();
    return;
  }
  if (state.screen === 'over' && event.key === 'Enter') {
    event.preventDefault();
    startRound();
    return;
  }
  if (state.screen !== 'play') return;
  // Capital R (Shift+R) deals a fresh rack; a plain lowercase r is a tile,
  // since R is a letter the player may need to spell with.
  if (event.key === 'R') {
    dealNewRack();
    return;
  }
  if (event.key === '?') {
    useHint();
    return;
  }
  const key = event.key.toLowerCase();
  if (/^[a-z]$/.test(key)) {
    if (pickLetter(state.rack, key)) {
      state.hintFlash = [];
      renderWord();
      renderRack();
    }
  } else if (event.key === 'Enter') {
    // preventDefault stops a focused button (Hint, Clear, ...) from also
    // firing on Enter — the key means "submit the word" during play.
    event.preventDefault();
    submitWord();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    undoLast(state.rack);
    renderWord();
    renderRack();
  }
});

// Leaving the tab pauses the storm rather than letting it run unseen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'play') stopTimer();
  else if (!document.hidden && state.screen === 'play' && state.timerId === null) startTimer();
});

// ---- screenshot staging: one fixed scene, painted twice, then flagged ready ----
function runShot(name) {
  const staged = stageShot(name, random);
  if (!staged) return;
  state.tower = staged.tower;
  state.rack = staged.rack;
  state.score = staged.score;
  state.secondsLeft = staged.secondsLeft;
  state.wordsUsed = staged.wordsUsed;
  state.streak = staged.streak ?? 0;
  state.bestStreak = staged.bestStreak ?? state.streak;
  state.hintsLeft = staged.hintsLeft ?? HINTS_PER_ROUND;
  state.bestWord = staged.bestWord ?? null;
  state.longestWord = staged.longestWord ?? '';
  state.won = staged.won ?? false;
  state.screen = staged.screen;
  if (staged.screen === 'howto') {
    $('howto').hidden = false;
    $('gameover').hidden = true;
    renderAll();
  } else if (staged.screen === 'over') {
    $('howto').hidden = true;
    endRound(staged.won);
    showMessage('Tower complete — 10 floors!', 'good');
    // endRound re-renders with the roof; keep the staged tower behind the panel.
    renderTower(towerEl, state.tower, { roof: true });
  } else {
    $('howto').hidden = true;
    $('gameover').hidden = true;
    showMessage(staged.message, 'good');
    renderAll(true);
    if (staged.popup) {
      // Hold the popup still for the screenshot instead of floating it away.
      popupEl.textContent = staged.popup.text;
      popupEl.className = 'popup';
      popupEl.style.animation = 'none';
      popupEl.style.opacity = '1';
      popupEl.hidden = false;
    }
    if (staged.confetti) celebrate(staged.confetti);
  }
  let painted = 0;
  const paint = () => {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else {
  renderAll();
  announce('Letter Tower. Press Enter or click Start building.');
}
