/**
 * Reads the song inside a tracker module: MOD, S3M, or IT. Works in Node and in a browser.
 *
 * Every format becomes the same shape: { format, title, message, channels, speed, tempo, orders, patterns, samples }.
 * A pattern is a list of rows, and a row is a list of cells: { ch, note, inst, vol, fx, param }.
 * Notes are MIDI numbers, with 60 for middle C. OFF ends a note. Effects use the letters of S3M and IT.
 */
export const OFF = -1;

export function readModule(buffer) {
  const file = reader(buffer);
  if (file.text(0, 4) === 'IMPM') return readIt(file);
  if (file.size > 48 && file.text(44, 4) === 'SCRM') return readS3m(file);
  return readMod(file);
}

function reader(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    bytes, size: bytes.length,
    u8: (at) => (at < bytes.length ? bytes[at] : 0),
    u16: (at) => (at + 1 < bytes.length ? view.getUint16(at, true) : 0),
    u16be: (at) => (at + 1 < bytes.length ? view.getUint16(at) : 0),
    u32: (at) => (at + 3 < bytes.length ? view.getUint32(at, true) : 0),
    /** Text up to the first zero, without the control characters that people used to draw boxes. */
    text(at, length) {
      let s = '';
      for (let i = at; i < Math.min(at + length, bytes.length) && bytes[i]; i++) s += bytes[i] < 32 || bytes[i] > 126 ? ' ' : String.fromCharCode(bytes[i]);
      return s.trimEnd();
    },
  };
}

// --- MOD
// Effects by number, as the letters that S3M and IT use. The rest are not needed to read a song.
const MOD_FX = { 0: 'J', 1: 'F', 2: 'E', 3: 'G', 4: 'H', 5: 'L', 6: 'K', 7: 'R', 9: 'O', 10: 'D', 11: 'B', 13: 'C' };
function readMod(f) {
  const tag = f.text(1080, 4);
  const channels = /^(M\.K\.|M!K!|FLT4|N\.T\.)$/.test(tag) ? 4 : /^(OCTA|CD81|FLT8)$/.test(tag) ? 8 : Number(tag.match(/^(\d)CHN$/)?.[1] ?? tag.match(/^(\d\d)C[HN]$/)?.[1] ?? 0);
  const old = !channels; // the first modules had 15 samples and no tag
  const count = old ? 15 : 31;
  const head = 20 + count * 30;
  const length = f.u8(head);
  // A MOD without a tag has nothing to recognize, so check that its volumes and order list make sense.
  const sane = f.size >= head + 130 && length > 0 && length <= 128
    && (!old || Array.from({ length: count }, (_, i) => f.u8(45 + i * 30)).every((v) => v <= 64) && Array.from({ length: 128 }, (_, i) => f.u8(head + 2 + i)).every((p) => p < 64));
  if (!sane) throw new Error('This file is not a MOD, S3M, or IT module.');
  const samples = Array.from({ length: count }, (_, i) => {
    const at = 20 + i * 30;
    const fine = f.u8(at + 24) & 15;
    const loop = f.u16be(at + 28) * 2;
    return {
      name: f.text(at, 22), length: f.u16be(at + 22) * 2, volume: Math.min(64, f.u8(at + 25)),
      loop: loop > 2 ? [f.u16be(at + 26) * 2, loop] : null, rate: 8287 * 2 ** ((fine > 7 ? fine - 16 : fine) / 96),
    };
  });
  const list = Array.from({ length: 128 }, (_, i) => f.u8(head + 2 + i));
  const total = Math.max(...list) + 1;
  const wide = channels || 4;
  const start = head + (old ? 130 : 134);
  const patterns = Array.from({ length: total }, (_, p) => Array.from({ length: 64 }, (_, row) => {
    const cells = [];
    for (let ch = 0; ch < wide; ch++) {
      const at = start + ((p * 64 + row) * wide + ch) * 4;
      const [a, b, c, param] = [f.u8(at), f.u8(at + 1), f.u8(at + 2), f.u8(at + 3)];
      const period = ((a & 15) << 8) | b;
      const cell = { ch, note: period ? Math.round(60 + 12 * Math.log2(428 / period)) : null, inst: (a & 0xf0) | (c >> 4), vol: null, fx: '', param };
      const fx = c & 15;
      if (fx === 12) cell.vol = Math.min(64, param);
      else if (fx === 15) cell.fx = param < 32 ? 'A' : 'T';
      else if (fx || param) cell.fx = MOD_FX[fx] ?? '';
      if (fx === 13) cell.param = (param >> 4) * 10 + (param & 15);
      if (cell.note !== null || cell.inst || cell.fx || cell.vol !== null) cells.push(cell);
    }
    return cells;
  }));
  let at = start + total * wide * 256;
  for (const s of samples) {
    s.data = pcm(f, at, s.length, { signed: true });
    at += s.length;
  }
  return { format: 'MOD', title: f.text(0, 20), message: '', channels: wide, speed: 6, tempo: 125, orders: list.slice(0, length), patterns, samples };
}

