import test from 'node:test';
import assert from 'node:assert/strict';
import { keyOf, OFF, pitchOf, play, readModule, study, toMini } from '../tools/modules.js';

// The same two-bar tune in three formats, built here so that no song has to ship with the lab.
const TUNE = [[0, 60], [4, 64], [8, 67], [12, 72], [16, 60]];
const BYTES = 4096;
/** A sawtooth that sounds middle C at `rate`. */
const wave = (rate) => Array.from({ length: BYTES }, (_, i) => Math.round((((i * 261.63) / rate) % 1) * 200 - 100));
const file = (size) => {
  const b = new Uint8Array(size);
  const v = new DataView(b.buffer);
  return { b, text: (at, s) => [...s].forEach((c, i) => { b[at + i] = c.charCodeAt(0); }), u16: (at, x) => v.setUint16(at, x, true), u16be: (at, x) => v.setUint16(at, x), u32: (at, x) => v.setUint32(at, x, true), put: (at, list) => b.set(list.map((x) => x & 255), at) };
};

function mod() {
  const f = file(1084 + 1024 + BYTES);
  f.text(0, 'tiny mod'); f.text(20, 'saw'); f.u16be(42, BYTES / 2); f.b[45] = 64;
  f.b[950] = 1; f.text(1080, 'M.K.');
  for (const [row, note] of TUNE) {
    const period = Math.round(428 / 2 ** ((note - 60) / 12));
    f.put(1084 + row * 16, [period >> 8, period & 255, 0x10, 0]);
  }
  f.put(1084 + 31 * 16 + 4, [0, 0, 0x0d, 0]); // the pattern ends after row 31
  f.put(2108, wave(8287));
  return f.b;
}
function s3m() {
  const f = file(0x400 + BYTES);
  f.text(0, 'tiny s3m'); f.b[28] = 0x1a; f.b[29] = 16; f.text(44, 'SCRM');
  f.u16(32, 2); f.u16(34, 1); f.u16(36, 1); f.u16(42, 2); f.b[49] = 6; f.b[50] = 125;
  f.b.fill(255, 64, 96); f.b[64] = 0;
  f.put(96, [0, 255]); f.u16(98, 0x10); f.u16(100, 0x20);
  f.b[0x100] = 1; f.u16(0x10e, 0x40); f.u32(0x110, BYTES); f.b[0x11c] = 64; f.u32(0x120, 8363); f.text(0x130, 'saw'); f.text(0x14c, 'SCRS');
  let at = 0x202;
  for (let row = 0; row < 64; row++) {
    const hit = TUNE.find(([r]) => r === row);
    if (hit) { const n = hit[1] - 12; f.put(at, [0x20, (Math.floor(n / 12) << 4) | n % 12, 1]); at += 3; }
    if (row === 31) { f.put(at, [0x80, 3, 0]); at += 3; }
    at++;
  }
  f.put(0x400, wave(8363).map((x) => x + 128));
  return f.b;
}
function it() {
  const f = file(0x600 + BYTES);
  f.text(0, 'IMPM'); f.text(4, 'tiny it');
  f.u16(32, 2); f.u16(36, 1); f.u16(38, 1); f.b[50] = 6; f.b[51] = 125;
  f.put(192, [0, 255]); f.u32(194, 0x100); f.u32(198, 0x200);
  f.text(0x100, 'IMPS'); f.b[0x112] = 1; f.b[0x113] = 64; f.text(0x114, 'saw'); f.b[0x12e] = 1; f.u32(0x130, BYTES); f.u32(0x13c, 8363); f.u32(0x148, 0x600);
  f.u16(0x202, 32);
  let at = 0x208;
  for (let row = 0; row < 32; row++) {
    const hit = TUNE.find(([r]) => r === row);
    if (row === 0) { f.put(at, [0x81, 3, hit[1], 1]); at += 4; } // note and instrument
    else if (hit) { f.put(at, [0x81, 0x21, hit[1]]); at += 3; } // the same instrument again
    if (row === 24) { f.put(at, [0x81, 1, 255]); at += 3; } // note off
    at++;
  }
  f.put(0x600, wave(8363));
  return f.b;
}

for (const [format, make] of Object.entries({ MOD: mod, S3M: s3m, IT: it })) {
  test(`${format} modules give up their notes, tempo, and tuning`, () => {
    const song = readModule(make());
    assert.equal(song.format, format);
    assert.equal(song.title, `tiny ${format.toLowerCase()}`);
    const s = study(song);
    assert.deepEqual(s.notes.map((n) => [n.row, n.note]), TUNE);
    assert.equal(s.rows, 32);
    assert.equal(s.bpm, 125);
    assert.ok(Math.abs(s.seconds - 32 * 0.12) < 1e-6);
    assert.ok(Math.abs(pitchOf(song.samples[0]) - 60) < 0.2);
    assert.equal(s.key.name, 'c major');
    assert.equal(toMini(s.notes, 0, 32), '[c4 e4 g4 c5]\n[c4]');
  });
}

test('a note off ends the note, and a tune can loop back without playing forever', () => {
  const song = readModule(it());
  assert.equal(play(song).notes.at(-1).rows, 8);
  assert.ok(song.patterns[0][24].some((c) => c.note === OFF));
  song.patterns[0][31].push({ ch: 1, note: null, inst: 0, vol: null, fx: 'B', param: 0 });
  assert.equal(play(song).rows, 32);
});

test('the key follows how long each note sounds', () => {
  const scale = (notes) => notes.map((note) => ({ note, rows: 4 }));
  assert.equal(keyOf(scale([55, 58, 62, 67, 55, 57, 58, 60, 62, 63, 65, 55, 62])).name, 'g minor');
});

test('a file that is not a module says so', () => {
  assert.throws(() => readModule(new TextEncoder().encode('hello'.repeat(500))), /not a MOD, S3M, or IT/);
});

test('a sketch without an order list plays its patterns by number', () => {
  const song = readModule(it());
  assert.equal(play(song).arranged, true);
  song.orders = [255, 255];
  assert.equal(play(song).arranged, false);
  assert.equal(play(song).notes.length, TUNE.length);
});
