import test from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32, perlin, weighted } from '../src/rng.js';

test('Perlin noise is centered, bounded, and smooth', () => {
  let sum = 0;
  let [low, high] = [0, 0];
  for (let i = 0; i < 20000; i++) {
    const [x, y] = [(i % 141) * 0.37 - 20, Math.floor(i / 141) * 0.41 - 20];
    const v = perlin(x, y);
    sum += v;
    [low, high] = [Math.min(low, v), Math.max(high, v)];
    assert.ok(Math.abs(perlin(x + 0.001, y) - v) < 0.01, `jump at ${x}, ${y}`);
  }
  assert.ok(Math.abs(sum / 20000) < 0.05, `mean ${sum / 20000}`);
  assert.ok(low > -1.1 && low < -0.6 && high < 1.1 && high > 0.6, `${low} to ${high}`);
  assert.equal(perlin(3.4, 1.2), perlin(3.4, 1.2));
});

test('weighted picks follow the weights', () => {
  const rng = mulberry32(3);
  const hits = [0, 0, 0];
  for (let i = 0; i < 20000; i++) hits[weighted([1, 0, 3], rng())]++;
  assert.equal(hits[1], 0);
  assert.ok(Math.abs(hits[2] / 20000 - 0.75) < 0.02, `${hits}`);
});