// --- S3M
const letter = (n) => (n > 0 && n < 27 ? String.fromCharCode(64 + n) : '');
function readS3m(f) {
  const [orderCount, sampleCount, patternCount] = [f.u16(32), f.u16(34), f.u16(36)];
  const used = Array.from({ length: 32 }, (_, i) => f.u8(64 + i) < 128);
  const list = Array.from({ length: orderCount }, (_, i) => f.u8(96 + i));
  const at = 96 + orderCount;
  const signed = f.u16(42) === 1;
  const samples = Array.from({ length: sampleCount }, (_, i) => {
    const s = f.u16(at + i * 2) * 16;
    const flags = f.u8(s + 31);
    const [length, from, to] = [f.u32(s + 16), f.u32(s + 20), f.u32(s + 24)];
    const wave = f.u8(s) === 1;
    return {
      name: f.text(s + 48, 28), length: wave ? length : 0, volume: f.u8(s + 28), rate: f.u32(s + 32) || 8363,
      loop: flags & 1 && to > from ? [from, to - from] : null,
      data: wave ? pcm(f, ((f.u8(s + 13) << 16) | f.u16(s + 14)) * 16, length, { signed, wide: Boolean(flags & 4) }) : null,
    };
  });
  const patterns = Array.from({ length: patternCount }, (_, i) => {
    let p = f.u16(at + (sampleCount + i) * 2) * 16;
    const rows = Array.from({ length: 64 }, () => []);
    if (!p) return rows;
    p += 2;
    for (let row = 0; row < 64 && p < f.size;) {
      const what = f.u8(p++);
      if (!what) { row++; continue; }
      const cell = { ch: what & 31, note: null, inst: 0, vol: null, fx: '', param: 0 };
      if (what & 32) {
        const n = f.u8(p++);
        cell.inst = f.u8(p++);
        if (n === 254) cell.note = OFF;
        else if (n < 254) cell.note = (n >> 4) * 12 + (n & 15) + 12;
      }
      if (what & 64) { const v = f.u8(p++); if (v <= 64) cell.vol = v; }
      if (what & 128) { cell.fx = letter(f.u8(p++)); cell.param = f.u8(p++); }
      if (cell.fx === 'C') cell.param = (cell.param >> 4) * 10 + (cell.param & 15);
      if (used[cell.ch]) rows[row].push(cell);
    }
    return rows;
  });
  return { format: 'S3M', title: f.text(0, 28), message: '', channels: used.filter(Boolean).length, speed: f.u8(49) || 6, tempo: f.u8(50) || 125, orders: list, patterns, samples };
}

