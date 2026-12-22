import { Fraction, Hap, Pattern, TimeSpan } from '@strudel/core';
import { clamp, perlin } from '../rng.js';
import { midiOf, STEMS } from './stems.js';

/**
 * Makes a looping track change for as long as it plays.
 *
 * Every note passes through here on its way out. What happens to it depends only on the
 * seed and the bar number, never on what was played before, so a seed always gives the
 * same performance. Slow Perlin curves over the bars decide how far each stem has moved.
 */
const [KICK, DRUMS, BASS, LEAD, PADS, FX] = [0, 1, 2, 3, 4, 5];
const PHRASE = 8;
const GROUP = 4;
const TONE = 1, LEVEL = 2, OCTAVE = 3, THIN = 4, VARY = 5, REST = 6, FILL = 7, SPACE = 8, ECHO = 9, CHORUS = 10, COUNTER = 11;
// Other orders for the four chords of a group. The last one stays, because it leads on.
const ORDERS = [[0, 2, 1, 3], [0, 0, 2, 3], [0, 1, 0, 3], [0, 2, 2, 3], [0, 1, 1, 3]];
// Where a second voice plays in a bar, in 48ths.
const RHYTHMS = [[0, 24], [12, 36], [0, 18, 36], [6, 18, 30, 42], [12, 24, 36]];
const SECTION = 6; // phrases. Each section has room for one bridge.
const DEFAULTS = {
  harmony: 1, notes: 1, thin: 1, rest: 1,
  space: 1, echo: 1, filter: 1, chorus: 1, counter: 1, bridge: 1,
  kick: 1, drums: 1, bass: 1, lead: 1, pads: 1, fx: 1,
};

export class Endless {
  constructor(seed = 1, depth = 0.6) {
    this.seed = seed;
    this.depth = depth;
    this.next = {};
    this.settings = DEFAULTS;
    this.groups = new Map();
    this.plans = new Map();
    this.lines = new Map();
  }

  reseed(seed) { this.seed = seed; this.forget(); }
  setDepth(depth) { this.depth = clamp(depth); this.forget(); }
  forget() { this.plans.clear(); this.lines.clear(); }

