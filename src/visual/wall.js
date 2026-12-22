import { clamp, gaussian, hash1, lerp, mulberry32, perlin } from '../rng.js';
import { BANDS, bandFrequency } from '../audio/analysis.js';
import { fill, findSpot, parseSize, trim } from './tiler.js';
import { mixRgb, ROLES } from '../color.js';
import { printsFrom } from '../gradients.js';
import { loopNoise, polar, Springs } from './shapes.js';
import { STEM_ROLES, STEMS } from '../audio/engine.js';

const TAU = Math.PI * 2;
const HISTORY = 256;
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/**
 * The instrument wall. Each panel is a short sketch evaluated against a
 * Processing-style API. The wall owns the grid, audio history, and evolution of
 * the layout; sketches only draw.
 */
export class Wall {
  constructor({ renderer, engine, pool, evolution, mixer, gradients, art, onError = () => {} }) {
    Object.assign(this, { r: renderer, engine, pool, evolution, mixer, gradients, art, onError });
    this.sources = new Map(); // id -> { code, title, tag, sizes }
    this.cutouts = {}; // panel ID -> the drawing you chose for its cutout
    this.panels = [];
    this.focused = null; // the panel that fills the wall: one on the grid, or the preview
    this.calm = false;
    this.margin = 14;
    this.top = 0;
    this.bottom = 0;
    this.dock = null;
    this.least = 3; // rows
    this.solo = false; // one panel at a time, for a phone
    this.deck = []; // the order that a swipe goes through
    this.slide = 0; // pixels that the one panel is away from its place
    this.changedAt = 0;
    this.cover = 0; // pixels at the bottom that a sheet covers on a phone
    this.time = 0;
    this.history = new Float32Array(HISTORY * BANDS);
    this.stemHistory = new Float32Array(HISTORY * STEMS.length);
    this.row = 0;
    this.rowClock = 0;
    this.rowBytes = new Uint8Array(BANDS);
    this.waveBytes = new Uint8Array(512);
    this.audio = Object.fromEntries(['sub', 'bass', 'lowmid', 'mid', 'high', 'air', 'level', 'rms', 'peak', 'centroid', 'energy', 'build', 'kick', 'snare', 'hat'].map((k) => [k, 0]));
    this.bands = new Float32Array(BANDS);
    this.music = { cycle: 0, beat: 0, bar: 0, bpm: 120, playing: false, score: [], log: [] };
    this.rng = mulberry32(11); // layout only, so a seed repeats its layouts
    this.dice = mulberry32(12); // everything a sketch draws
    this.preview = null; // one extra panel, drawn at preview.free in pixels
    this.marked = null; // panel ID to point out
    this.edit = null; // a move or resize in progress
    this.gallery = null; // while you browse: panels to choose from, live, in place of the wall
    this.api = this.makeApi();
  }

  // --- catalog
  register(id, code) {
    const meta = { title: id, tag: '', sizes: ['2x2'] };
    const stop = {};
    // Run only as far as the panel() call to read the title and sizes.
    try {
      this.evaluate(code, { panel: (title, o = {}) => { Object.assign(meta, { title }, o); throw stop; } });
    } catch (e) {
      if (e !== stop) throw e;
    }
    meta.sizes = [].concat(meta.sizes).filter((s) => /^[1-9]\d?x[1-9]\d?$/.test(s));
    if (!meta.sizes.length) meta.sizes = ['2x2'];
    this.sources.set(id, { id, code, ...meta });
  }

  evaluate(code, overrides) {
    const api = { ...this.api, ...overrides };
    // The inner block lets a panel declare a variable with the same name as a built-in word.
    return new Function(...Object.keys(api), `"use strict"; {\n${code}\n}`)(...Object.values(api));
  }

  instantiate(tile) {
    const p = { ...tile, born: this.time, seed: Math.floor(this.dice() * 1e6), hooks: {}, layer: {}, genes: [], error: null };
    this.boot(p);
    return p;
  }

  boot(p, code = this.sources.get(p.id).code) {
    p.hooks = {};
    p.genes = [];
    p.cutout = null;
    p.error = null;
    p.shader = null;
    this.current = p;
    try {
      this.evaluate(code);
      if (p.hooks.shader) p.shader = this.r.compile(p.hooks.shader, p.genes);
    } catch (e) {
      this.fail(p, e);
    }
    this.current = null;
  }

  /** Compile a panel's shader ahead of time, without putting the panel anywhere. */
  warm(id) {
    const code = this.sources.get(id)?.code;
    if (!code?.includes('shader(')) return;
    const p = { hooks: {}, genes: [], seed: 0 };
    this.current = p;
    try {
      this.evaluate(code, { gene: (name) => { p.genes.push(name); return () => 0; } });
      if (p.hooks.shader) this.r.compile(p.hooks.shader, p.genes);
    } catch { /* the panel reports this when it runs */ }
    this.current = null;
  }

  fail(p, e) {
    if (p.error) return;
    p.error = e.message;
    this.onError(p, e);
  }