// --- IT
function readIt(f) {
  const [orderCount, instrumentCount, sampleCount, patternCount, , cmwt, flags] = [32, 34, 36, 38, 40, 42, 44].map(f.u16);
  const list = Array.from({ length: orderCount }, (_, i) => f.u8(192 + i));
  const at = 192 + orderCount;
  const sampleList = Array.from({ length: sampleCount }, (_, i) => {
    const s = f.u32(at + (instrumentCount + i) * 4);
    const flag = f.u8(s + 18);
    const length = flag & 1 ? f.u32(s + 48) : 0;
    const from = f.u32(s + 72);
    const how = { signed: Boolean(f.u8(s + 46) & 1), wide: Boolean(flag & 2) };
    return {
      name: f.text(s + 20, 26) || f.text(s + 4, 12), length, volume: f.u8(s + 19), rate: f.u32(s + 60) || 8363,
      loop: flag & 16 ? [f.u32(s + 52), f.u32(s + 56) - f.u32(s + 52)] : null,
      data: length ? (flag & 8 ? unpack(f, from, length, how.wide, Boolean(f.u8(s + 46) & 4)) : pcm(f, from, length, how)) : null,
    };
  });
  // An instrument picks a sample for each key, and can move the note.
  const instruments = flags & 4 ? Array.from({ length: instrumentCount }, (_, i) => {
    const s = f.u32(at + i * 4);
    return { name: f.text(s + 32, 26) || f.text(s + 4, 12), keys: Array.from({ length: 120 }, (_, k) => [f.u8(s + 64 + k * 2), f.u8(s + 65 + k * 2)]) };
  }) : null;
  const patterns = Array.from({ length: patternCount }, (_, i) => {
    let p = f.u32(at + (instrumentCount + sampleCount + i) * 4);
    if (!p) return Array.from({ length: 64 }, () => []);
    const rows = Array.from({ length: Math.min(200, f.u16(p + 2)) }, () => []);
    p += 8;
    const last = Array.from({ length: 64 }, () => ({ mask: 0, note: null, inst: 0, vol: null, fx: '', param: 0 }));
    for (let row = 0; row < rows.length && p < f.size;) {
      const what = f.u8(p++);
      if (!what) { row++; continue; }
      const ch = (what - 1) & 63;
      const was = last[ch];
      if (what & 128) was.mask = f.u8(p++);
      const { mask } = was;
      const cell = { ch, note: null, inst: 0, vol: null, fx: '', param: 0 };
      if (mask & 1) { const n = f.u8(p++); was.note = n < 120 ? n : OFF; }
      if (mask & 2) was.inst = f.u8(p++);
      if (mask & 4) { const v = f.u8(p++); was.vol = v <= 64 ? v : null; }
      if (mask & 8) { was.fx = letter(f.u8(p++)); was.param = f.u8(p++); }
      if (mask & 0x11) cell.note = was.note;
      if (mask & 0x22) cell.inst = was.inst;
      if (mask & 0x44) cell.vol = was.vol;
      if (mask & 0x88) [cell.fx, cell.param] = [was.fx, was.param];
      rows[row].push(cell);
    }
    return rows;
  });
  const message = f.u16(46) & 1 ? messageOf(f, f.u32(56), f.u16(54)) : '';
  const channels = new Set(patterns.flat(2).filter((c) => c.note !== null).map((c) => c.ch)).size;
  return { format: 'IT', title: f.text(4, 26), message, channels, speed: f.u8(50) || 6, tempo: f.u8(51) || 125, orders: list, patterns, samples: sampleList, instruments, cmwt };
}
const messageOf = (f, at, length) => Array.from(f.bytes.subarray(at, at + length), (b) => (b === 13 ? '\n' : b >= 32 && b < 127 ? String.fromCharCode(b) : b ? ' ' : '')).join('').trim();

// --- sample data, as numbers from -1 to 1
const MOST = 400000; // enough to hear the pitch of any sample
function pcm(f, at, length, { signed = false, wide = false } = {}) {
  const n = Math.max(0, Math.min(length, MOST, Math.floor((f.size - at) / (wide ? 2 : 1))));
  return Float32Array.from({ length: n }, (_, i) => {
    const v = wide ? f.u16(at + i * 2) : f.u8(at + i);
    const half = wide ? 32768 : 128;
    return ((signed ? (v >= half ? v - half * 2 : v) : v - half)) / half;
  });
}

/** Impulse Tracker's own compression: blocks of differences, with a bit width that changes as it goes. */
function unpack(f, at, length, wide, twice) {
  const out = new Float32Array(Math.min(length, MOST));
  const [full, blockSize, half, small, step] = wide ? [17, 0x4000, 32768, 4, 16] : [9, 0x8000, 128, 3, 8];
  let done = 0;
  while (done < out.length && at + 2 < f.size) {
    const size = f.u16(at);
    let bit = (at + 2) * 8;
    const end = bit + size * 8;
    at += 2 + size;
    const read = (n) => { let v = 0; for (let i = 0; i < n; i++, bit++) v |= ((f.u8(bit >> 3) >> (bit & 7)) & 1) << i; return v; };
    let width = full;
    let [d1, d2] = [0, 0];
    for (let i = 0; i < blockSize && done < out.length && bit < end;) {
      let v = read(width);
      if (width < 7) {
        if (v === 1 << (width - 1)) { const w = read(small) + 1; width = w < width ? w : w + 1; continue; }
      } else if (width < full) {
        const edge = ((1 << step) - 1 >> (full - width)) - step / 2;
        if (v > edge && v <= edge + step) { v -= edge; width = v < width ? v : v + 1; continue; }
      } else if (v & (1 << step)) { width = (v + 1) & 255; continue; }
      const bits = Math.min(width, step);
      const delta = (v << (32 - bits)) >> (32 - bits);
      const wrap = (x) => ((x + half) & (half * 2 - 1)) - half;
      d1 = wrap(d1 + delta);
      d2 = wrap(d2 + d1);
      out[done++] = (twice ? d2 : d1) / half;
      i++;
    }
  }
  return out;
}

