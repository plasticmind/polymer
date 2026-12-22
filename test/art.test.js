import test from 'node:test';
import assert from 'node:assert/strict';
import { silhouette } from '../src/art.js';

const n = 40;
const box = (x0, y0, x1, y1, rgb) => {
  const alpha = new Uint8Array(n * n), px = rgb && new Uint8Array(n * n * 4);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { alpha[y * n + x] = 255; if (px) px.set([...rgb, 255], (y * n + x) * 4); }
  return { alpha, px };
};
const at = (solid, x, y) => solid[y * n + x] > 127;

test('eyes become holes, and pupils are solid again', () => {
  const s = silhouette([box(4, 4, 36, 36, [250, 210, 40]), box(10, 10, 18, 18, [255, 255, 255]), box(12, 12, 15, 15, [0, 0, 0])], n);
  assert.deepEqual([at(s, 6, 6), at(s, 11, 11), at(s, 13, 13), at(s, 1, 1)], [true, false, true, false]);
});

test('a fill inside its outline stays solid', () => {
  const s = silhouette([box(4, 4, 36, 36, [0, 0, 0]), box(6, 6, 34, 34, [200, 30, 30]), box(12, 12, 18, 18, [0, 0, 0])], n);
  assert.deepEqual([at(s, 5, 5), at(s, 8, 8), at(s, 14, 14)], [true, true, false]);
});

test('parts of the same color, or side by side, join into one shape', () => {
  const same = silhouette([box(4, 4, 36, 36, [20, 20, 20]), box(10, 10, 16, 16, [30, 30, 30])], n);
  assert.ok(at(same, 12, 12));
  const beside = silhouette([box(4, 4, 20, 36), box(20, 4, 36, 36)], n);
  assert.ok(at(beside, 8, 8) && at(beside, 30, 30));
});