  /** A stable number from 0 to 1 for this seed and these whole numbers. */
  roll(...keys) {
    let h = Math.imul(this.seed | 0, 0x9e3779b1) ^ 0x5bd1e995;
    for (const k of keys) {
      h = Math.imul(h ^ (k | 0), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      h ^= h >>> 16;
    }
    return (h >>> 0) / 4294967296;
  }

  /** A slow curve from -1 to 1. Each stem and each kind of change has its own. */
  curve(kind, stem, x) {
    return clamp(1.5 * perlin(x + 0.31, this.roll(kind, stem) * 900 + 0.5), -1, 1);
  }

  /** How far the music may move at this bar. The track plays as written first. */
  amount(cycle) {
    return this.depth * clamp((cycle - 8) / 32);
  }

  /** What the track itself does in these four bars: the chords, and which stems play. */
  group(g) {
    if (this.groups.has(g)) return this.groups.get(g);
    const chords = [];
    const tune = new Set();
    const sung = new Set(); // the stems that play notes
    const bars = Array.from({ length: GROUP }, () => new Set());
    const busy = [0, 0, 0, 0, 0, 0]; // notes per bar
    const range = []; // the lowest and highest note of each stem
    const echoes = []; // the delay that each stem already uses
    let long = false;
    for (const h of this.source.queryArc(g * GROUP, (g + 1) * GROUP)) {
      if (!h.whole || !h.value || typeof h.value !== 'object') continue;
      const stem = stemOf(h.value);
      const [begin, end, note] = [+h.whole.begin, +h.whole.end, midiOf(h.value)];
      if (h.hasOnset()) bars[Math.floor(begin) - g * GROUP]?.add(stem);
      if (h.value.delay && !echoes[stem]) echoes[stem] = { delaytime: h.value.delaytime, delaysync: h.value.delaysync, delayfeedback: h.value.delayfeedback };
      if (stem < BASS || note === undefined) continue;
      sung.add(stem);
      range[stem] = [Math.min(range[stem]?.[0] ?? note, note), Math.max(range[stem]?.[1] ?? note, note)];
      if (h.hasOnset()) busy[stem] += 1 / GROUP;
      if (end - Math.floor(begin) > 1.01) long = true;
      if (stem === PADS || stem === BASS) chords.push([begin, end, mod12(Math.round(note))]);
      else tune.add(mod12(Math.round(note)));
    }
    const found = { chords, tune, sung, bars, long, echoes, busy, range };
    this.groups.set(g, found);
    if (this.groups.size > 48) this.groups.delete(this.groups.keys().next().value);
    return found;
  }

  /** Whether a whole phrase can move by an octave. A tune moves as one, so its shape never breaks, and nothing goes above E6. */
  fits(phrase, stem, octave) {
    let any = false;
    for (let bar = phrase * PHRASE; bar < (phrase + 1) * PHRASE; bar += GROUP) {
      const range = this.group(Math.floor(bar / GROUP)).range[stem];
      if (!range) continue;
      any = true;
      if (range[0] + octave < 48 || range[1] + octave > 88) return false;
    }
    return any;
  }

  /**
   * A bridge is one phrase without the beat, muffled at first, that opens up again.
   * It needs a kick on both sides, and something with a tune to carry it.
   */
  bridge(phrase) {
    const section = Math.floor(phrase / SECTION);
    if (phrase % SECTION !== 2 + Math.floor(this.roll(401, section) * (SECTION - 2)) || phrase < 4) return false;
    if (this.roll(402, section) > this.amount(phrase * PHRASE) * 1.25 * this.settings.bridge) return false;
    const g = phrase * PHRASE / GROUP;
    const tunes = (n) => [LEAD, PADS, FX].some((s) => this.group(n).sung.has(s));
    return this.group(g - 1).bars[3].has(KICK) && this.group(g + 2).bars[0].has(KICK) && tunes(g) && tunes(g + 1);
  }

  /** Every choice that holds for a whole bar. */
  plan(cycle) {
    if (this.plans.has(cycle)) return this.plans.get(cycle);
    const amount = this.amount(cycle);
    const phrase = Math.floor(cycle / PHRASE);
    const { settings } = this;
    const plan = { cycle, phrase, amount, bar: cycle, rest: -1, octave: [0, 0, 0, 0, 0, 0], thin: [], vary: [], chorus: [], echo: [], fill: false, bridge: 0, counter: false };
    if (amount > 0.02 && cycle >= 0) {
      const g = Math.floor(cycle / GROUP);
      const { bars, long } = this.group(g);
      // Another order for the chords, when no note is long enough to be cut in half.
      if (!long && this.roll(201, g) < amount * settings.harmony) {
        const order = ORDERS[Math.floor(this.roll(202, g) * ORDERS.length)];
        const same = order.every((from, to) => [BASS, LEAD, PADS, FX].every((s) => bars[from].has(s) === bars[to].has(s)));
        if (same) plan.bar = g * GROUP + order[cycle - g * GROUP];
      }
      const start = phrase * PHRASE / GROUP;
      const now = this.group(start).bars[0];
      if (this.bridge(phrase)) {
        plan.bridge = cycle % PHRASE + 1;
      }
      // One stem can sit out for a phrase, if enough of the others are playing.
      if (settings.rest && now.size >= 4 && !plan.bridge) {
        const before = phrase ? this.group(start - 1).bars[0] : now;
        const [low, stem] = [KICK, DRUMS, LEAD, PADS, FX]
          .filter((s) => now.has(s) && (s !== KICK || (before.has(KICK) && !this.bridge(phrase - 1))) && (settings.thin || (s !== LEAD && s !== FX))) // a kick that has just come back stays
          .map((s) => [this.curve(REST, s, phrase * 0.61) * settings[STEMS[s]], s]).sort((a, b) => a[0] - b[0])[0] ?? [0, -1];
        if (low < -0.62 + amount * 0.45 && (stem !== KICK || cycle % PHRASE < 4)) plan.rest = stem;
      }
      for (const s of [DRUMS, LEAD, FX]) {
        const own = amount * settings[STEMS[s]];
        plan.thin[s] = Math.max(0, this.curve(THIN, s, phrase * 0.43)) * own * 0.7 * (s === DRUMS ? 1 : settings.thin);
        plan.vary[s] = own * settings.notes * clamp(0.3 + this.curve(VARY, s, phrase * 0.47) * 0.6);
        const o = this.curve(OCTAVE, s, phrase * 0.39) * Math.min(1, own * 1.7);
        if (s !== DRUMS && Math.abs(o) > 0.34 && this.fits(phrase, s, o > 0 ? 12 : -12)) plan.octave[s] = o > 0 ? 12 : -12;
      }
      for (const s of [LEAD, PADS, FX]) {
        const own = amount * settings[STEMS[s]];
        plan.echo[s] = this.curve(ECHO, s, phrase * 0.49) * own * settings.echo;
        const c = this.curve(CHORUS, s, phrase * 0.53);
        // A busy part is dense enough already, and doubling it costs a lot of processing.
        plan.chorus[s] = s !== FX && amount > 0.15 && c > 0.1 && Math.max(this.group(start).busy[s], this.group(start + 1).busy[s]) <= 14 ? c * own * settings.chorus : 0;
      }
      plan.counter = settings.counter > 0 && amount > 0.2 && plan.rest !== LEAD
        && (plan.bridge > 4 || this.curve(COUNTER, LEAD, phrase * 0.57) > 0.5 - 0.45 * settings.counter);
      plan.fill = cycle % PHRASE === PHRASE - 1 && this.curve(FILL, DRUMS, phrase * 0.71) > -0.1 && amount > 0.15 || plan.bridge === PHRASE;
    }
    this.plans.set(cycle, plan);
    if (this.plans.size > 160) this.plans.delete(this.plans.keys().next().value);
    return plan;
  }

  /** Wrap a track. Settings that its code gave with evolve() apply from here on. */
  perform(source) {
    this.settings = { ...DEFAULTS, ...this.next };
    this.next = {};
    this.source = source;
    this.groups.clear();
    this.forget();
    return new Pattern((state) => {
      const cycle = Math.floor(+state.span.begin);
      if (!this.depth || cycle < 8) return source.query(state);
      const { bar } = this.plan(cycle);
      const haps = source.query(state);
      const second = this.second(cycle).flatMap((h) => cut(h, h.whole, state.span));
      if (bar === cycle) return [...haps.flatMap((h) => this.play(h, 0, state.span)), ...second];
      // The drums stay where they are, and everything with a pitch comes from another bar.
      const shift = Fraction(bar - cycle);
      const move = (span) => span.withTime((t) => t.sub(shift));
      const moved = source.query(state.withSpan((span) => span.withTime((t) => t.add(shift)))).map((h) => new Hap(h.whole && move(h.whole), move(h.part), h.value, h.context));
      return [
        ...haps.filter((h) => stemOf(h.value) < BASS).flatMap((h) => this.play(h, 0, state.span)),
        ...moved.filter((h) => stemOf(h.value) >= BASS).flatMap((h) => this.play(h, bar - cycle, state.span)),
        ...second,
      ];
    }).splitQueries();
  }

  /** Change one note. Returns the notes to play in its place. */
  play(hap, shift, span) {
    const v = hap.value;
    if (!hap.whole || !v || typeof v !== 'object') return [hap];
    const stem = stemOf(v);
    const begin = +hap.whole.begin;
    const plan = this.plan(Math.floor(begin));
    const { amount } = plan;
    if (plan.rest === stem) return [];
    if (plan.bridge && (stem === KICK || (stem === DRUMS && plan.bridge <= 4))) return [];
    const note = midiOf(v);
    if (amount <= 0.02) return [hap];
    const own = amount * this.settings[STEMS[stem]];
    const slot = Math.round((begin % 1) * 48);
    const two = plan.cycle % 2; // choices repeat every two bars, so a change is heard as a new riff
    const onBeat = slot % 12 === 0;
    if (plan.bridge && stem === BASS && slot) return [];
    if (!onBeat && this.roll(301, stem, plan.phrase, two, slot) < (plan.thin[stem] ?? 0)) return [];

    const next = { ...v };
    if (note !== undefined && typeof (v.note ?? v.freq) !== 'undefined') {
      let move = 0;
      if (slot && this.roll(302, stem, plan.phrase, two, slot) < (plan.vary[stem] ?? 0)) move += this.neighbor(note, begin + shift, this.roll(303, stem, plan.phrase, two, slot) < 0.5);
      const octave = plan.octave[stem];
      move += octave;
      if (stem === BASS && !onBeat && this.roll(304, plan.phrase, two, slot) < own * 0.16) move += 12;
      if (move) {
        next.note = note + move;
        delete next.freq;
      }
    }
    if (stem !== KICK) this.effects(next, v, stem, plan, begin);

    const changed = new Hap(hap.whole, hap.part, next, hap.context);
    const wide = plan.chorus[stem];
    if (wide && note !== undefined) {
      // A supersaw is a chorus already, so it spreads. Anything else gets a second copy, slightly out of tune, on the other side.
      if (v.s === 'supersaw') {
        // Past a quarter of a semitone, a chord stops sounding wide and starts sounding out of tune.
        const written = v.detune ?? v.n ?? 0.18;
        next.detune = Math.max(written, Math.min(0.24, written * (1 + wide)));
      }
      else {
        const [pan, gain] = [v.pan ?? 0.5, next.gain ?? 0.8];
        const copy = { ...next, note: midiOf(next) + 0.04 + 0.04 * wide, pan: clamp(pan + 0.25), gain: gain * 0.6 };
        delete copy.freq;
        Object.assign(next, { pan: clamp(pan - 0.25), gain: gain * 0.88 });
        return [changed, new Hap(hap.whole, hap.part, copy, hap.context)];
      }
    }
    // A drum roll into the next phrase.
    if (stem === DRUMS && plan.fill && slot >= 36 && this.roll(305, plan.phrase, slot) < 0.65) return halves(changed, span);
    return [changed];
  }

  /** Turn the knobs: level, filter, reverb, and echo. `v` is the note as written, and `next` is the note to change. */
  effects(next, v, stem, plan, begin) {
    const { settings } = this;
    const amount = plan.amount * settings[STEMS[stem]];
    if (v.cutoff) next.cutoff = clamp(v.cutoff * 2 ** (1.3 * amount * settings.filter * this.curve(TONE, stem, begin / 11)), 60, 16000);
    if (stem === BASS) return;
    next.gain = (next.gain ?? 0.8) * (1 + 0.3 * amount * this.curve(LEVEL, stem, begin / 13));

    // Reverb. A drum gets more only when it has some, so that the hats stay dry.
    const wet = this.curve(SPACE, stem, begin / 19) * amount * settings.space;
    const lift = plan.bridge ? 0.3 * settings.space : 0;
    const room = (v.room ?? 0) * (1 + 0.6 * wet) + (stem === DRUMS ? 0 : Math.max(0, wet) * 0.4 + lift);
    if (room > 0.02) next.room = Math.min(room, Math.max(0.9, v.room ?? 0));
    if (stem === DRUMS) return;

    // Echo. A stem has one delay, so a note without its own takes the setting of its neighbors.
    const own = this.group(Math.floor(plan.bar / GROUP)).echoes[stem];
    const last = plan.fill && begin % 1 >= 0.75 && settings.echo > 0; // throw the last beat of a phrase into the echo
    const send = (v.delay ?? 0) * (1 + 0.6 * plan.echo[stem]) + (stem === PADS ? 0 : Math.max(0, plan.echo[stem] - 0.08) * 0.5);
    const delay = Math.min(last && stem !== PADS ? Math.max(send, 0.5) : send, Math.max(0.7, v.delay ?? 0));
    if (delay > 0.02) {
      next.delay = delay;
      for (const [k, x] of Object.entries(own ?? {})) if (x !== undefined) next[k] ??= x;
      next.delayfeedback = Math.min((next.delayfeedback ?? 0.5) * (1 + 0.3 * plan.echo[stem]), Math.max(0.75, v.delayfeedback ?? 0));
    }

    // Filters. A bridge starts muffled and opens up. The bar before a new phrase loses its low end.
    if (plan.bridge && settings.filter) {
      const open = (begin % PHRASE) / PHRASE;
      next.cutoff = Math.min(16000, v.cutoff ? next.cutoff * 2 ** (-2 * (1 - open) * settings.filter) : 900 * 2 ** (4.2 * open));
    }
    if (plan.fill && settings.filter) next.hcutoff = Math.max(v.hcutoff ?? 0, 60 * 2 ** (3.6 * (begin % 1) * settings.filter));
  }

  /**
   * A second voice for the lead, in counterpoint. It has a rhythm of its own, moves against
   * the tune, and sings only notes of the chord that sounds at that moment.
   */
  second(cycle) {
    if (this.lines.has(cycle)) return this.lines.get(cycle);
    const plan = this.plan(cycle);
    const line = [];
    if (plan.counter) {
      const tune = this.source.queryArc(plan.bar, plan.bar + 1)
        .filter((h) => h.hasOnset() && stemOf(h.value) === LEAD && midiOf(h.value) !== undefined)
        .map((h) => ({ at: +h.whole.begin - plan.bar, note: Math.round(midiOf(h.value)), hap: h })).sort((a, b) => a.at - b.at);
      if (tune.length > 2) {
        const voice = tune[0].hap;
        const middle = tune.reduce((sum, t) => sum + t.note, 0) / tune.length;
        const center = middle + (middle > 64 ? -12 : 12);
        const slots = RHYTHMS[Math.floor(this.roll(403, plan.phrase) * RHYTHMS.length)];
        let was = center;
        slots.forEach((slot, i) => {
          const at = slot / 48;
          const pcs = this.chordAt(plan.bar + at);
          if (pcs.size < 3) return;
          const before = tune.filter((t) => t.at <= at + 0.001);
          const [now, then] = [before.at(-1) ?? tune[0], before.at(-2) ?? tune[0]];
          const want = was - Math.sign(now.note - then.note) * 3;
          let best = null;
          for (let p = Math.round(center) - 8; p <= center + 8; p++) {
            if (!pcs.has(mod12(p))) continue;
            const cost = Math.abs(p - want) + Math.abs(p - center) * 0.4 + (mod12(p) === mod12(now.note) ? 3 : 0) + ([1, 11].includes(mod12(p - now.note)) ? 12 : 0) + (p === was ? 2 : 0) + this.roll(405, plan.phrase, cycle % 4, slot, p) * 2;
            if (!best || cost < best.cost) best = { p, cost };
          }
          if (!best) return;
          was = best.p;
          const begin = Fraction(cycle).add(Fraction(slot).div(48));
          const whole = new TimeSpan(begin, Fraction(cycle).add(Fraction(slots[i + 1] ?? 48).div(48)));
          const v = { ...voice.value, note: was, gain: (voice.value.gain ?? 0.8) * 0.65, pan: 1 - (voice.value.pan ?? 0.3) };
          delete v.freq;
          if (v.cutoff) v.cutoff *= 0.7;
          const next = { ...v };
          this.effects(next, v, LEAD, plan, +begin);
          line.push(new Hap(whole, whole, next, voice.context));
        });
      }
    }
    this.lines.set(cycle, line);
    if (this.lines.size > 32) this.lines.delete(this.lines.keys().next().value);
    return line;
  }

  /** The pitch classes of the chord that sounds at this moment of the track as written. */
  chordAt(at) {
    const { chords } = this.group(Math.floor(at / GROUP));
    return new Set(chords.filter(([b, e]) => b <= at + 0.001 && e > at + 0.001).map((c) => c[2]));
  }

  /** The distance to the closest note of the chord that sounds now, or of the tune itself when there is no chord. */
  neighbor(note, at, up) {
    let pcs = this.chordAt(at);
    if (pcs.size < 3) pcs = this.group(Math.floor(at / GROUP)).tune;
    if (pcs.size < 3) return 0;
    for (let d = 1; d <= 6; d++) if (pcs.has(mod12(Math.round(note) + (up ? d : -d)))) return up ? d : -d;
    return 0;
  }

  /** What is going on at this bar, in words. */
  describe(cycle) {
    if (!this.depth) return 'As written';
    const plan = this.plan(Math.floor(cycle));
    if (plan.amount <= 0.02) return 'As written, and starting to move';
    const said = plan.bridge ? [`bridge, bar ${plan.bridge} of ${PHRASE}`] : [];
    const { sung } = this.group(Math.floor(plan.cycle / GROUP));
    const heard = [LEAD, FX].filter((s) => sung.has(s) && s !== plan.rest);
    if (plan.rest >= 0) said.push(`${STEMS[plan.rest]} rest${plan.rest === DRUMS || plan.rest === PADS ? '' : 's'}`);
    if (this.second(plan.cycle).length) said.push('second voice');
    for (const s of heard) if (plan.octave[s]) said.push(`${STEMS[s]} ${plan.octave[s] > 0 ? 'up' : 'down'} an octave`);
    if (heard.some((s) => plan.vary[s] > 0.12)) said.push('new notes');
    const tones = [LEAD, PADS, FX].filter((s) => sung.has(s) && s !== plan.rest);
    if (tones.some((s) => plan.chorus[s] > 0.1)) said.push('chorus');
    if (heard.some((s) => plan.echo[s] > 0.15)) said.push('more echo');
    if (tones.some((s) => this.curve(SPACE, s, plan.cycle / 19) * plan.amount * this.settings[STEMS[s]] * this.settings.space > 0.15)) said.push('more reverb');
    if ((plan.thin[DRUMS] ?? 0) > 0.08 && !plan.bridge) said.push('fewer drums');
    if (plan.bar !== plan.cycle) said.push('chords reordered');
    return said.length ? said.slice(0, 5).join(', ') : 'Close to the original';
  }
}

/** Which stem an event belongs to. A track without orbits is sorted by its sounds. */
function stemOf(v) {
  if (typeof v !== 'object' || !v) return KICK;
  const stem = (v.orbit ?? 1) - 1;
  if (stem === KICK && !/bd|kick/.test(v.s ?? '')) return v.note === undefined && v.freq === undefined ? DRUMS : LEAD;
  return clamp(stem, 0, 5);
}

const mod12 = (n) => ((n % 12) + 12) % 12;

/** Play a hit as two quick ones. Only the part inside the query counts. */
function halves(hap, span) {
  const { begin, end } = hap.whole;
  const middle = begin.add(end).div(2);
  return [new TimeSpan(begin, middle), new TimeSpan(middle, end)].flatMap((whole) => cut(hap, whole, span));
}

/** The same event over another time, limited to the part inside the query. */
function cut(hap, whole, span) {
  const part = whole.intersection(span);
  return part && part.begin.lt(part.end) ? [new Hap(whole, part, hap.value, hap.context)] : [];
}
