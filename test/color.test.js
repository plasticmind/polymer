import test from 'node:test';
import assert from 'node:assert/strict';
import { ColorPool, contrast, normalize, palettes } from '../src/color.js';
import { mulberry32 } from '../src/rng.js';

test('picks follow the configured odds', () => {
  const pool = new ColorPool(palettes.find((p) => p.name === 'One in fifty'));
  const rng = mulberry32(7);
  const n = 40000;
  for (let i = 0; i < n; i++) pool.pick(rng());
  pool.weights.forEach((w, i) => assert.ok(Math.abs(pool.picks[i] / n - w) < 0.01, `swatch ${i}`));
});

test('bias pulls the odds toward swatches whose band is loud', () => {
  const pool = new ColorPool(palettes[0]);
  const bands = Array.from({ length: 64 }, (_, i) => (i < 10 ? 1 : 0));
  pool.bias = 1;
  for (let i = 0; i < 60; i++) pool.listen(bands);
  assert.ok(pool.live[0] > pool.weights[0] * 1.8);
  pool.bias = 0;
  for (let i = 0; i < 60; i++) pool.listen(bands);
  pool.live.forEach((w, i) => assert.ok(Math.abs(w - pool.weights[i]) < 1e-3));
});

test('moving a divider only changes its two neighbors', () => {
  const pool = new ColorPool(palettes[1]);
  const before = [...pool.weights];
  pool.shiftBoundary(1, 0.05);
  assert.ok(Math.abs(pool.weights[1] - before[1] - 0.05) < 1e-9);
  assert.ok(Math.abs(pool.weights[2] - before[2] + 0.05) < 1e-9);
  assert.ok(Math.abs(pool.weights[4] - before[4]) < 1e-9);
  pool.shiftBoundary(0, 99);
  assert.ok(pool.weights.every((w) => w >= 0));
  assert.ok(Math.abs(pool.weights.reduce((a, b) => a + b) - 1) < 1e-9);
});

test('drift keeps every swatch alive and the odds normalized', () => {
  const pool = new ColorPool(palettes[2]);
  const rng = mulberry32(3);
  for (let i = 0; i < 500; i++) pool.drift(rng, 0.8);
  assert.ok(pool.weights.every((w) => w > 0 && w < 0.95));
  assert.ok(Math.abs(pool.cumulative.at(-1) - 1) < 1e-9);
});

test('interface text is readable on every palette', () => {
  for (const p of palettes) assert.ok(contrast(p.ground, p.ink) >= 5.5, `${p.name} ${contrast(p.ground, p.ink)}`);
});

test('normalize handles all-zero weights', () => assert.deepEqual(normalize([0, 0]), [0.5, 0.5]));
