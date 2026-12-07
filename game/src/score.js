// Scoring: every letter pays its value, the golden tile's letter pays double,
// longer words pay double again, and a combo streak multiplies the lot. One
// place owns the numbers so the rules on screen and the points in play can
// never drift apart.
import { LETTER_VALUES } from './words.js';

/**
 * Combo multiplier for a streak of consecutive valid words: the second word
 * in a row pays x1.5, the third x2, the fourth and beyond x2.5. A wrong
 * word breaks the streak back to x1.
 */
export function comboMultiplier(streak) {
  if (streak <= 1) return 1;
  if (streak === 2) return 1.5;
  if (streak === 3) return 2;
  return 2.5;
}

/**
 * Points for a word. `goldenLetter` is the golden tile's letter when the word
 * uses it (that letter counts twice); `streak` is the combo streak this word
 * lands on (1 for a fresh start). 5+ letter words double before the combo
 * multiplier applies.
 */
export function scoreWord(word, opts = {}) {
  const { goldenLetter = null, streak = 1 } = opts;
  let points = 0;
  for (const letter of word) points += LETTER_VALUES[letter] ?? 1;
  if (goldenLetter) points += LETTER_VALUES[goldenLetter] ?? 0;
  if (word.length >= 5) points *= 2;
  return Math.round(points * comboMultiplier(streak));
}

/** A word of 5+ letters earns +5 seconds on the storm clock. */
export function timeBonusSeconds(word) {
  return word.length >= 5 ? 5 : 0;
}

/** A wrong word costs 5 seconds on the storm clock and breaks the combo. */
export const WRONG_WORD_PENALTY_SECONDS = 5;

/** Floors needed to finish the tower and win. */
export const FLOORS_TO_WIN = 10;

/** Seconds on the storm clock when a round starts. */
export const START_SECONDS = 120;

/** Hints the player may spend in one round. */
export const HINTS_PER_ROUND = 3;

/** Each hint costs this many seconds on the storm clock. */
export const HINT_COST_SECONDS = 2;
