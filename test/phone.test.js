import test from 'node:test';
import assert from 'node:assert/strict';
import { lighten } from '../src/audio/engine.js';
import { Wall } from '../src/visual/wall.js';

/** A wall with nothing to draw on, and panels of these sizes. */
function phoneWall(sizes) {
  const wall = new Wall({ renderer: { free() {}, compile() {} }, engine: {}, pool: {}, evolution: {}, mixer: {}, gradients: {}, art: {} });
  Object.entries(sizes).forEach(([id, size]) => wall.sources.set(id, { id, code: '', title: id, sizes: [size] }));
  wall.solo = true;
  wall.layout(390, 660);
  return wall;
}

test('a phone shows one panel, and a swipe back returns to it', () => {
  const wall = phoneWall({ a: '3x3', b: '4x3', c: '4x4', tiny: '1x1' });
  const first = wall.panels[0].id;
  assert.equal(wall.panels.length, 1);
  const seen = new Set([first, wall.step(1), wall.step(1)]);
  assert.deepEqual([...seen].sort(), ['a', 'b', 'c'], 'small panels stay out of the deck');
  wall.step(-1);
  assert.equal(wall.step(-1), first);
});

test('the music changes the panel, unless you pinned it or arrived a moment ago', () => {
  const wall = phoneWall({ a: '3x3', b: '4x3', c: '4x4' });
  const { id } = wall.panels[0];
  wall.retile(0.3);
  assert.equal(wall.panels[0].id, id, 'too soon');
  wall.time += 20;
  wall.panels[0].pinned = true;
  wall.retile(0.3);
  assert.equal(wall.panels[0].id, id, 'pinned');
  wall.panels[0].pinned = false;
  wall.retile(0.3);
  assert.notEqual(wall.panels[0].id, id);
});

test('a phone plays fewer stacked voices, and leaves the event as it was', () => {
  const event = { s: 'supersaw', unison: 7, crush: 11 };
  assert.deepEqual(lighten(event), { s: 'supersaw', unison: 3 });
  assert.equal(event.unison, 7);
  assert.equal(lighten({ crush: 4 }).crush, 4, 'a crush that you can hear stays');
});
