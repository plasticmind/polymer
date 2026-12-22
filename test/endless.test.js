import test from 'node:test';
import assert from 'node:assert/strict';
import { stack, note, s } from '@strudel/core';
import { mini } from '@strudel/mini';
import { Endless } from '../src/audio/endless.js';
import { midiOf } from '../src/audio/stems.js';

const m = (x) => mini(x);
const song = () => stack(
  s(m('bd*4')).orbit(1),
  s(m('hh*16')).gain(0.4).orbit(2),
  note(m('<d2 bb1 g1 a1>')).struct(m('x*8')).s('sawtooth').lpf(500).orbit(3),
  note(m('[d4 f4 a4 f4]*2')).s('sawtooth').lpf(2000).orbit(4),
  note(m('<[d3,f3,a3] [bb2,d3,f3] [g2,bb2,d3] [a2,c#3,e3]>')).s('sawtooth').orbit(5),
);
const list = (p, from, to) => p.queryArc(from, to).filter((h) => h.hasOnset())
  .map((h) => [(+h.whole.begin).toFixed(4), (+h.whole.end).toFixed(4), h.value.orbit, midiOf(h.value) ?? h.value.s, Math.round(h.value.cutoff ?? 0)].join(' ')).sort();

test('the first bars play as written', () => {
  assert.deepEqual(list(new Endless(7, 1).perform(song()), 0, 8), list(song(), 0, 8));
});

test('with no drift, the track never changes', () => {
  assert.deepEqual(list(new Endless(7, 0).perform(song()), 200, 208), list(song(), 200, 208));
});

test('one seed always gives the same performance, from any starting point', () => {
  const a = new Endless(7, 0.8).perform(song());
  const b = new Endless(7, 0.8).perform(song());
  list(a, 0, 160); // played from the start
  assert.deepEqual(list(a, 160, 176), list(b, 160, 176)); // against a jump straight to bar 160
});

test('another seed gives another performance', () => {
  assert.notDeepEqual(list(new Endless(7, 0.8).perform(song()), 64, 96), list(new Endless(8, 0.8).perform(song()), 64, 96));
});

test('small query windows give the same notes as one large window', () => {
  const p = new Endless(3, 1).perform(song());
  const parts = [];
  for (let t = 90; t < 98; t += 1 / 16) parts.push(...list(p, t, t + 1 / 16));
  assert.deepEqual(parts.sort(), list(p, 90, 98));
});

test('phrases keep changing over a long time', () => {
  const p = new Endless(11, 0.6).perform(song());
  const seen = new Set();
  for (let bar = 48; bar < 1072; bar += 8) seen.add(list(p, bar, bar + 8).map((x) => { const [b, ...rest] = x.split(' '); return [(b - bar).toFixed(3), ...rest].join(' '); }).join());
  assert.equal(seen.size, 128);
});

test('thin: 0 keeps every note of a running line', () => {
  const run = () => stack(song(), note(m('[e5 b4 d5 g4]*4')).s('square').orbit(6));
  for (const seed of [1, 2, 3, 4, 5]) {
    const e = new Endless(seed, 1);
    e.next = { thin: 0 };
    const p = e.perform(run());
    for (let bar = 0; bar < 256; bar++) assert.equal(new Set(p.queryArc(bar, bar + 1).filter((h) => h.hasOnset() && h.value.orbit === 6).map((h) => +h.whole.begin)).size, 16, `seed ${seed}, bar ${bar}`);
  }
});

const starts = (p, bar, n, orbit) => p.queryArc(bar, bar + n).filter((h) => h.hasOnset() && h.value.orbit === orbit);

test('a bridge drops the beat for one phrase, and then the beat returns', () => {
  let found = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const e = new Endless(seed, 1);
    const p = e.perform(song());
    for (let phrase = 4; phrase < 40; phrase++) {
      if (!e.bridge(phrase)) continue;
      found++;
      assert.equal(starts(p, phrase * 8, 8, 1).length, 0);
      assert.ok(starts(p, phrase * 8 + 8, 1, 1).length > 0);
      assert.ok(!e.bridge(phrase + 1));
    }
  }
  assert.ok(found > 10, `${found} bridges`);
});