// --- what the song does
/** Follow the order list, with its jumps and tempo changes. Returns every note with its time in rows and seconds. */
export function play(song, mostRows = 20000) {
  let { speed, tempo } = song;
  // A sketch can have patterns but no order list. Play its patterns by number.
  const arranged = song.orders.some((p) => song.patterns[p]);
  const orders = arranged ? song.orders : song.patterns.map((_, i) => i);
  const notes = [];
  const parts = []; // { order, pattern, row, rows }
  const seen = new Set();
  const ringing = new Map();
  const tempos = [];
  let [order, first, row, seconds] = [0, 0, 0, 0];
  const last = new Map(); // the instrument that each channel used last
  const instOf = (cell) => { if (cell.inst) last.set(cell.ch, cell.inst); return last.get(cell.ch) ?? 0; };
  const release = (ch) => { const n = ringing.get(ch); if (n) { n.rows = row - n.row; n.seconds = seconds - n.time; ringing.delete(ch); } };
  while (order < orders.length && row < mostRows) {
    const p = orders[order];
    if (p === 255) break;
    const rows = song.patterns[p];
    if (p === 254 || !rows || seen.has(`${order} ${first}`)) { if (rows && p !== 254) break; order++; first = 0; continue; }
    seen.add(`${order} ${first}`);
    const part = { order, pattern: p, row, rows: 0 };
    parts.push(part);
    let [jump, skip] = [null, null];
    for (let r = first; r < rows.length; r++) {
      let extra = 0;
      for (const c of rows[r]) {
        if (c.fx === 'A' && c.param) speed = c.param;
        if (c.fx === 'T' && c.param >= 32) tempo = c.param;
        if (c.fx === 'B') jump = c.param;
        if (c.fx === 'C') skip = c.param;
        if (c.fx === 'S' && c.param >> 4 === 14) extra = c.param & 15;
      }
      const now = `${speed}/${tempo}`;
      if (tempos.at(-1)?.now !== now) tempos.push({ row, now, speed, tempo });
      for (const c of rows[r]) {
        const inst = instOf(c);
        if (c.note === null) continue;
        if (c.note !== OFF && c.fx === 'G' && ringing.has(c.ch)) { /* a slide to a new note is still a new note in the tune */ }
        release(c.ch);
        if (c.note === OFF) continue;
        const [key, sample] = soundOf(song, inst, c.note);
        const n = { row, time: seconds, ch: c.ch, inst, sample, note: key, vol: c.vol ?? song.samples[sample - 1]?.volume ?? 64, fx: c.fx, param: c.param, order };
        notes.push(n);
        ringing.set(c.ch, n);
      }
      row++;
      part.rows++;
      seconds += ((speed * (1 + extra)) * 2.5) / tempo;
      if (jump !== null || skip !== null) break;
    }
    order = jump ?? order + 1;
    first = skip ?? 0;
  }
  for (const ch of [...ringing.keys()]) release(ch);
  return { notes, parts, tempos, orders, arranged, rows: row, seconds };
}
function soundOf(song, inst, note) {
  const key = song.instruments?.[inst - 1]?.keys[note];
  return key ? [key[0], key[1]] : [note, inst];
}

/** The pitch that a sample sounds at when the song plays middle C, or null for a drum or noise. */
export function pitchOf(sample) {
  const { data, loop, rate } = sample;
  if (!data || data.length < 256) return null;
  if (loop && loop[1] < 1200 && loop[1] > 7) { // a short loop is one or a few waves, so measure inside it
    const wave = data.subarray(loop[0], loop[0] + loop[1]);
    if (wave.length >= 8) {
      const long = Float32Array.from({ length: Math.max(4096, wave.length * 4) }, (_, i) => wave[i % wave.length]);
      return toMidi(period(long, 0), rate);
    }
  }
  // Skip the attack, and ask in three places. They must agree.
  const found = [0.12, 0.25, 0.4].map((at) => toMidi(period(data, Math.floor(data.length * at)), rate)).filter((x) => x !== null).sort((a, b) => a - b);
  if (found.length < 2) return null;
  const middle = found[found.length >> 1];
  return found.filter((x) => Math.abs(x - middle) < 0.6).length >= 2 ? middle : null;
}
const toMidi = (p, rate) => (p ? 69 + 12 * Math.log2(rate / p / 440) : null);
function period(data, from) {
  const size = Math.min(2048, (data.length - from) >> 1);
  if (size < 128) return null;
  const score = new Float32Array(size);
  let sum = 0;
  for (let lag = 1; lag < size; lag++) { // YIN: the difference between the wave and itself, moved
    let d = 0;
    for (let i = 0; i < size; i++) { const x = data[from + i] - data[from + i + lag]; d += x * x; }
    sum += d;
    score[lag] = sum ? (d * lag) / sum : 1;
  }
  for (let lag = 6; lag < size - 1; lag++) {
    if (score[lag] < 0.18 && score[lag] <= score[lag + 1]) {
      const [a, b, c] = [score[lag - 1], score[lag], score[lag + 1]];
      const bend = a - 2 * b + c;
      return lag + (bend ? (a - c) / (2 * bend) : 0);
    }
  }
  return null;
}

