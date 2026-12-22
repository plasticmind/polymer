import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceField, edgeField, loopNoise, packShapes, polar, Springs } from '../src/visual/shapes.js';

const square = (n, pad) => ({ w: n, h: n, inside: Uint8Array.from({ length: n * n }, (_, i) => (Math.min(i % n, n - 1 - (i % n), Math.floor(i / n), n - 1 - Math.floor(i / n)) >= pad ? 1 : 0)) });

test('the distance field measures to the nearest edge', () => {
  const { inside, w, h } = square(21, 4);
  const d = distanceField(inside, w, h);
  assert.equal(d[0], 0);
  assert.equal(d[10 * 21 + 4], 1);
  assert.equal(d[10 * 21 + 10], 7);
});

test('packed shapes stay inside, never touch, and repeat for a seed', () => {
  const mask = square(80, 6);
  const spots = packShapes(mask, { count: 120, min: 1.5, max: 6, gap: 0.5, seed: 4 });
  assert.ok(spots.length > 60, `${spots.length}`);
  spots.forEach((p, i) => {
    assert.ok(Math.min(p.x, p.y, 80 - p.x, 80 - p.y) - p.r >= 5, 'inside');
    for (const q of spots.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= p.r + q.r - 1e-6, 'apart');
  });
  assert.deepEqual(packShapes(mask, { count: 120, min: 1.5, max: 6, gap: 0.5, seed: 4 }), spots);
  assert.deepEqual(packShapes({ inside: new Uint8Array(1), w: 1, h: 1 }), []);
});

test('looping noise repeats and has no jump at the seam', () => {
  for (const y of [0, 0.4, 7]) {
    assert.ok(Math.abs(loopNoise(0, 1, y) - loopNoise(1, 1, y)) < 1e-9);
    let most = 0, range = 0;
    for (let i = 0; i < 200; i++) { most = Math.max(most, Math.abs(loopNoise(((i + 1) % 200) / 200, 1, y) - loopNoise(i / 200, 1, y))); range = Math.max(range, Math.abs(loopNoise(i / 200, 1, y))); }
    assert.ok(most < 0.1 && range > 0.05, `${most} ${range}`);
  }
});

test('springs fly from a push, come home, and survive a long frame', () => {
  const s = new Springs([{ x: 10, y: 0 }, { x: 500, y: 0 }]);
  s.push(0, 0, 400, 100);
  s.step(1 / 60);
  assert.ok(s.items[0].x > 11, 'pushed away');
  assert.equal(s.items[1].x, 500);
  for (let i = 0; i < 400; i++) s.step(i === 3 ? 5 : 1 / 60);
  assert.ok(Math.abs(s.items[0].x - 10) < 0.05 && Math.abs(s.items[0].turn) < 0.05);
  s.pull(0, 0, 4000, 100, 1 / 60);
  s.step(1 / 60);
  assert.ok(s.items[0].x < 10, 'pulled in');
});

test('a polar layout moves outward by even turns', () => {
  const items = polar(200, { step: 0.3, radius: 50, inner: 5, power: 1 });
  assert.equal(items.length, 200);
  items.slice(1).forEach((p, i) => {
    assert.ok(p.r > items[i].r && p.r <= 50 && p.r >= 5);
    assert.ok(Math.abs(p.a - items[i].a - 0.3) < 1e-9);
    assert.ok(Math.abs(Math.hypot(p.x, p.y) - p.r) < 1e-9);
  });
});

test('an edge field knows the inside, the outside, and the holes', () => {
  // A ring: 40 pixels square, with a hole 12 wide in the middle.
  const n = 40, pad = 10, size = n + pad * 2;
  const mask = Uint8Array.from({ length: n * n }, (_, i) => {
    const [x, y] = [i % n, Math.floor(i / n)];
    const hole = x >= 14 && x < 26 && y >= 14 && y < 26;
    return x >= 4 && x < 36 && y >= 4 && y < 36 && !hole ? 255 : 0;
  });
  const field = edgeField(mask, n, pad);
  const at = (x, y) => [0, 1].map((k) => field[((y + pad) * size + x + pad) * 2 + k]);
  assert.ok(Math.abs(at(-6, 20)[0] - 9.5) < 0.6, `outside ${at(-6, 20)}`);
  assert.ok(Math.abs(at(-6, 20)[1] - at(-6, 20)[0]) < 0.6);
  assert.ok(Math.abs(at(9, 20)[0] + 5) < 0.6, `inside ${at(9, 20)}`);
  assert.ok(at(20, 20)[0] > 5, `in the hole ${at(20, 20)}`);
  assert.ok(at(20, 20)[1] <= 0, 'the outer edge ignores the hole');
});
