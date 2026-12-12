// The Dawnspire map: 15 floors of branching rooms. Every path climbs to the
// boss on floor 15, so the map itself ends the run — win there or fall trying.
// Node types: battle / elite / shop / rest / event / treasure / boss.

import { FLOORS } from './config.js';

export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    if (floor === FLOORS) { rows.push([{ floor, col: 2, type: 'boss', next: [] }]); continue; }
    if (floor === FLOORS - 1) { // the last camp before the Hollow Sun
      rows.push([{ floor, col: 2, type: 'rest', next: [] }]); continue;
    }
    const count = floor === 1 ? 3 : rng.int(2, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4]).slice(0, count).sort((a, b) => a - b);
    rows.push(cols.map((col) => ({ floor, col, type: nodeType(rng, floor), next: [] })));
  }
  // Wire each node to 1-2 nearest nodes on the floor above; guarantee every
  // node above is reachable from below so no room is decorative.
  for (let f = 0; f < FLOORS - 1; f++) {
    const below = rows[f], above = rows[f + 1];
    for (const node of below) {
      const sorted = [...above].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0]);
      if (sorted[1] && rng.chance(0.45)) node.next.push(sorted[1]);
    }
    for (const target of above) {
      if (!below.some((n) => n.next.includes(target))) {
        const nearest = [...below].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target);
      }
    }
    for (const node of below) node.next = [...new Set(node.next)];
  }
  return rows;
}

function nodeType(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === 8) return rng.weighted([['treasure', 3], ['event', 2], ['rest', 1]]);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['rest', 12], ['shop', 10],
    ['elite', floor >= 4 ? 11 : 0], ['treasure', 5],
  ]);
}

// All nodes the player may step to next: floor 1 at the start, then the
// `next` edges of the node just cleared.
export function reachableNodes(rows, current) {
  if (!current) return rows[0];
  return current.next;
}
