// Screenshot staging: ?shot=start|play|end (with &seed=N) paints one fixed
// scene instead of running the loop, then sets window.__shotReady so a
// screenshot tool knows the frame is ready. The staged scenes use the same
// screens and the same renderers as real play, so the pictures show the
// game as it is played — mid-combo, golden tile lit, confetti in the air.
import { addFloor, createTower } from './tower.js';
import { createRack, pickLetter } from './rack.js';
import { scoreWord } from './score.js';

// A fixed rack for the staged play shot, so the picture is the same every run.
// The golden tile is the A, and STAR is already picked with it.
const SHOT_RACK = ['s', 't', 'a', 'r', 'e', 'l', 'm'];
const SHOT_GOLDEN = 2;

// The words already on the tower in the staged play shot, bottom first, with
// the streak each one landed on (one early miss, then a hot run).
const SHOT_FLOORS = [
  { word: 'cat', streak: 1 },
  { word: 'sun', streak: 2 },
  { word: 'fish', streak: 3 },
  { word: 'brick', streak: 4 },
  { word: 'tower', streak: 5 },
  { word: 'storm', streak: 6 },
];

function buildTower(floors) {
  const tower = createTower();
  let score = 0;
  let bestWord = null;
  let longestWord = '';
  for (const { word, streak } of floors) {
    const points = scoreWord(word, { streak });
    score += points;
    addFloor(tower, word, points);
    if (!bestWord || points > bestWord.points) bestWord = { word, points };
    if (word.length > longestWord.length) longestWord = word;
  }
  return { tower, score, bestWord, longestWord };
}

/** Build the state a staged scene needs. `screen` is 'howto' | 'play' | 'over'. */
export function stageShot(name, random) {
  if (name === 'start') {
    return {
      screen: 'howto', tower: createTower(), rack: createRack(random),
      score: 0, secondsLeft: 120, wordsUsed: [], streak: 0, bestStreak: 0,
      hintsLeft: 3, bestWord: null, longestWord: '',
      message: '', popup: null, confetti: 0,
    };
  }
  if (name === 'play') {
    const { tower, score, bestWord, longestWord } = buildTower(SHOT_FLOORS);
    const rack = { letters: [...SHOT_RACK], picked: [], golden: SHOT_GOLDEN };
    pickLetter(rack, 's');
    pickLetter(rack, 't');
    pickLetter(rack, 'a');
    pickLetter(rack, 'r');
    const last = tower.floors[tower.floors.length - 1];
    return {
      screen: 'play', tower, rack, score, secondsLeft: 67,
      wordsUsed: SHOT_FLOORS.map((f) => f.word),
      streak: 6, bestStreak: 6, hintsLeft: 2,
      bestWord, longestWord,
      message: `TOWER RISES! "STORM" +${last.points} pts, +5s — combo ×2.5!`,
      popup: { text: `+${last.points} ×2.5`, kind: 'good' },
      confetti: 70,
    };
  }
  if (name === 'end') {
    const words = [
      { word: 'cat', streak: 1 }, { word: 'sun', streak: 2 },
      { word: 'fish', streak: 3 }, { word: 'brick', streak: 4 },
      { word: 'tower', streak: 5 }, { word: 'cloud', streak: 6 },
      { word: 'river', streak: 7 }, { word: 'garden', streak: 8 },
      { word: 'planet', streak: 9 }, { word: 'rocket', streak: 10 },
    ];
    const { tower, score, bestWord, longestWord } = buildTower(words);
    return {
      screen: 'over', tower, rack: createRack(random), score, secondsLeft: 34,
      wordsUsed: words.map((f) => f.word),
      streak: 10, bestStreak: 10, hintsLeft: 1,
      bestWord, longestWord,
      message: '', popup: null, confetti: 0, won: true,
    };
  }
  return null;
}