const NAMES = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'];
export const nameOf = (midi) => NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
/** The key that fits these notes best, by how long each pitch class sounds. */
export function keyOf(notes) {
  const heard = new Array(12).fill(0);
  for (const n of notes) heard[((n.note % 12) + 12) % 12] += Math.min(16, n.rows || 1);
  const mean = (a) => a.reduce((x, y) => x + y) / 12;
  const fit = (shape, root) => {
    const [mh, ms] = [mean(heard), mean(shape)];
    let [top, a, b] = [0, 0, 0];
    for (let i = 0; i < 12; i++) { const [x, y] = [heard[(i + root) % 12] - mh, shape[i] - ms]; top += x * y; a += x * x; b += y * y; }
    return top / Math.sqrt(a * b || 1);
  };
  return NAMES.flatMap((name, r) => [{ name: `${name} major`, fit: fit(MAJOR, r) }, { name: `${name} minor`, fit: fit(MINOR, r) }]).sort((x, y) => y.fit - x.fit)[0];
}

/** Sort the instruments into drums, bass, and tunes, with notes corrected for how each sample is tuned. */
export function study(song) {
  const run = play(song);
  const parts = new Map();
  for (const n of run.notes) {
    const key = n.sample;
    if (!parts.has(key)) parts.set(key, { sample: key, name: song.instruments?.[n.inst - 1]?.name || song.samples[key - 1]?.name || `sample ${key}`, notes: [] });
    parts.get(key).notes.push(n);
  }
  for (const p of parts.values()) {
    const sample = song.samples[p.sample - 1];
    const root = sample ? pitchOf(sample) : null;
    p.root = root;
    p.shift = root === null ? 0 : Math.round(root - 60);
    p.different = new Set(p.notes.map((n) => n.note)).size;
    const drummy = /kick|snare|\bhat|hihat|h-hat|clap|cymb|crash|ride|\btom|bass ?dr|\bbd|\bsd|\bhh|perc|conga|bongo|shak|tamb|drum|loop|stick/i.test(p.name);
    p.pitched = root !== null && !drummy ? true : !drummy && p.different > 3;
    for (const n of p.notes) n.heard = n.note + p.shift;
    const sorted = p.notes.map((n) => n.heard).sort((a, b) => a - b);
    p.middle = sorted[sorted.length >> 1];
    p.role = !p.pitched ? 'drum' : p.middle < 48 ? 'bass' : 'tune';
  }
  const tuned = [...parts.values()].filter((p) => p.pitched).flatMap((p) => p.notes.map((n) => ({ note: n.heard, rows: n.rows })));
  const { speed, tempo } = run.tempos[0] ?? song;
  return { ...run, sections: run.parts, bpm: Math.round((tempo * 6) / speed * 10) / 10, key: tuned.length ? keyOf(tuned) : null, parts: [...parts.values()].sort((a, b) => b.notes.length - a.notes.length) };
}

/** One instrument in some rows as Strudel mini-notation, `perBar` rows to a bar. Notes that start together become a chord. */
export function toMini(notes, from, rows, perBar = 16) {
  const at = new Map();
  for (const n of notes) if (n.row >= from && n.row < from + rows) at.set(n.row - from, [...new Set([...(at.get(n.row - from) ?? []), n.heard ?? n.note])].sort((a, b) => a - b));
  const bars = [];
  for (let b = 0; b < rows; b += perBar) {
    let out = [];
    for (let r = 0; r < perBar; r++) {
      const chord = at.get(b + r);
      out.push(!chord ? '~' : chord.length > 1 ? `[${chord.map(nameOf).join(',')}]` : nameOf(chord[0]));
    }
    while (out.length > 1 && out.length % 2 === 0 && out.every((x, i) => i % 2 === 0 || x === '~')) out = out.filter((_, i) => i % 2 === 0);
    bars.push(`[${out.join(' ')}]`);
  }
  return bars.join('\n');
}