  /** Replace a panel's code everywhere it is on the wall. Throws when it does not run. */
  update(id, code) {
    this.register(id, code);
    let error = null;
    const old = new Set([...this.panels, this.preview].filter((x) => x?.id === id && x.shader).map((x) => x.shader));
    for (const p of [...this.panels, this.preview].filter((x) => x?.id === id)) {
      this.boot(p, code);
      error ??= p.error;
    }
    for (const s of old) if (![...this.panels, this.preview].some((x) => x?.shader === s)) this.r.release(s);
    if (error) throw new Error(error);
  }

  // --- layout
  layout(width, height) {
    this.width = width;
    this.height = height;
    const cols = this.solo ? 1 : Math.max(3, Math.round((width - this.margin * 2) / 108));
    const rows = this.solo ? 1 : Math.max(this.least, Math.round((height - this.top - this.bottom) / 104));
    const dockKey = JSON.stringify([this.dock, this.solo]);
    if (cols === this.cols && rows === this.rows && dockKey === this.dockKey) return;
    Object.assign(this, { cols, rows, dockKey });
    if (this.solo) { this.focused = null; this.only(this.panels[0]?.id ?? this.next(1)); } else this.retile(1);
  }

  // --- one panel at a time
  /** The panel `d` places away in the deck, which is shuffled once so that you can swipe back. */
  next(d) {
    this.deck = this.deck.filter((id) => this.sources.has(id));
    if (!this.deck.length) {
      // Panels that also come in a large size have enough in them to fill a screen.
      const ids = [...this.sources.values()].filter((s) => s.sizes.some((z) => { const [w, h] = parseSize(z); return w * h >= 9; })).map((s) => s.id);
      this.deck = ids.map((id) => [this.rng(), id]).sort((a, b) => a[0] - b[0]).map(([, id]) => id);
    }
    const at = this.deck.indexOf(this.panels[0]?.id);
    if (at < 0) this.deckAt ??= d > 0 ? -1 : 0;
    else this.deckAt = at;
    this.deckAt = (this.deckAt + d + this.deck.length) % this.deck.length;
    return this.deck[this.deckAt];
  }

  /** Show only this panel. */
  only(id) {
    if (this.panels.length === 1 && this.panels[0].id === id) return this.panels[0];
    this.panels.forEach((p) => this.freeLayer(p));
    this.panels = [this.instantiate({ id, x: 0, y: 0, w: 1, h: 1 })];
    this.changedAt = this.time;
    return this.panels[0];
  }

  /** Go to the next panel or the one before, and slide it in from that side. */
  step(d) {
    const p = this.only(this.next(d));
    this.slide = this.calm ? 0 : d * this.width * 0.6;
    return p.id;
  }

  dockTile() {
    if (!this.dock) return [];
    return [{ id: '__dock', x: 0, y: 0, w: Math.min(this.dock.w, this.cols), h: Math.min(this.dock.h, this.rows) }];
  }

  /** Rebuild a share of the wall. 1 replaces everything except pins, 0.3 replaces about a third. */
  retile(share = 0.3) {
    this.endEdit(false);
    if (this.solo) {
      // A panel that you pinned or swiped to a moment ago stays.
      if (share === 1 || (!this.panels[0]?.pinned && !this.held && this.time - this.changedAt > 10)) this.step(1);
      return;
    }
    const dock = this.dockTile();
    const pins = [];
    for (const p of this.panels.filter((x) => x.pinned)) {
      // A pin that no longer fits, for example after a resize, moves to an open spot.
      const blocked = [...dock, ...pins];
      const spot = this.inside(p) && !blocked.some((t) => overlap(p, t)) ? p
        : findSpot({ cols: this.cols, rows: this.rows, blocked, sizes: [`${p.w}x${p.h}`, ...this.sources.get(p.id).sizes], rng: this.rng });
      if (!spot) continue;
      const { x, y, w, h } = spot;
      pins.push(Object.assign(p, { x, y, w, h }));
    }
    const fixed = [...dock, ...pins];
    const keep = this.panels.filter((p) => !p.pinned && share < 1 && this.inside(p) && !fixed.some((t) => overlap(p, t)) &&
      (p === this.focused || this.rng() > share));
    this.refill([...pins, ...keep], share === 1 ? 3 : 1, share === 1);
  }

  /** Put a panel on the wall now and pin it. Unpinned panels make room. */
  show(id) {
    if (this.solo) return Object.assign(this.only(id), { pinned: true });
    let p = this.panels.find((x) => x.id === id);
    if (!p) {
      const pins = this.panels.filter((x) => x.pinned);
      const spot = findSpot({ cols: this.cols, rows: this.rows, blocked: [...this.dockTile(), ...pins], sizes: this.sources.get(id).sizes, rng: this.rng });
      if (!spot) throw new Error('There is no room for this panel. Unpin another panel first.');
      p = this.instantiate({ id, ...spot });
      this.refill([p, ...this.panels.filter((x) => !overlap(x, spot))], 0, true);
    }
    p.pinned = true;
    this.focused = null;
    return p;
  }

  /** Take a panel off the wall and out of the pool. */
  remove(id) {
    this.sources.delete(id);
    if (this.preview?.id === id) this.setPreview(null);
    if (this.solo) { if (this.panels[0]?.id === id) this.step(1); return; }
    this.refill(this.panels.filter((p) => p.id !== id), 0, true);
  }