test('the second voice sings only notes of the chord', () => {
  const e = new Endless(5, 1);
  e.next = { harmony: 0 };
  e.perform(song());
  let sung = 0;
  for (let bar = 32; bar < 256; bar++) for (const h of e.second(bar)) {
    sung++;
    assert.ok(e.plan(bar).bridge || e.chordAt(+h.whole.begin).has(((midiOf(h.value) % 12) + 12) % 12));
  }
  assert.ok(sung > 60, `${sung} notes`);
});

test('evolve() can hold every effect still', () => {
  const e = new Endless(5, 1);
  e.next = { space: 0, echo: 0, filter: 0, chorus: 0, counter: 0, bridge: 0 };
  const p = e.perform(song());
  for (let bar = 32; bar < 192; bar++) {
    assert.equal(e.second(bar).length + e.plan(bar).bridge, 0);
    for (const h of starts(p, bar, 1, 4)) assert.deepEqual([h.value.room, h.value.delay, h.value.hcutoff, h.value.cutoff], [undefined, undefined, undefined, 2000]);
  }
});

test('effects stay within safe limits', () => {
  const p = new Endless(9, 1).perform(song());
  for (const h of p.queryArc(8, 400)) {
    const v = h.value;
    assert.ok((v.room ?? 0) <= 0.9 && (v.delay ?? 0) <= 0.7 && (v.delayfeedback ?? 0) <= 0.75 && (v.pan ?? 0.5) >= 0 && (v.pan ?? 0.5) <= 1);
    assert.ok(Object.values(v).every((x) => typeof x !== 'number' || Number.isFinite(x)));
  }
});

test('the key never changes', () => {
  for (const seed of [1, 2, 3, 4]) {
    const p = new Endless(seed, 1).perform(song());
    const home = new Set(song().queryArc(0, 4).filter((h) => midiOf(h.value) !== undefined).map((h) => midiOf(h.value) % 12));
    for (const h of p.queryArc(8, 264)) if (midiOf(h.value) !== undefined) assert.ok(home.has(Math.round(midiOf(h.value)) % 12), `seed ${seed}, bar ${+h.whole.begin}`);
  }
});

test('an octave move takes a whole tune with it, and never goes too high', () => {
  const tune = (low) => stack(note(m('<[d2,a2,d3,f3] [g2,b2,d3,g3]>')).orbit(5), note(m(low ? '<[b4 g4 e4 b3] [e5 d5 b4 g4]>' : '<[b5 g5 e5 b4] [e6 d6 b5 g5]>')).orbit(4));
  const moves = { up: 0, down: 0 };
  for (const low of [true, false]) for (let seed = 1; seed <= 12; seed++) {
    const e = new Endless(seed, 1);
    e.next = { harmony: 0, notes: 0, thin: 0, counter: 0, bridge: 0, chorus: 0 };
    const p = e.perform(tune(low));
    for (let bar = 32; bar < 160; bar += 8) {
      const lead = (from) => from.queryArc(bar, bar + 8).filter((h) => h.value.orbit === 4 && h.hasOnset()).sort((a, b) => a.whole.begin - b.whole.begin).map((h) => midiOf(h.value));
      const [was, is] = [lead(tune(low)), lead(p)];
      if (!is.length) continue; // the lead rests
      const by = new Set(is.map((n, i) => n - was[i]));
      assert.equal(by.size, 1, `seed ${seed}, bar ${bar}: moved by ${[...by]}`);
      assert.ok(Math.max(...is) <= 88);
      if (by.has(12)) moves.up++;
      if (by.has(-12)) moves.down++;
    }
  }
  assert.ok(moves.up > 3 && moves.down > 3, JSON.stringify(moves));
});

test('rest: 0 and bridge: 0 keep every part playing', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const e = new Endless(seed, 1);
    e.next = { rest: 0, bridge: 0 };
    const p = e.perform(song());
    for (let bar = 0; bar < 256; bar += 8) assert.equal(new Set(p.queryArc(bar, bar + 8).filter((h) => h.hasOnset()).map((h) => h.value.orbit)).size, 5, `seed ${seed}, bar ${bar}`);
  }
});
