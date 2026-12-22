import test from 'node:test';
import assert from 'node:assert/strict';
import { fill, findSpot, occupancy } from '../src/visual/tiler.js';
import { mulberry32 } from '../src/rng.js';

const catalog = [
  { id: 'a', sizes: ['5x3', '4x3'] }, { id: 'b', sizes: ['3x3'] }, { id: 'c', sizes: ['3x1', '2x1'] },
  { id: 'd', sizes: ['1x3', '1x2'] }, { id: 'e', sizes: ['2x2'] }, { id: 'f', sizes: ['1x1'] },
];

test('covers the grid with no overlap, around fixed tiles', () => {
  for (let seed = 1; seed < 60; seed++) {
    const cols = 6 + (seed % 12);
    const rows = 4 + (seed % 5);
    const fixed = [{ id: 'dock', x: 0, y: 0, w: 4, h: rows - 1 }];
    const tiles = fill({ cols, rows, fixed, catalog, rng: mulberry32(seed) });
    const area = [...fixed, ...tiles].reduce((s, t) => s + t.w * t.h, 0);
    assert.equal(area, cols * rows);
    assert.ok(occupancy(cols, rows, [...fixed, ...tiles]).flat().every(Boolean));
  }
});

test('finds the largest open spot and never covers a blocked tile', () => {
  const blocked = [{ x: 0, y: 0, w: 4, h: 6 }, { x: 7, y: 0, w: 3, h: 3 }];
  for (let seed = 1; seed < 40; seed++) {
    const s = findSpot({ cols: 10, rows: 6, blocked, sizes: ['1x1', '3x3', '6x4'], rng: mulberry32(seed) });
    assert.deepEqual([s.w, s.h], [3, 3]);
    assert.ok(!blocked.some((b) => s.x < b.x + b.w && s.x + s.w > b.x && s.y < b.y + b.h && s.y + s.h > b.y));
  }
  assert.equal(findSpot({ cols: 4, rows: 6, blocked, sizes: ['1x1'], rng: Math.random }), null);
});