  // --- the preview, and moving or resizing by hand
  setPreview(id, free = this.preview?.free) {
    const large = this.preview && this.focused === this.preview;
    if (this.preview) this.freeLayer(this.preview);
    this.preview = id === null ? null : this.instantiate({ id, free });
    if (large) this.focused = this.preview;
  }

  /** Hand over the previewed panel, ready for the grid, and start a new preview. */
  takePreview() {
    const p = this.preview;
    const [w, h] = parseSize(this.sources.get(p.id).sizes[0]);
    this.preview = null;
    this.setPreview(p.id, p.free);
    delete p.free;
    return Object.assign(p, { x: 0, y: 0, w, h });
  }

  // --- the gallery. It scrolls like a page, and only the panels in view are running.
  /** Show these panels in place of the wall, or go back to it with null. */
  browse(ids) {
    const made = this.gallery?.made ?? new Map();
    if (!ids) {
      for (const p of made.values()) this.freeLayer(p);
      this.gallery = null;
      this.hover = null;
      return;
    }
    this.gallery = { ids, made, at: null, scroll: 0, target: 0, seek: null };
  }

  /** Point out one panel. `seek` also scrolls until it is in view. */
  browseTo(id, seek = true) {
    if (!this.gallery) return;
    this.gallery.at = id;
    if (seek) this.gallery.seek = id;
  }

  /** Scroll the gallery by some pixels. `glide` eases a wheel that moves in steps. */
  scrollBy(pixels, glide = false) {
    const { gallery } = this;
    if (!gallery) return;
    gallery.target = clamp(gallery.target + pixels, 0, this.galleryGrid().end);
    if (!glide || this.calm) gallery.scroll = gallery.target;
  }

  /** The gallery's columns, rows, and tile size, and how far it can scroll. */
  galleryGrid() {
    const g = this.grid();
    const view = { x: g.x + g.x0 * g.cw, y: g.y + g.y0 * g.ch, w: (g.x1 - g.x0) * g.cw, h: this.clear((g.y1 - g.y0) * g.ch) };
    const count = this.gallery.ids.length;
    const W = view.w - 10; // room for the scrollbar
    let cols = Math.max(1, Math.floor(W / 270));
    // A few matches get larger tiles that fill the space.
    while (cols > 1 && Math.ceil(count / (cols - 1)) * (W / (cols - 1)) * 0.74 <= view.h) cols--;
    const w = W / cols;
    const h = Math.min(w * 0.74, view.h);
    const rows = Math.ceil(count / cols);
    return { view, cols, rows, w, h, end: Math.max(0, rows * h - view.h) };
  }

  /** Place the panels in view, and start a few each frame so that scrolling does not hold up a beat. */
  galleryPanels(dt) {
    const { gallery } = this;
    const { ids, made } = gallery;
    const { view, cols, w, h, end } = this.galleryGrid();
    if (gallery.seek !== null) {
      const top = Math.floor(ids.indexOf(gallery.seek) / cols) * h;
      const first = gallery.scroll === 0 && gallery.target === 0 && !made.size;
      if (top >= 0) gallery.target = clamp(gallery.target, top + h - view.h, top);
      if (first) gallery.scroll = gallery.target; // open at the panel you're on
      gallery.seek = null;
    }
    gallery.target = clamp(gallery.target, 0, end);
    gallery.scroll += (gallery.target - gallery.scroll) * (this.calm ? 1 : 1 - Math.exp(-dt * 16));
    if (Math.abs(gallery.target - gallery.scroll) < 0.4) gallery.scroll = gallery.target;
    // Keep one more row on each side running, so a panel is ready before you reach it.
    const from = Math.max(0, Math.floor(gallery.scroll / h) - 1) * cols;
    const to = (Math.ceil((gallery.scroll + view.h) / h) + 1) * cols;
    const near = new Set(ids.slice(from, to));
    for (const [id, p] of made) if (!near.has(id)) { this.freeLayer(p); made.delete(id); }
    const inView = (i) => { const y = Math.floor(i / cols) * h - gallery.scroll; return y + h > 0 && y < view.h; };
    const waiting = ids.map((id, i) => ({ id, i })).slice(from, to).filter(({ id }) => !made.has(id)).sort((a, b) => inView(b.i) - inView(a.i));
    for (const { id } of waiting.slice(0, 3)) made.set(id, this.instantiate({ id }));
    const shown = [];
    ids.forEach((id, i) => {
      const p = made.get(id);
      if (!p) return;
      p.free = { x: view.x + (i % cols) * w + 3, y: view.y + Math.floor(i / cols) * h - gallery.scroll + 3, w: w - 6, h: h - 6 };
      if (inView(i)) shown.push(p);
    });
    Object.assign(gallery, { view, end, shown });
    this.hover = made.get(gallery.at) ?? null;
    return shown;
  }

  /** The scrollbar's thumb, or null when everything fits. */
  galleryThumb() {
    const { view, end, scroll } = this.gallery;
    if (!end) return null;
    const h = Math.max(36, (view.h * view.h) / (view.h + end));
    return { x: view.x + view.w - 7, y: view.y + 3 + (scroll / end) * (view.h - 6 - h), w: 5, h };
  }

