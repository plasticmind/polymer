#!/usr/bin/env node
// Describe tracker modules: node tools/read-module.js song.it [--order 3] [--rows 16]
// Without --order, it prints an overview. With it, each part of that pattern is written as Strudel mini-notation.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { nameOf, readModule, study, toMini } from './modules.js';

const args = process.argv.slice(2);
const flag = (name, otherwise) => { const i = args.indexOf(`--${name}`); return i < 0 ? otherwise : args.splice(i, 2)[1]; };
const order = flag('order', null);
const perBar = Number(flag('rows', 16));
if (!args.length) { console.error('Usage: node tools/read-module.js <file.mod|file.s3m|file.it> [--order n] [--rows 16]'); process.exit(1); }

for (const path of args) {
  try {
    const song = readModule(readFileSync(path));
    const s = study(song);
    const time = `${Math.floor(s.seconds / 60)}:${String(Math.round(s.seconds % 60)).padStart(2, '0')}`;
    console.log(`\n${basename(path)}: "${song.title}" ${song.format}, ${time}, ${s.bpm} bpm, ${s.key ? `${s.key.name} (${s.key.fit.toFixed(2)})` : 'no key'}, ${song.channels} channels, ${s.notes.length} notes, ${s.parts.length} sounds, ${s.parts.filter((p) => p.pitched).length} pitched${s.arranged ? '' : ', no order list'}`);
    if (args.length > 1) continue;
    if (order === null) {
      if (song.message) console.log(`\nMessage:\n${song.message}`);
      if (s.tempos.length > 1) console.log(`Tempo changes: ${s.tempos.slice(0, 12).map((t) => `row ${t.row}: ${t.now}`).join(', ')}`);
      console.log(`Orders: ${s.orders.filter((o) => o < 254).join(' ')}${s.arranged ? '' : ' (no order list, so these are the patterns by number)'}`);
      for (const p of s.parts) {
        const heard = p.notes.map((n) => n.heard);
        const [low, high] = [heard.reduce((a, b) => Math.min(a, b)), heard.reduce((a, b) => Math.max(a, b))];
        console.log(`  ${String(p.sample).padStart(3)} ${p.role.padEnd(5)} ${String(p.notes.length).padStart(5)} notes  ${p.pitched ? `${nameOf(low)}..${nameOf(high)}` : '        '}  root ${p.root === null ? 'none' : nameOf(Math.round(p.root)).padEnd(4)}  ch ${[...new Set(p.notes.map((n) => n.ch + 1))].join(',')}  "${p.name}"`);
      }
    } else {
      const part = play(s, Number(order));
      console.log(`Order ${order}, pattern ${part.pattern}, ${part.rows} rows`);
      for (const p of s.parts) {
        const inside = p.notes.filter((n) => n.row >= part.row && n.row < part.row + part.rows);
        if (inside.length) console.log(`\n// ${p.role} ${p.sample} "${p.name}"\n${toMini(inside, part.row, part.rows, perBar)}`);
      }
    }
  } catch (e) {
    console.log(`\n${basename(path)}: ${e.message}`);
  }
}
function play(s, n) {
  const all = s.sections;
  const found = all.find((p) => p.order === n);
  if (!found) throw new Error(`Order ${n} does not play. The song has ${all.length} sections.`);
  return found;
}
