import test from 'node:test';
import assert from 'node:assert/strict';
import { Evolution } from '../src/evolution.js';

const make = (seed = 5) => {
  const e = new Evolution(seed);
  e.declare('petals', 3, 21, { step: 2, value: 9 });
  e.declare('spin', -1, 1, { value: 0 });
  return e;
};

test('mutates once per phrase boundary and stays in range', () => {
  const e = make();
  e.every = 4;
  for (let c = 0; c < 400; c += 0.05) e.tick(c, 0.016, {});
  assert.equal(e.generation, 99);
  for (const g of e.genes.values()) assert.ok(g.out >= g.min && g.out <= g.max);
});

test('the same seed gives the same lineage', () => {
  const [a, b, c] = [make(9), make(9), make(10)];
  for (let i = 0; i < 12; i++) [a, b, c].forEach((e) => e.mutate());
  assert.deepEqual(a.snapshot(), b.snapshot());
  assert.notDeepEqual(a.snapshot(), c.snapshot());
});

test('locked genes hold still', () => {
  const e = make();
  e.genes.get('spin').locked = true;
  for (let i = 0; i < 50; i++) e.mutate(1);
  assert.equal(e.genes.get('spin').base, 0);
});

test('routes push a gene with the audio source', () => {
  const e = make();
  Object.assign(e.genes.get('spin'), { source: 'kick', amount: 0.5 });
  e.tick(0, 0.016, { kick: 1 });
  assert.equal(e.genes.get('spin').out, 1);
  e.tick(0, 0.016, { kick: 0 });
  assert.equal(e.genes.get('spin').out, 0);
});

test('back returns to the previous generation', () => {
  const e = make();
  const before = e.snapshot();
  e.mutate(1);
  assert.ok(e.back());
  assert.deepEqual(e.snapshot(), before);
});

test('re-declaring a gene keeps its live value', () => {
  const e = make();
  e.genes.get('petals').base = 17;
  e.declare('petals', 3, 21, { step: 2, value: 9 });
  assert.equal(e.genes.get('petals').base, 17);
});

test('stopping and restarting the transport does not mutate', () => {
  const e = make();
  e.every = 4;
  e.tick(9, 0.016, {});
  e.tick(0, 0.016, {});
  assert.equal(e.generation, 0);
});