  /** Pixel geometry of the grid, and the cells that the dock leaves open (x0..x1, y0..y1). */
  grid() {
    const { margin, top, bottom, width, height, cols, rows } = this;
    const dock = this.dockTile()[0];
    const wide = dock && dock.w < cols;
    return {
      x: margin, y: top, cw: (width - margin * 2) / cols, ch: (height - top - bottom) / rows,
      x0: wide ? dock.w : 0, y0: dock && !wide ? dock.h : 0, x1: cols, y1: rows,
    };
  }

  /** A height without the part that the sheet covers. */
  clear(h) { return Math.max(60, h - this.cover); }

  /** Grid position of a pixel, in fractional cells. */
  cell(x, y) {
    const g = this.grid();
    return [(x - g.x) / g.cw, (y - g.y) / g.ch];
  }

  beginEdit(p, adding = false) {
    const others = this.panels.filter((q) => q !== p).map((q) => ({ q, was: { x: q.x, y: q.y, w: q.w, h: q.h } }));
    this.edit = { p, adding, was: { x: p.x, y: p.y, w: p.w, h: p.h }, others, placed: !adding };
  }

  /** Show the wall as it would be with the panel at `target`. Null means off the wall. */
  applyEdit(target) {
    const { p, others } = this.edit;
    this.edit.placed = Boolean(target);
    for (const { q, was } of others) {
      const rest = target ? trim(was, target) : was;
      q.hidden = !rest;
      Object.assign(q, rest ?? was);
    }
    if (target) Object.assign(p, target);
    this.panels = [...others.map((o) => o.q), ...(target ? [p] : [])];
  }

  /** Keep or undo the edit. Returns true when a panel was placed. */
  endEdit(commit) {
    if (!this.edit) return false;
    const { p, adding, was, others, placed } = this.edit;
    const keep = commit && placed;
    if (!keep) {
      this.applyEdit(null);
      if (adding) this.freeLayer(p);
      else this.panels.push(Object.assign(p, was));
    }
    this.edit = null;
    if (keep) {
      p.pinned = true;
      this.refill([p, ...others.map((o) => o.q).filter((q) => !q.hidden)], 0, true);
    }
    return keep;
  }

  freeLayer(p) {
    this.r.free(p.layer.a);
    this.r.free(p.layer.b);
    p.layer = {};
  }

  unpin(id) {
    for (const p of this.panels) if (p.id === id) p.pinned = false;
  }

  inside(p) {
    return p.x + p.w <= this.cols && p.y + p.h <= this.rows;
  }

  /** Keep these panels, drop the rest, and fill the gaps. */
  refill(keep, heroes, repeats) {
    const gone = this.panels.filter((p) => !keep.includes(p));
    const recent = new Set(gone.map((p) => p.id));
    // Prefer panels that were not in the area being replaced, so it really changes.
    const catalog = [...this.sources.values()].filter((s) => repeats || !recent.has(s.id) || s.sizes.includes('1x1'));
    const tiles = fill({ cols: this.cols, rows: this.rows, fixed: [...this.dockTile(), ...keep], catalog, rng: this.rng, heroes });
    gone.forEach((p) => this.freeLayer(p));
    this.panels = [...keep, ...tiles.map((t) => this.instantiate(t))];
    if (this.focused && this.focused !== this.preview && !this.panels.includes(this.focused)) this.focused = null;
  }

  rect(p) {
    if (p.free && this.focused !== p) return p.free;
    const g = this.grid();
    const t = this.focused === p ? { x: g.x0, y: g.y0, w: g.x1 - g.x0, h: g.y1 - g.y0 } : p;
    const h = this.focused === p || this.solo ? this.clear(t.h * g.ch) : t.h * g.ch;
    return { x: g.x + t.x * g.cw + 3 + (this.solo ? this.slide : 0), y: g.y + t.y * g.ch + 3, w: t.w * g.cw - 6, h: h - 6 };
  }

  /** The part of a panel that its sketch draws in, inside the title and margins. */
  inner(p) {
    const r = this.rect(p);
    return { x: r.x + 8, y: r.y + 20, w: r.w - 16, h: r.h - 28 };
  }

  at(x, y) {
    if (this.focused && !this.gallery) return this.focused;
    if (this.gallery) {
      const { view } = this.gallery;
      if (!view || y < view.y || y >= view.y + view.h) return undefined;
    }
    return (this.gallery ? this.gallery.shown : this.panels).find((p) => {
      if (p.hidden) return false;
      const r = this.rect(p);
      return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    });
  }

  /** Offer a pointer event to a panel's own controls. True means the panel took it. */
  touch(p, x, y, phase) {
    if (!p?.hooks.grab || p.error) return false;
    const r = this.inner(p);
    let took = false;
    this.current = p;
    this.guard(p, () => { took = p.hooks.grab(x - r.x, y - r.y, phase, r.w, r.h) === true; });
    this.current = null;
    return took;
  }

