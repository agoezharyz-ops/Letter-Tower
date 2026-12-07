// The letter rack: the 7 tiles the player spells from, the word they are
// building right now, and which tile is golden. A tile can be used once per
// word; picking it again unpicks it, and Backspace drops the last picked tile.
// One tile in every rack is golden: spell with it and that letter pays double.
import { dealRack } from './words.js';

export const RACK_SIZE = 7;

/** A fresh rack state: 7 new letters, nothing picked, one golden tile. */
export function createRack(random) {
  return {
    letters: dealRack(random),
    picked: [],
    golden: Math.floor(random() * RACK_SIZE),
  };
}

/** Deal a fresh rack into the same state object (the R key / New rack button). */
export function freshRack(rack, random) {
  rack.letters = dealRack(random);
  rack.picked = [];
  rack.golden = Math.floor(random() * RACK_SIZE);
}

/** The word spelled by the picked tiles, in pick order. */
export function currentWord(rack) {
  return rack.picked.map((i) => rack.letters[i]).join('');
}

/** Pick tile `i`, or unpick it if it is already picked. Returns the new word. */
export function toggleTile(rack, i) {
  const at = rack.picked.indexOf(i);
  if (at === -1) rack.picked.push(i);
  else rack.picked.splice(at, 1);
  return currentWord(rack);
}

/** Drop the last picked tile. Returns the new word. */
export function undoLast(rack) {
  rack.picked.pop();
  return currentWord(rack);
}

/** Clear the pick, keeping the letters. Returns ''. */
export function clearPick(rack) {
  rack.picked = [];
  return '';
}

/** Pick the first unused tile holding `letter`, if there is one. */
export function pickLetter(rack, letter) {
  for (let i = 0; i < rack.letters.length; i += 1) {
    if (rack.letters[i] === letter && !rack.picked.includes(i)) {
      rack.picked.push(i);
      return true;
    }
  }
  return false;
}

/**
 * The golden letter if the current pick uses the golden tile, else null.
 * Scoring pays that letter's value twice.
 */
export function goldenLetterUsed(rack) {
  return rack.picked.includes(rack.golden) ? rack.letters[rack.golden] : null;
}
