import test from 'node:test';
import assert from 'node:assert/strict';
import { bpmEdit, createLibrary, faderEdit, panelName, readBpm, renamePanel, renameTrack, trackName, trackStyle } from '../src/ui/library.js';
import { sortTracks } from '../src/ui/kinds.js';
import { trim } from '../src/visual/tiler.js';

const memory = () => { const m = new Map(); return { get: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null), set: (k, v) => m.set(k, JSON.stringify(v)) }; };
const builtin = [{ id: 'a', code: '// Alpha / techno / 130 bpm\nsetcpm(130/4)' }];
const make = (store) => createLibrary({ store, key: 't', builtin, nameOf: trackName, rename: renameTrack });

test('edits, duplicates, and deletions survive a reload', () => {
  const store = memory();
  const lib = make(store);
  lib.save('a', `${builtin[0].code}\n// edited`);
  const copy = lib.duplicate('a');
  const second = lib.duplicate('a');
  assert.deepEqual([lib.get(copy).name, lib.get(second).name], ['Alpha copy', 'Alpha copy 2']);
  assert.notEqual(copy, second);
  const undo = lib.discard(copy);
  assert.equal(make(store).get(copy), null);
  undo();
  assert.match(make(store).get(copy).code, /^\/\/ Alpha copy \/ techno \/ 130 bpm\nsetcpm.*\n\/\/ edited$/);
  lib.discard('a');
  assert.equal(make(store).get('a').code, builtin[0].code);
});

test('a draft never replaces the code that runs', () => {
  const lib = make(memory());
  lib.draft('a', 'broken(');
  assert.equal(lib.get('a').code, builtin[0].code);
  assert.equal(lib.get('a').draft, 'broken(');
  lib.save('a', builtin[0].code);
  assert.equal(lib.get('a').draft, undefined);
});

test('names round-trip through the code', () => {
  assert.deepEqual([trackName('// One / two / 3 bpm\nx'), trackStyle('// One / two / 3 bpm\nx')], ['One', 'two']);
  assert.equal(renameTrack('setcpm(30)\n\n\nx', 'Hi'), '// Hi\nsetcpm(30)\n\n\nx');
  assert.equal(renameTrack('// Old\n\n\nx', 'New'), '// New\n\n\nx');
  const code = renamePanel("panel('Old', { sizes: ['2x2'] });", "Jo's $1 rings");
  assert.equal(panelName(code), "Jo's $1 rings");
  assert.match(code, /sizes: \['2x2'\]/);
});

test('reads and edits the tempo, and ignores comments', () => {
  assert.equal(readBpm('// setcpm(10)\nsetcpm(138/4)'), 138);
  assert.equal(readBpm('setcps(0.5)'), 120);
  assert.equal(readBpm('s("bd")'), null);
  const apply = (code, bpm) => { const { from, to, insert } = bpmEdit(code, bpm); return code.slice(0, from) + insert + code.slice(to); };
  assert.equal(apply('// a\nsetcpm(138/4)\nx', 90), '// a\nsetcpm(90/4)\nx');
  assert.equal(apply('// a\ns("bd")', 90), '// a\nsetcpm(90/4)\ns("bd")');
});

test('a neighbor keeps its largest free part', () => {
  const t = { x: 2, y: 2, w: 4, h: 3 };
  assert.deepEqual(trim(t, { x: 5, y: 0, w: 3, h: 9 }), { x: 2, y: 2, w: 3, h: 3 });
  assert.deepEqual(trim(t, { x: 9, y: 0, w: 1, h: 1 }), t);
  assert.equal(trim(t, { x: 0, y: 0, w: 9, h: 9 }), null);
});

test('a fader move edits only that stem', () => {
  const apply = (code, name, gain) => { const e = faderEdit(code, name, gain); return e && code.slice(0, e.from) + e.insert + code.slice(e.to); };
  assert.equal(apply('setcpm(30)\nfaders({ kick: 0.79, bass: 1.9 })\nx', 'kick', 1.204), 'setcpm(30)\nfaders({ kick: 1.2, bass: 1.9 })\nx');
  assert.equal(apply('faders({ kick: .8, fx: 2 })', 'fx', 0.5), 'faders({ kick: .8, fx: 0.5 })');
  assert.equal(apply('faders({ kick: .8 })', 'lead', 2), 'faders({ kick: .8, lead: 2 })');
  assert.equal(apply('setcpm(30)\ns("bd")', 'kick', 2), 'setcpm(30)\nfaders({ kick: 2 })\ns("bd")');
  assert.equal(apply('faders({ kick: slider(1) })', 'kick', 2), null);
});

test('the track menu runs from slow to fast, with yours first and then drafts', () => {
  const t = (name, bpm, more) => ({ name, bpm, style: 'deep house', ...more });
  const items = [t('Fast', 140), t('Slow', 66), t('Mid', 126), t('Also mid', 126), t('Mine', 90, { own: true }), t('Draft', 100, { draft: true })];
  const names = (by) => sortTracks(items, by).filter((g) => g.items.length).map((g) => g.items.map((x) => x.name).join());
  assert.deepEqual(names('Tempo'), ['Mine', 'Draft', 'Slow', 'Also mid,Mid', 'Fast']);
  assert.deepEqual(names('Newest'), ['Mine', 'Draft', 'Also mid,Mid,Slow,Fast']);
  assert.deepEqual(names('Name'), ['Mine', 'Draft', 'Also mid,Fast,Mid,Slow']);
  assert.equal(sortTracks(items, 'Style').flatMap((g) => g.items).length, items.length);
});