  // --- frame
  frame(dt, events) {
    const { r, engine, pool, music } = this;
    this.time += dt;
    if (this.slide && !this.swiping) this.slide = Math.abs(this.slide) < 0.5 ? 0 : this.slide * Math.exp(-dt * 14);
    if (engine.analysis) {
      Object.assign(this.audio, engine.analysis.features);
      this.bands = engine.analysis.bands;
    }
    if (this.calm) for (const k of ['kick', 'snare', 'hat']) this.audio[k] *= 0.35;
    this.record(dt);
    pool.listen(this.bands);
    for (const e of events) music.log.unshift(e);
    music.log.length = Math.min(music.log.length, 120);
    this.eventColors(events);

    r.begin(pool.groundRgb);
    const visible = this.gallery ? this.galleryPanels(dt) : this.focused ? [this.focused] : this.panels.filter((p) => !p.hidden);
    if (this.preview?.free && !this.gallery && this.preview !== this.focused && !this.capturing) visible.push(this.preview);
    this.shared = this.sharedUniforms();
    const jobs = visible.map((p) => this.compose(p, dt, events));
    const thumb = this.gallery && this.galleryThumb();
    const thumbFrom = r.count;
    if (thumb) {
      this.origin(0, 0);
      r.tooth = 0;
      this.api.rect(thumb.x, thumb.y, thumb.w, thumb.h, pool.roles.grey, 0.9);
    }
    const thumbTo = r.count;
    r.upload();
    r.clear();
    r.clip = this.gallery ? this.gallery.view : null; // a panel that scrolls stops at the edge of the wall
    for (const j of jobs) {
      const cutout = j.p.cutout && this.fieldOf(j.p);
      if (j.shader && (cutout || !j.p.cutout)) r.shaderPanel(j.shader, j.inner, this.uniforms(j.p), cutout);
      if (j.motion) r.paintLayer(j.p.layer, j.inner, j.motion, j.paintFrom, j.paintTo);
      r.scissor(j.outer);
      r.drawRange(j.from, j.content, r.width, r.height);
      // Nothing a sketch draws can run over its title.
      r.scissor({ ...j.outer, y: j.outer.y + 17, h: j.outer.h - 17 });
      r.drawRange(j.content, j.to, r.width, r.height);
      r.scissor(null);
    }
    r.clip = null;
    r.drawRange(thumbFrom, thumbTo, r.width, r.height);
    r.split = this.calm ? 0 : this.audio.kick ** 3 * 0.0022;
    r.end(this.time);
  }

  compose(p, dt, events) {
    const outer = this.rect(p);
    const inner = this.inner(p);
    const { r } = this;
    const job = { p, outer, inner, shader: p.shader };
    this.current = p;
    r.tooth = 0;
    const age = this.time - p.born;
    this.reveal = this.gallery ? 1 : clamp(age / 0.5) * (age < 0.35 && !this.calm && Math.floor(age * 34) % 3 === 0 ? 0.25 : 1);

    if (!p.error) {
      for (const e of events) {
        p.hooks[e.kind]?.(e);
        p.hooks.any?.(e);
      }
    }
    if (p.hooks.paint && !p.error) {
      job.paintFrom = r.count;
      this.origin(0, 0);
      this.guard(p, () => {
        const m = p.hooks.motion;
        const motion = { ...(typeof m === 'function' ? m() : m) };
        const f = dt * 60;
        job.motion = {
          ...motion, keep: (motion.keep ?? 0.97) ** f, zoom: (motion.zoom ?? 1) ** f, spin: (motion.spin ?? 0) * f,
          warp: (motion.warp ?? 0) * f, time: this.time,
        };
        p.hooks.paint(inner.w, inner.h, dt);
      });
      job.paintTo = r.count;
      r.tooth = 0;
    }
    job.from = r.count;
    this.origin(outer.x, outer.y);
    this.chrome(p, outer);
    job.content = r.count;
    this.origin(inner.x, inner.y);
    if (p.hooks.draw && !p.error) this.guard(p, () => p.hooks.draw(inner.w, inner.h, dt));
    if (p.error) this.api.text(p.error.slice(0, Math.floor(inner.w / 6)), 0, 12, { color: this.pool.roles.hot, size: 10 });
    if (this.gallery && p === this.hover) {
      this.origin(outer.x, outer.y);
      r.tooth = 0;
      this.api.box(1.5, 1.5, outer.w - 3, outer.h - 3, this.pool.roles.hot, 1, 3);
    }
    job.to = r.count;
    this.current = null;
    return job;
  }

  guard(p, fn) {
    try {
      fn();
    } catch (e) {
      this.fail(p, e);
    }
  }

  origin(x, y) {
    this.ox = x;
    this.oy = y;
  }

