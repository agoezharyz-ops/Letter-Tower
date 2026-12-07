// The tower: every valid word becomes one floor, stacked bottom-up, the word
// written across its face and a row of lit windows above it. Longer words
// build taller, wider floors, so the tower visibly grows with the player's
// vocabulary. This module owns the tower's state and paints it into a DOM
// element; it knows nothing about the clock or the rack.
import { FLOORS_TO_WIN } from './score.js';

/** An empty tower: no floors yet. */
export function createTower() {
  return { floors: [] };
}

/** Add a floor for `word`, worth `points`. Returns the new floor count. */
export function addFloor(tower, word, points) {
  tower.floors.push({ word, points });
  return tower.floors.length;
}

/** True once the tower has all the floors it needs to win. */
export function towerComplete(tower) {
  return tower.floors.length >= FLOORS_TO_WIN;
}

// Floor paint, ground floor first: [top, bottom] gradient stops cycling up
// the tower like a storybook street, warm bricks below, jewel tones above.
const FLOOR_PAINT = [
  ['#e0654a', '#b84a32'], // terracotta
  ['#e88a3d', '#c96a24'], // marigold
  ['#e5b83e', '#c99a26'], // honey
  ['#a8c256', '#84a03c'], // lime
  ['#5fb878', '#3f9657'], // leaf
  ['#3fb3a9', '#2b8f86'], // teal
  ['#4a9fd8', '#2f7fb8'], // sky
  ['#6a7fd7', '#4c5fb8'], // indigo
  ['#9a63c7', '#7a45a8'], // violet
  ['#d45d9e', '#b23f7e'], // magenta
];

/**
 * Paint the tower into `el`. Floors stack from the ground up, the newest on
 * top; each floor's width and height grow with its word, and its colour comes
 * from its height in the tower. Faint dashed outlines, numbered, show the
 * floors still to build so the goal is always visible. `dropLast` makes the
 * newest floor fall in with a bounce; `roof` caps a finished tower.
 */
export function renderTower(el, tower, opts = {}) {
  el.innerHTML = '';
  // The tower is painted with flex-direction: column-reverse, so the first
  // child sits on the ground: floors first, ground floor to newest, then the
  // ghost outlines of the floors still to build above them, then the roof.
  tower.floors.forEach((floor, i) => {
    const div = document.createElement('div');
    const isNewest = i === tower.floors.length - 1;
    div.className = `floor${isNewest && opts.dropLast ? ' drop' : ''}`;
    const wide = 56 + floor.word.length * 7;
    div.style.width = `${Math.min(wide, 97)}%`;
    div.style.height = `${30 + floor.word.length * 3.5}px`;
    const [top, bottom] = FLOOR_PAINT[i % FLOOR_PAINT.length];
    div.style.background = `linear-gradient(180deg, ${top}, ${bottom})`;
    div.title = `${floor.word.toUpperCase()} — +${floor.points} points`;

    const windows = document.createElement('span');
    windows.className = 'floor-windows';
    windows.setAttribute('aria-hidden', 'true');
    div.appendChild(windows);

    const word = document.createElement('span');
    word.className = 'floor-word';
    word.textContent = floor.word.toUpperCase();
    div.appendChild(word);

    const pts = document.createElement('span');
    pts.className = 'floor-pts';
    pts.textContent = `+${floor.points}`;
    div.appendChild(pts);

    el.appendChild(div);
  });
  const remaining = FLOORS_TO_WIN - tower.floors.length;
  for (let i = 0; i < remaining; i += 1) {
    const ghost = document.createElement('div');
    ghost.className = 'floor ghost';
    ghost.textContent = `${tower.floors.length + i + 1}`;
    el.appendChild(ghost);
  }
  if (opts.roof && tower.floors.length > 0) {
    const roof = document.createElement('div');
    roof.className = 'roof';
    roof.setAttribute('aria-hidden', 'true');
    el.appendChild(roof);
  }
}
