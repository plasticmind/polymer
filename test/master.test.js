import test from 'node:test';
import assert from 'node:assert/strict';
import { masterSettings } from '../src/audio/master.js';

test('a track without master() gets a mix that changes nothing', () => {
  assert.ok(Object.values(masterSettings()).every((v) => v === 0));
});

test('master() keeps each setting in its range and ignores the rest', () => {
  const asked = masterSettings({ low: 40, mud: -40, width: 3, drive: -1, loud: 'x', air: 2.5, volume: 9 });
  assert.deepEqual(asked, { low: 9, mud: -9, bite: 0, air: 2.5, width: 1, drive: 0, punch: 0, loud: 0 });
});