  chrome(p, { w, h }) {
    const { api, pool } = this;
    const { grey, main, dim, hot } = pool.roles;
    const meta = this.sources.get(p.id);
    const on = p === this.hover || p.pinned || (p.id === this.marked && !p.free);
    const k = on ? hot : dim;
    const s = 6;
    for (const [x, y, dx, dy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
      api.line(x, y, x + dx * s, y, 1, k);
      api.line(x, y, x, y + dy * s, 1, k);
    }
    const picked = this.gallery && p === this.hover; // the choice in the gallery gets a solid title bar and a frame
    if (picked) api.rect(0, 0, w, 17, hot);
    const typed = this.gallery ? 99 : Math.floor((this.time - p.born) * 60);
    const title = meta.title.toUpperCase();
    api.text(title.slice(0, typed), 8, 12, { size: 9, color: picked ? pool.groundRgb : on ? hot : pool.roles.ink, alpha: picked ? 1 : 0.86 });
    const tag = typeof p.hooks.tag === 'function' ? p.hooks.tag() : meta.tag;
    const room = w - 24 - title.length * 4.6;
    if (tag && String(tag).length * 4.6 < room) api.text(String(tag).toUpperCase(), w - 8, 12, { size: 9, align: 1, color: picked ? pool.groundRgb : main });
    api.line(8, 16, w - 8, 16, 1, grey, 0.16);
  }

  record(dt) {
    this.rowClock += dt;
    if (this.rowClock < 1 / 30) return;
    this.rowClock = Math.min(this.rowClock - 1 / 30, 1 / 30);
    this.row = (this.row + 1) % HISTORY;
    this.history.set(this.bands, this.row * BANDS);
    this.engine.stems.forEach((s, i) => (this.stemHistory[this.row * STEMS.length + i] = s.level));
    for (let i = 0; i < BANDS; i++) this.rowBytes[i] = this.bands[i] * 255;
    this.r.uploadRow(this.row, this.rowBytes);
    const wave = this.engine.wave;
    if (wave) {
      for (let i = 0; i < 512; i++) this.waveBytes[i] = clamp(wave[i] * 0.5 + 0.5) * 255;
      this.r.uploadWave(this.waveBytes);
    }
  }

  eventColors(events) {
    for (const e of events) {
      const i = e.ink !== undefined ? Math.abs(Math.round(e.ink)) % this.pool.size : this.pool.pick(this.rng());
      e.rgb = this.pool.rgb[i];
      e.swatch = i;
    }
  }

  /** The name of the drawing that fills a panel's cutout: your choice, or the one in its code. */
  cutoutOf(p) {
    const mine = this.cutouts[p.id];
    // While drawings load, wait for yours instead of flashing the other one.
    return mine && (!this.art.loaded || this.art.find(mine)) ? mine : p.cutout;
  }

  /** The cutout to draw now. While a new one is traced, the last one stays. */
  fieldOf(p) {
    const name = this.cutoutOf(p);
    const field = this.art.field(name);
    if (field) p.traced = name;
    return field ?? (p.traced ? this.art.field(p.traced) : null);
  }

  uniforms(p) {
    return { ...this.shared, ...Object.fromEntries(p.genes.map((g) => [`gene_${g}`, this.evolution.genes.get(g).out])) };
  }

  /** What every panel shader can read, built once per frame. */
  sharedUniforms() {
    const { audio, pool, music } = this;
    const { main, ...roles } = pool.roles;
    const colors = new Float32Array(24);
    const odds = new Float32Array(8).fill(1);
    pool.rgb.forEach((c, i) => colors.set(c, i * 3));
    odds.set(pool.cumulative);
    colors.stride = 3;
    const theme = [pool.ground, ...pool.hex].join();
    if (theme !== this.theme) {
      this.theme = theme;
      this.prints = Float32Array.from(printsFrom(pool).flat());
      this.prints.stride = 3;
    }
    return {
      ...roles, main_: main, ground: pool.groundRgb, u_count: this.gradients.list.length, u_lab: pool.stops ? 1 : 0, u_stems: Float32Array.from(this.engine.stems, (s) => s.level), u_colors: colors, u_prints: this.prints, u_odds: odds, u_row: this.row, time: this.time,
      cycle: music.cycle, beat: music.beat, sub: audio.sub, bass: audio.bass, mid: audio.mid, high: audio.high,
      level: audio.level, energy: audio.energy, kick: audio.kick, snare: audio.snare, hat: audio.hat,
    };
  }

  // --- the sketch API
  makeApi() {
    const wall = this;
    const { r } = this;
    const role = (name) => ({ enumerable: true, get: () => wall.pool.roles[name] });
    const c = Object.defineProperties({}, Object.fromEntries(ROLES.map((n) => [n, role(n)])));
    Object.defineProperty(c, 'ground', { get: () => wall.pool.groundRgb });
    const A = (a) => a * wall.reveal;
    const X = (x) => x + wall.ox;
    const Y = (y) => y + wall.oy;

    const line = (x0, y0, x1, y1, w = 1, col = c.grey, a = 1) => r.line(X(x0), Y(y0), X(x1), Y(y1), w, col, A(a));
    const rect = (x, y, w, h, col = c.main, a = 1, rot = 0) => r.rect(X(x), Y(y), w, h, col, A(a), rot);
    const box = (x, y, w, h, col = c.grey, a = 1, lw = 1) => {
      line(x, y, x + w, y, lw, col, a);
      line(x + w, y, x + w, y + h, lw, col, a);
      line(x + w, y + h, x, y + h, lw, col, a);
      line(x, y + h, x, y, lw, col, a);
    };
    const disc = (x, y, rad, col = c.main, a = 1) => rad > 0 && r.disc(X(x), Y(y), rad, col, A(a));
    const arc = (x, y, rad, th, a0, a1, col = c.main, a = 1) => rad > 0 && r.arc(X(x), Y(y), rad, th, a0, a1, col, A(a));
    const circle = (x, y, rad, th = 1, col = c.grey, a = 1) => arc(x, y, rad, th, 0, TAU, col, a);
    const quad = (x0, y0, x1, y1, x2, y2, x3, y3, col = c.main, a = 1) =>
      r.quad(X(x0), Y(y0), X(x1), Y(y1), X(x2), Y(y2), X(x3), Y(y3), col, A(a));
    const path = (pts, w = 1, col = c.grey, a = 1, closed = false) => {
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col, a);
      if (closed && pts.length > 2) line(...pts.at(-1), ...pts[0], w, col, a);
    };
    /** Fill between a line of points and a baseline. */
    const area = (pts, base, col = c.deep, a = 1) => {
      for (let i = 1; i < pts.length; i++) {
        const [p, q] = [pts[i - 1], pts[i]];
        quad(p[0], p[1], q[0], q[1], q[0], base, p[0], base, col, a);
      }
    };
    const text = (s, x, y, { size = 9, color = c.grey, alpha = 1, align = 0 } = {}) => r.text(s, X(x), Y(y), size, 'mono', color, A(alpha), align);
    const num = (s, x, y, { size = 26, color = c.ink, alpha = 0.9, align = 0 } = {}) => r.text(s, X(x), Y(y), size, 'num', color, A(alpha), align);

    // Isometric helpers. x runs down-right, y runs down-left, z is up.
    const shade = (col, k) => [col[0] * k, col[1] * k, col[2] * k];
    const iso = (x, y, z = 0) => [(x - y) * 0.866, (x + y) * 0.5 - z];
    const cube = (cx, cy, x, y, z, w, d, h, col, a = 1) => {
      const pt = (i, j, k) => { const q = iso(x + i * w, y + j * d, z + k * h); return [cx + q[0], cy + q[1]]; };
      const [A1, B1, C1, D1] = [pt(0, 0, 1), pt(1, 0, 1), pt(1, 1, 1), pt(0, 1, 1)];
      const [B0, C0, D0] = [pt(1, 0, 0), pt(1, 1, 0), pt(0, 1, 0)];
      quad(...D1, ...C1, ...C0, ...D0, shade(col, 0.62), a);
      quad(...C1, ...B1, ...B0, ...C0, shade(col, 0.38), a);
      quad(...A1, ...B1, ...C1, ...D1, col, a);
    };

    const noise2 = (x, y) => {
      const [i, j] = [Math.floor(x), Math.floor(y)];
      const s = (t) => t * t * (3 - 2 * t);
      const [u, v] = [s(x - i), s(y - j)];
      const h = (p, q) => hash1(p * 57.31 + q * 113.7);
      return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
    };

    return {
      // setup
      panel: () => {},
      tag: (fn) => { wall.current.hooks.tag = fn; },
      draw: (fn) => { wall.current.hooks.draw = fn; },
      paint: (motion, fn) => { Object.assign(wall.current.hooks, { motion, paint: fn }); },
      on: (kind, fn) => { wall.current.hooks[kind] = fn; },
      /** Handle the pointer yourself: fn(x, y, phase, w, h), where phase is hover, leave, down, move, or up. Return true to take it. */
      grab: (fn) => { wall.current.hooks.grab = fn; },
      shader: (src) => { wall.current.hooks.shader = src; },
      /** Give the shader a drawing to cut out, with cutoutEdge(p) in GLSL. The Panel tab then offers a menu of drawings. */
      cutout: (name = 'ghost') => { const p = wall.current; p.cutout = name; return () => wall.cutoutOf(p); },
      gene: (name, min, max, opts) => {
        const g = wall.evolution.declare(name, min, max, opts);
        if (!wall.current.genes.includes(name)) wall.current.genes.push(name);
        return () => g.out;
      },
      // color
      c, shade, mix: mixRgb,
      /** The one color that stands for a stem everywhere: kick, drums, bass, lead, pads, fx. */
      stemColor: (i) => wall.pool.roles[STEM_ROLES[i]],
      pick: (key) => wall.pool.rgb[wall.pool.pick(key === undefined ? wall.dice() : hash1(key + (wall.current?.seed ?? 0) * 0.37))],
      /** The active gradient at t (0..1), and the library: gradients.list, gradients.active, gradients.use(name). */
      ramp: (t) => wall.gradients.at(t),
      /** The same gradient, wrapped around and kept apart from the background, so a shape never disappears into it. */
      vivid: (t) => {
        const f = t - Math.floor(t);
        const col = wall.gradients.at(f < 0.5 ? f * 2 : 2 - f * 2);
        const gray = (q) => q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
        const apart = Math.abs(gray(col) - gray(wall.pool.groundRgb));
        return apart > 0.22 ? col : mixRgb(col, wall.pool.roles.light, (1 - apart / 0.22) * 0.65);
      },
      /** The gradient from end to end, for a value from 0 to 1, such as a height or a frequency. */
      tone: (t) => this.api.vivid(clamp(t) * 0.5),
      gradients: this.gradients,
      swatch: (i) => wall.pool.rgb[i % wall.pool.size],
      pool: this.pool,
      // sound
      a: this.audio,
      music: this.music,
      stems: this.engine.stems,
      fft: (x) => bandAt(wall.bands, 0, x),
      hist: (x, ago) => bandAt(wall.history, ((wall.row - Math.round(ago * (HISTORY - 2)) + HISTORY) % HISTORY) * BANDS, x),
      stemHist: (i, ago) => wall.stemHistory[((wall.row - Math.round(ago * (HISTORY - 2)) + HISTORY) % HISTORY) * STEMS.length + i],
      wave: (x) => wall.engine.wave?.[Math.floor(clamp(x) * 1023)] ?? 0,
      sideRms: (ch) => wall.engine.sides?.[ch].rms ?? 0,
      /** Real stem controls: mixer.set(i, gain), mixer.save(i), and mixer.mute(i). */
      mixer: this.mixer,
      side: (ch, x) => wall.engine.sides?.[ch].data[Math.floor(clamp(x) * 511)] ?? 0,
      /** Level in decibels, and the same as text. */
      dB,
      dBText: (v) => (dB(v) <= -60 ? '-inf' : dB(v).toFixed(1)),
      hz: (x) => { const f = bandFrequency(x * (BANDS - 1)); return f < 1000 ? `${Math.round(f)} Hz` : `${(f / 1000).toFixed(1)} kHz`; },
      noteName: (m) => (m === undefined ? '--' : `${NOTES[((Math.round(m) % 12) + 12) % 12]}${Math.floor(Math.round(m) / 12) - 1}`),
      evolution: this.evolution,
      // drawing
      /** Print the shapes that follow with worn, grainy ink. 0 is flat and 1 is rough. */
      texture: (amount = 0.5, size = 1) => { r.tooth = clamp(amount); r.toothSize = size; },
      line, rect, box, disc, circle, arc, quad, path, area, text, num, iso, cube,
      /** A stack of segments, lit up to v (0..1). The top few run hot. */
      meter: (x, y, w, h, v, { seg = 20, color = c.main, hot = 3 } = {}) => {
        for (let s = 0; s < seg; s++) {
          const lit = s < clamp(v) * seg;
          rect(x, y + h - ((s + 1) * h) / seg, w, Math.max(1, (h / seg) * 0.62), !lit ? c.dim : s >= seg - hot ? c.hot : color, lit ? 1 : 0.75);
        }
      },
      // artwork
      /** Your drawings and photo: art.list, art.active, art.use(name), art.next(), art.photo, and art.colorAt(x, y). */
      art: this.art,
      /** Draw an SVG. The pool colors each part, and `key` chooses which colors. `color` sets one color, or fn(part) sets each. */
      stamp: (name, x, y, size, { rot = 0, key = 0, color, alpha = 1 } = {}) => {
        const drawing = wall.art.find(name) ?? wall.art.active;
        drawing?.layers.forEach((layer, i) => {
          let col = typeof color === 'function' ? color(i) : color ?? wall.pool.rgb[wall.pool.steady(hash1(key * 7.13 + i * 3.7 + 0.5))];
          // Dark parts keep a hint of their color, so the brighter parts stand out like a print.
          if (drawing.inks[i] && col !== color) col = mixRgb(col, wall.pool.groundRgb, 0.8);
          r.stamp(layer, X(x), Y(y), size, rot, col, A(alpha));
        });
      },
      /** Fill a letter, a word, or a drawing with shapes that do not touch. Returns [{ x, y, r }], largest first. */
      pack: (source, w, h, opts) => {
        const { wide, tall, spots } = wall.art.pack(source, opts);
        const k = Math.min(w / wide, h / tall);
        return spots.map((s) => ({ x: w / 2 + s.x * k, y: h / 2 + s.y * k, r: s.r * k }));
      },
      // motion
      /** Noise that repeats exactly every `bars` bars. Nearby x and y move alike. `at` is a time in bars. */
      loop: (bars, x = 0, y = 0, { rough = 0.7, at = wall.music.cycle } = {}) => loopNoise((at / bars) % 1, x, y, rough),
      /** Bodies that glide home after a push: springs([{ x, y }]), then push(), pull(), and step(dt) them. */
      springs: (items) => new Springs(items),
      /** Items that turn and move outward, in a spiral or in arms: polar(300, { step, radius, inner, power, turn }). */
      polar,
      // math
      TAU, clamp, lerp, hash: hash1, noise: noise2, perlin,
      map: (v, a, b, p, q) => p + ((v - a) / (b - a)) * (q - p),
      random: (lo = 1, hi) => (hi === undefined ? wall.dice() * lo : lo + wall.dice() * (hi - lo)),
      gauss: () => gaussian(wall.dice),
      now: () => wall.time,
      sin: Math.sin, cos: Math.cos, abs: Math.abs, floor: Math.floor, min: Math.min, max: Math.max, PI: Math.PI, sqrt: Math.sqrt, atan2: Math.atan2,
    };
  }
}

const dB = (v) => 20 * Math.log10(Math.max(v, 1e-5));

function bandAt(data, offset, x) {
  const f = clamp(x) * (BANDS - 1);
  const i = Math.floor(f);
  return lerp(data[offset + i], data[offset + Math.min(i + 1, BANDS - 1)], f - i);
}
