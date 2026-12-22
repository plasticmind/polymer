import { StrudelMirror, codemirrorSettings, compartments } from '@strudel/codemirror';
import { contrast, ColorPool, palettes, rgbToHex, ROLES } from './color.js';
import { createShelf, fromLink, gradients, paletteFrom, imageStops, pack } from './gradients.js';
import { createArt, readPhoto } from './art.js';
import { clamp, mulberry32 } from './rng.js';
import { paintRange } from './ui/range.js';
import { Evolution } from './evolution.js';
import { Engine, STEM_ROLES } from './audio/engine.js';
import { midiOf } from './audio/stems.js';
import { Renderer } from './visual/renderer.js';
import { Wall } from './visual/wall.js';
import { tracks } from './tracks/index.js';
import { createEditor, highlight } from './ui/editor.js';
import { createOdds } from './ui/odds.js';
import { createGenes } from './ui/genes.js';
import { createArranger } from './ui/arrange.js';
import {
  bpmEdit, createLibrary, faderEdit, panelName, readBpm, renamePanel, renameTrack, trackName, trackStyle, trackTempo,
} from './ui/library.js';
import { closed, createPicker, groupItems } from './ui/picker.js';
import { createPlays, playsText } from './ui/plays.js';
import { noteOf, PANEL_KINDS, panelKind, sortTracks, TRACK_SORTS } from './ui/kinds.js';
import newTrack from './templates/track.js?raw';
import newPanel from './templates/panel.js?raw';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
// Work saved under the lab's first name, Laminate, still loads.
const store = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(`polymer:${k}`) ?? localStorage.getItem(`laminate:${k}`)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(`polymer:${k}`, JSON.stringify(v)); return true; } catch { return false; /* storage is full or blocked */ } },
};

let seed = Number(params.get('seed')) || 1 + Math.floor(Math.random() * 999999);
const pool = new ColorPool(palettes[0]);
const evolution = new Evolution(seed);
const engine = new Engine({ evolution });

// A phone, or a small window: the wall is in the middle, the player is at the bottom, and the editors open in a sheet.
const compact = matchMedia('(max-width: 900px), (max-height: 500px)');
const touch = matchMedia('(pointer: coarse)');
const single = matchMedia('(max-width: 600px), (max-height: 500px)'); // one panel at a time
const sheetOpen = () => compact.matches && document.body.classList.contains('sheet');

// --- status line
let statusTimer;
function status(message, kind = '', action = null) {
  clearTimeout(statusTimer);
  $('status').textContent = message;
  $('status').className = kind;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.onclick = () => { status(''); action.run(); };
    $('status').append(b);
  }
  if (message && kind !== 'error') statusTimer = setTimeout(() => status(''), action ? 15000 : 6000);
}
engine.log = status;

// --- wall
let renderer;
try {
  renderer = new Renderer($('wall'));
} catch (e) {
  status(e.message, 'error');
  throw e;
}
const shelf = createShelf({ renderer, pool, saved: store.get('gradients') ?? [] });
shelf.use = (name) => applyPalette(name);
const named = (files) => Object.fromEntries(Object.entries(files).map(([path, svg]) => [path.replace(/^.*\/|\.svg$/g, ''), svg]));
const art = createArt({
  renderer, store, onError: (e) => status(e.message, 'warn'),
  builtin: named(import.meta.glob('./drawings/*.svg', { query: '?raw', import: 'default', eager: true })),
  shapes: named(import.meta.glob('./drawings/shapes/*.svg', { query: '?raw', import: 'default', eager: true })),
});

const wall = new Wall({
  renderer, engine, pool, evolution, gradients: shelf, art,
  mixer: {
    set: (i, gain) => engine.setFader(i, gain),
    mute: (i) => setMute(i, !engine.stems[i].muted),
    // The code stays the source of truth, so a finished move edits faders() in the track.
    save: (i) => {
      const { name, fader } = engine.stems[i];
      const edit = faderEdit(mirror.code, name, fader);
      if (edit) editLive(edit);
      else status(`This move lasts until the next run, because faders() computes the ${name} level.`);
    },
  },
  onError: (p, e) => status(`${wall.sources.get(p.id).title}: ${e.message}`, 'error'),
});
wall.rng = mulberry32(seed);
wall.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('calm').checked = wall.calm;
$('calm').onchange = () => { wall.calm = $('calm').checked; };

const sketches = import.meta.glob('./panels/*.js', { query: '?raw', import: 'default', eager: true });
const panelLib = createLibrary({
  store, key: 'panels', nameOf: panelName, rename: renamePanel,
  builtin: Object.entries(sketches).map(([path, code]) => ({ id: path.replace(/^.*\/|\.js$/g, ''), code }))
    .sort((x, y) => panelName(x.code).localeCompare(panelName(y.code))),
});
for (const { id, code, own } of panelLib.items()) {
  try {
    wall.register(id, code);
  } catch {
    // A saved edit that no longer parses. Keep the text, and run something that works.
    panelLib.draft(id, code);
    wall.register(id, own ? newPanel : sketches[`./panels/${id}.js`]);
  }
}

// --- sound editor
codemirrorSettings.set({ ...codemirrorSettings.get(), fontFamily: 'Share Tech Mono', fontSize: 13, isLineWrappingEnabled: true });
const mirror = new StrudelMirror({
  ...engine.replOptions(),
  root: $('sound-code'),
  initialCode: tracks[0].code,
  prebake: () => engine.ready,
  bgFill: false,
  beforeStart: () => engine.start(),
  beforeEval: () => {
    if (!/\bfaders\s*\(/.test(mirror.code)) engine.setFaders({});
    if (!/\bmaster\s*\(/.test(mirror.code)) engine.setMaster();
  },
  onToggle: (on) => {
    wall.music.playing = on;
    $('play').ariaLabel = on ? 'Stop' : 'Play'; // the style sheet draws the triangle and the square
    $('play').classList.toggle('on', on);
    listTracks();
    lighting = on; // Strudel starts and stops the highlights with the music
    setTimeout(light);
    if (!on) { engine.queue.length = 0; wall.music.score = []; plays.playing(null); }
    stayAwake();
  },
  onUpdateState: (s) => {
    const error = s.evalError || s.schedulerError;
    if (error && !s.pending) status(error.message, 'error');
  },
});
// Highlighting the notes in the code asks the pattern about every frame, so do it only while you can see the code.
let lighting = false;
function light() {
  const want = isPlaying() && !$('sound').hidden && !document.body.classList.contains('bare') && (!compact.matches || sheetOpen());
  if (want === lighting) return;
  lighting = want;
  if (want) mirror.drawer.start(mirror.repl.scheduler);
  else mirror.drawer.stop();
}
mirror.editor.dispatch({ effects: compartments.theme.reconfigure(highlight) });

const panelOpen = () => !$('panel').hidden && (!compact.matches || sheetOpen());
let running = null;
let ranCode = null; // the code that is playing, or that played last
// Strudel moves a slider's sound as you drag it, so a new slider value is not a change to run.
const settled = (code) => code?.replace(/\bslider\(\s*-?[\d.]+/g, 'slider(');
const isEdited = () => settled(mirror.code) !== settled(ranCode);
/** Change the code to match something that you can already hear. */
function editLive(changes) {
  const edited = isEdited();
  mirror.editor.dispatch({ changes });
  if (!edited) ranCode = mirror.code;
}

/** The first phrase where nearly everything plays, because most tracks open quietly. */
function fullestBar(pattern) {
  const bars = Array.from({ length: 8 }, (_, i) => {
    const haps = pattern.queryArc(i * 8, i * 8 + 1).filter((h) => h.hasOnset());
    return new Set(haps.map((h) => h.value.orbit ?? 1)).size * 40 + Math.min(40, haps.length);
  });
  return bars.findIndex((b) => b >= Math.max(...bars) * 0.93) * 8;
}

/** Play the code from bar `from`, or run your changes while the music plays. */
async function run({ start = false, from = 0 } = {}) {
  if (!start && panelOpen()) return runPanel();
  engine.unlock(); // before anything else, while this is still part of the tap
  const playing = mirror.repl.scheduler.started;
  try {
    status('Loading sounds');
    await engine.ready;
    if (!await engine.start()) {
      return status('Your browser is waiting for a tap before it plays sound.', '', { label: 'Turn on sound', run: () => run({ start: true, from }) });
    }
    mirror.flash();
    const { code } = mirror;
    const pattern = await mirror.repl.evaluate(code, false);
    if (!pattern) return;
    running = pattern;
    ranCode = code;
    plays.playing(current.id);
    const bar = from === 'fullest' ? fullestBar(pattern) : Math.floor(from);
    const { missing } = await engine.preload(pattern, 16, bar);
    if (missing.length) status(`These sounds do not exist: ${missing.join(', ')}`, 'error');
    else status('');
    if (!playing && !mirror.repl.scheduler.started) {
      mirror.repl.scheduler.lastEnd = bar; // the clock counts on from here
      mirror.repl.start();
    }
    notes = null;
    saveTrack();
  } catch (e) {
    status(e.message, 'error');
  }
}
const stop = () => mirror.stop();
// A call, the lock screen, or another app can pause the sound. Pick it up again at the next chance.
const revive = () => { if (document.visibilityState === 'visible' && isPlaying() && engine.ac?.state !== 'running') engine.unlock(); };
document.addEventListener('visibilitychange', () => { revive(); stayAwake(); });
addEventListener('pointerup', revive, true);
/** Keep the screen on while the music plays, because a phone that locks also stops the sound. */
let awake = null;
async function stayAwake() {
  const want = isPlaying() && document.visibilityState === 'visible';
  if (!want) { awake?.release(); awake = null; return; }
  if (awake && !awake.released) return;
  try { awake = await navigator.wakeLock?.request('screen'); } catch { /* low power mode, for example */ }
  if (!isPlaying()) { awake?.release(); awake = null; }
}
const toggle = () => (isPlaying() ? stop() : run({ start: true }));
mirror.evaluate = () => run({ start: true });

// --- tracks and palettes
const trackLib = createLibrary({ store, key: 'tracks', nameOf: trackName, rename: renameTrack, builtin: tracks });
for (const t of tracks) { // edits saved by the first version of the lab
  const old = store.get(`track:${t.id}`);
  if (old) { trackLib.save(t.id, old); store.set(`track:${t.id}`, null); }
}
let current = trackLib.get(tracks[0].id);

// Listening: while the track menu is open, any track can play. Esc brings back the one you had, at the bar you left.
let home = null; // { id, bar, playing } while you listen around
let asked = null;
let going = false;
/** Loads run one at a time, and only the latest request counts. */
async function next(request) {
  asked = request;
  if (going) return;
  going = true;
  try {
    while (asked) {
      const now = asked;
      asked = null;
      await now();
    }
  } finally {
    going = false;
  }
}
const isPlaying = () => mirror.repl.scheduler.started;
function listenTo(id) {
  engine.unlock();
  home ??= { id: current.id, bar: wall.music.cycle, playing: isPlaying() };
  if (isPlaying() && current.id === id && !going) return next(stop);
  return next(() => loadTrack(id, { play: true, from: 'fullest' }));
}
function goHome() {
  const { id, bar, playing } = home;
  home = null;
  if (id === current.id && playing === isPlaying() && !going) return listTracks();
  return next(() => { if (!playing) stop(); return loadTrack(id, { play: playing, from: bar }); });
}
// Play counts exist only where worker/index.js runs. The dev server never asks for them, so your own work never counts.
const plays = createPlays({ url: 'api/plays', ids: tracks.map((t) => t.id) });
if (!import.meta.env.DEV) plays.load();
const drafts = new Set(tracks.filter((t) => t.draft).map((t) => t.id));
let trackSort = TRACK_SORTS.includes(store.get('sort')) ? store.get('sort') : TRACK_SORTS[0];
const sortNow = () => (trackSort === 'Most played' && !plays.any ? TRACK_SORTS[0] : trackSort);
const SORT_WORDS = { Newest: 'newest first', 'Most played': 'most played first' };
const trackPicker = createPicker($('track'), {
  label: 'Track', within: $('dock'),
  hint: () => (touch.matches ? (home ? `Tap outside to keep this track, or tap ${trackLib.get(home.id)?.name} to go back.` : 'Tap a play button to listen first.')
    : home ? `Press Enter to keep this track, or Esc to go back to ${trackLib.get(home.id)?.name}.` : 'To listen, select a play button or press the Right arrow key.'),
  groups: () => sortTracks(trackLib.items().map((t) => ({
    ...t, plays: plays.counts?.[t.id] ?? 0, draft: drafts.has(t.id), style: trackStyle(t.code), bpm: readBpm(t.code) ?? 120, under: sentence(trackStyle(t.code)), tag: [trackStyle(t.code), trackTempo(t.code), sortNow() === 'Most played' && plays.counts[t.id] && playsText(plays.counts[t.id])].filter(Boolean).join(', '), note: noteOf(t.code, 1),
  })), sortNow()),
  sorts: {
    names: TRACK_SORTS, value: sortNow, pick: (by) => { trackSort = by; store.set('sort', by); },
    says: () => SORT_WORDS[sortNow()] ?? `by ${sortNow().toLowerCase()}`, offers: (by) => by !== 'Most played' || plays.any,
  },
  value: () => home?.id ?? current.id,
  showing: () => current.id,
  listen: { on: () => (isPlaying() ? current.id : null), toggle: listenTo, roaming: () => Boolean(home) },
  onPick: (id) => {
    if (home?.id === id) return goHome();
    const heard = home && id === current.id && !going;
    home = null;
    if (heard) listTracks();
    else next(() => loadTrack(id));
  },
  onClose: (how) => {
    if (!home || how === 'pick') return;
    if (how === 'cancel') goHome();
    else home = null;
  },
});
const listTracks = () => trackPicker.refresh();

/** A strip of color for the palette menu. Width is the odds in a palette, and position in a gradient. */
const swatches = ({ colors, stops }) => {
  if (stops) return `linear-gradient(to right, ${stops.map((s) => `${rgbToHex(s.rgb)} ${(s.at * 100).toFixed(1)}%`).join(', ')})`;
  const total = colors.reduce((sum, [, odds]) => sum + odds, 0);
  let x = 0;
  return `linear-gradient(to right, ${colors.map(([hex, odds]) => `${hex} ${x.toFixed(1)}% ${(x += (odds / total) * 100).toFixed(1)}%`).join(', ')})`;
};
const stayHint = () => `This stays open while you try them. ${touch.matches ? 'Tap outside' : 'Press Esc'} to close.`;
const onWallToo = (e) => !touch.matches && e.target === $('wall');
const palettePicker = createPicker($('palette'), {
  label: 'Palette', grid: true, keepOpen: true, width: 484, hint: stayHint,
  groups: () => {
    const item = (p) => ({ id: p.name, name: p.name, art: swatches(p) });
    return [
      { title: 'Palettes', items: palettes.map(item) },
      { title: 'From your links', items: shelf.list.slice(gradients.length).map(item) },
      { title: 'Gradient Lab', items: gradients.map(item) },
    ];
  },
  value: () => pool.name,
  onPick: (name) => applyPalette(name),
  stay: onWallToo, // look around the wall while you choose
});

function saveTrack() {
  if (!trackLib.get(current.id)) return;
  trackLib.save(current.id, mirror.code);
  current = trackLib.get(current.id);
  listTracks();
}

async function loadTrack(id, { play = isPlaying(), save = true, from = 0 } = {}) {
  if (save) saveTrack();
  current = trackLib.get(id) ?? trackLib.get(tracks[0].id);
  mirror.setCode(current.code);
  store.set('last', current.id);
  setSeed(seed);
  listTracks();
  if (play) { mirror.repl.stop(); await run({ start: true, from }); }
}
$('track-new').onclick = () => loadTrack(trackLib.create(newTrack));
$('track-copy').onclick = () => loadTrack(trackLib.duplicate(current.id, mirror.code));
$('track-discard').onclick = async () => {
  const { id, name, own } = current;
  saveTrack();
  const undo = trackLib.discard(id);
  await loadTrack(own ? tracks[0].id : id, { save: false }); // running a track clears the status line
  status(own ? `Deleted ${name}.` : `${name} is back to its original code.`, '', {
    label: 'Undo', run: () => { saveTrack(); undo(); loadTrack(id, { save: false }); },
  });
};
listTracks();

// --- the endless performance. One seed decides every change in the music and on the wall.
const { endless } = engine;
endless.setDepth(Number(params.get('drift') ?? store.get('drift') ?? 0.6));
$('drift').value = endless.depth;
$('drift').oninput = (e) => { endless.setDepth(+e.target.value); store.set('drift', endless.depth); notes = null; keepAddress(); };
function setSeed(next) {
  seed = Math.round(clamp(next || 1, 1, 999999));
  endless.reseed(seed);
  evolution.reseed(seed);
  wall.rng = mulberry32(seed);
  $('seed').value = seed;
  keepAddress();
}
/** The address keeps the performance, so a reload or a bookmark brings it back. */
function keepAddress() {
  const url = new URL(location.href);
  url.searchParams.set('seed', seed);
  url.searchParams.set('drift', endless.depth);
  if (!current.own) url.searchParams.set('track', current.id);
  else url.searchParams.delete('track');
  history.replaceState(null, '', url);
}
/** Start the performance again from the first bar, because a seed counts from there. */
async function perform(next) {
  setSeed(next);
  if (isPlaying()) { mirror.repl.stop(); await run({ start: true }); }
}
$('seed').onchange = (e) => perform(+e.target.value);
$('seed-new').onclick = () => perform(1 + Math.floor(Math.random() * 999999));

// --- tempo. The code stays the source of truth, so the control edits setcpm() in the track.
$('bpm').onchange = () => {
  const bpm = clamp(Number($('bpm').value) || 120, 20, 300);
  const { from, to, insert } = bpmEdit(mirror.code, bpm);
  editLive({ from, to, insert });
  mirror.repl.scheduler.setCps(bpm / 240);
  $('bpm').value = bpm;
};
let codeSeen = null;
function paintTools() {
  if (mirror.code !== codeSeen) {
    codeSeen = mirror.code;
    trackGenes = new Set([...codeSeen.matchAll(/\bgene\(\s*['"`]([^'"`]+)/g)].map((m) => m[1]));
    if (document.activeElement !== $('bpm')) $('bpm').value = readBpm(codeSeen) ?? 120;
  }
  const discard = (el, item, code) => {
    const text = item.own ? 'Delete' : 'Reset';
    if (el.textContent !== text) el.textContent = text;
    el.disabled = !item.own && !item.edited && code === item.code;
  };
  discard($('track-discard'), current, mirror.code);
  const now = isPlaying() ? `Bar ${wall.music.bar + 1}: ${endless.describe(wall.music.cycle)}` : 'Stopped';
  if ($('drift-now').textContent !== now) $('drift-now').textContent = now;
  if (panelItem) discard($('panel-discard'), panelItem, panelEditor.code);
  // Run stands out only when the code has changes that you can't hear or see yet.
  const edited = panelOpen() ? panelEditor.code !== wall.sources.get(editing)?.code : isPlaying() && isEdited();
  if ($('run').classList.contains('primary') !== edited) {
    $('run').classList.toggle('primary', edited);
    $('run').textContent = edited ? 'Run changes' : 'Run';
  }
}
function sentence(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

function applyPalette(name) {
  const gradient = shelf.list.find((g) => g.name === name);
  pool.set(gradient ? paletteFrom(gradient.name, gradient.stops) : palettes.find((p) => p.name === name) ?? palettes[0]);
  palettePicker.refresh();
  store.set('palette', pool.name);
  odds.build();
  paintTheme();
}
function paintTheme() {
  shelf.retarget();
  const style = document.documentElement.style;
  style.setProperty('--ground', pool.ground);
  ROLES.forEach((r, i) => style.setProperty(`--${r}`, pool.hex[i]));
  style.setProperty('--ink', pool.ink);
  // Text on the active color: whichever of the two text colors reads better there.
  const hot = pool.hex[ROLES.indexOf('hot')];
  style.setProperty('--on-hot', contrast(hot, pool.ground) >= Math.min(4.5, contrast(hot, pool.ink)) ? pool.ground : pool.ink);
  document.documentElement.classList.toggle('paper', !pool.isDark);
  renderer.glow = pool.isDark ? 0.4 : 0;
}
const odds = createOdds($('odds'), pool, { onChange: paintTheme });
let trackGenes = new Set(); // names that the track reads
const inTrack = (name) => trackGenes.has(name);
const genes = createGenes($('panel-genes'), evolution, { getNames: () => geneNames(), inTrack, levels: wall.audio });

const geneNames = () => wall.preview?.genes ?? [];
$('genes-scatter').onclick = () => evolution.scatter(geneNames());
$('genes-reset').onclick = () => evolution.reset(geneNames());

// --- panel editor
const panelEditor = createEditor($('panel-code'), { onRun: runPanel });
let editing = null;
let panelItem = null;
let artKind = null; // what the open panel can take: a drawing, a photo, a cutout, or nothing
let drawingPicker = null;
wall.cutouts = store.get('cutouts') ?? {}; // each panel with a cutout remembers the drawing you chose for it
// While this list is open, the wall shows every match, live.
const panelPicker = createPicker($('panel-pick'), {
  label: 'Panel', within: $('dock'), hint: () => (wall.solo ? 'Choose one to show it.' : 'Choose one here or on the wall.'),
  groups: () => groupItems(panelLib.items().map((p) => ({ ...p, note: noteOf(p.code) })), PANEL_KINDS, (p) => panelKind(p.id)),
  value: () => editing,
  onPick: (id) => editPanel(id),
  onActive: (id, from) => wall.browseTo(id, from !== 'point'),
  onFilter: (ids) => { if (!wall.solo) wall.browse(ids); }, // on a phone, the list covers the wall
  onClose: () => wall.browse(null),
  stay: (e) => e.target === $('wall'),
});
const listPanels = () => panelPicker.refresh();
/** Point out the open panel on the wall. When the wall shows one panel, show that one. */
function mark() {
  const open = panelOpen();
  wall.held = open;
  wall.marked = open && !wall.solo ? editing : null;
  if (!compact.matches) return;
  if (wall.solo) { if (open) wall.only(editing); } else wall.focused = open ? wall.preview : null;
}
const keepDraft = () => { if (editing && panelLib.get(editing)) panelLib.draft(editing, panelEditor.code); };
function editPanel(id) {
  if (id === editing) return;
  keepDraft();
  editing = id;
  panelItem = panelLib.get(id);
  panelEditor.code = panelItem.draft ?? panelItem.code;
  wall.setPreview(id, previewRect());
  offerArt(panelItem.code);
  if (wall.focused && wall.focused.id !== id) wall.focused = wall.preview; // the large view follows the picker
  if (panelOpen()) mark();
  listPanels();
}
function runPanel() {
  const [id, code] = [editing, panelEditor.code];
  try {
    wall.update(id, code);
    status(onWall() ? 'Panel updated' : 'Preview updated');
  } catch (e) {
    return status(e.message, 'error');
  }
  // Save after a few frames. Code that hangs the page never gets this far, so a reload recovers.
  setTimeout(() => {
    if (!panelLib.get(id)) return;
    panelLib.save(id, code);
    panelItem = panelLib.get(editing);
    offerArt(panelItem.code);
    listPanels();
  }, 400);
}
function openNewPanel(id) {
  wall.register(id, panelLib.get(id).code);
  editPanel(id);
}
$('panel-new').onclick = () => openNewPanel(panelLib.create(newPanel));
$('panel-copy').onclick = () => {
  try {
    const id = panelLib.duplicate(editing, panelEditor.code);
    if (wall.cutouts[editing]) setCutout(id, wall.cutouts[editing]);
    openNewPanel(id);
  } catch (e) {
    panelLib.discard(panelLib.items().at(-1).id);
    status(`Fix this panel before you duplicate it: ${e.message}`, 'error');
  }
};
$('panel-discard').onclick = () => {
  const { id, name, own } = panelItem;
  keepDraft();
  const undo = panelLib.discard(id);
  const reopen = () => { editing = null; editPanel(id); };
  editing = null;
  if (own) {
    editPanel('ridgelines');
    wall.remove(id);
  } else {
    wall.update(id, panelLib.get(id).code);
    reopen();
  }
  status(own ? `Deleted ${name}.` : `${name} is back to its original code.`, '', {
    label: 'Undo',
    run: () => {
      keepDraft();
      undo();
      const { code } = panelLib.get(id);
      if (own) wall.register(id, code);
      else wall.update(id, code);
      reopen();
    },
  });
};

// The preview is drawn on the wall's canvas, behind an opening in the dock.
function previewRect() {
  const r = $('panel-preview').getBoundingClientRect();
  // Scrolled further than the tab row can cover, it would show in the gap over the dock.
  if (r.top < $('panel').getBoundingClientRect().top - 40) return null;
  return r.width > 40 && r.height > 40 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null;
}
const placePreview = () => { if (wall.preview) wall.preview.free = previewRect(); };
new ResizeObserver(placePreview).observe($('panel-preview'));
$('panel').addEventListener('scroll', placePreview, { passive: true });
addEventListener('pagehide', () => { saveTrack(); keepDraft(); });

// One button: place the open panel, pin it, or unpin it.
const onWall = () => wall.panels.find((p) => p.id === editing);
const isPinned = () => Boolean(onWall()?.pinned);
$('panel-show').onclick = () => {
  if (isPinned()) return wall.unpin(editing);
  try {
    if (panelEditor.code !== wall.sources.get(editing).code) runPanel();
    const p = wall.show(editing);
    if (!p.error) status('Pinned to the wall');
  } catch (e) {
    status(e.message, 'error');
  }
};

// The large preview fills the wall while you work, and leaves the dock's height to the code.
const isLarge = () => wall.focused?.id === editing;
function setLarge(on) {
  if (wall.solo) return; // it is already large
  wall.focused = on ? wall.preview : null;
  wall.hover = null;
}
$('panel-large').onclick = () => setLarge(!isLarge());
function paintPlacing() {
  if (wall.solo) {
    const { title } = wall.sources.get(wall.panels[0]?.id) ?? {};
    if (title && $('panel-name').textContent !== title) $('panel-name').textContent = title;
  }
  const large = isLarge();
  if ($('panel-preview').hidden !== large) {
    $('panel-preview').hidden = large;
    $('panel-large').setAttribute('aria-pressed', large);
  }
  const live = Boolean(onWall());
  const text = isPinned() ? 'Unpin' : live ? 'Pin' : 'Put on wall';
  if ($('panel-show').textContent !== text) $('panel-show').textContent = text;
  $('drag-hint').hidden = wall.solo ? isPinned() : live || large || compact.matches;
  const hint = wall.solo ? 'Pin this panel to keep it on the wall.' : 'Drag onto the wall, or';
  if ($('drag-hint').textContent !== hint) $('drag-hint').textContent = hint;
}
editPanel('ridgelines');

// --- stem mutes, with a level meter behind each name
const logoDots = [...document.querySelectorAll('#logo circle')];
const stemButtons = engine.stems.map((stem, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = stem.name;
  b.title = `Mute ${stem.name} (${i + 1})`;
  for (const el of [b, logoDots[i]]) el.style.setProperty('--c', `var(--${STEM_ROLES[i]})`);
  b.onclick = () => setMute(i, !stem.muted);
  $('stems').append(b);
  return b;
});
function setMute(i, muted) {
  engine.setMuted(i, muted);
  stemButtons[i].setAttribute('aria-pressed', muted);
  logoDots[i].classList.toggle('muted', muted);
}
stemButtons.forEach((_, i) => setMute(i, false));

// Strudel builds the sliders inside the code, so fill them as they appear and move.
const paintSliders = () => $('sound').querySelectorAll('input[type=range]').forEach(paintRange);
addEventListener('input', (e) => { if (e.target.type === 'range') paintRange(e.target); });
new MutationObserver(paintSliders).observe($('sound'), { childList: true, subtree: true });
paintSliders();

// --- tabs
const tabs = ['sound', 'panel'];
function openTab(name, focus = false) {
  if (name === 'panel' && wall.solo && wall.panels[0] && $('panel').hidden) editPanel(wall.panels[0].id);
  for (const t of tabs) {
    const on = t === name;
    $(`tab-${t}`).setAttribute('aria-selected', on);
    $(`tab-${t}`).tabIndex = on ? 0 : -1;
    $(t).hidden = !on;
  }
  mark();
  light();
  if (focus) $(`tab-${name}`).focus();
}
tabs.forEach((t, i) => {
  $(`tab-${t}`).onclick = () => openTab(t);
  $(`tab-${t}`).onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) openTab(tabs[(i + d + tabs.length) % tabs.length], true);
  };
});

// --- the sheet and the menu on a phone
function setSheet(open) {
  document.body.classList.toggle('sheet', open);
  $('edit').textContent = open ? '' : 'Edit'; // the style sheet draws the X
  $('edit').ariaLabel = open ? 'Close the editors' : null;
  $('edit').setAttribute('aria-expanded', open);
  if (open) {
    if (wall.solo && !$('panel').hidden && wall.panels[0]) editPanel(wall.panels[0].id);
    openTab(wall.focused ? 'panel' : tabs.find((t) => !$(t).hidden));
  } else mark();
  light();
  resize();
}
$('edit').onclick = () => setSheet(!sheetOpen());
/** On a phone, go to the next panel or the one before. */
function stepPanel(d) {
  const id = wall.step(d);
  if (panelOpen()) editPanel(id);
}
$('panel-back').onclick = () => stepPanel(-1);
$('panel-next').onclick = () => stepPanel(1);
$('panel-name').onclick = () => { openTab('panel'); setSheet(true); };
function setMenu(open) {
  document.body.classList.toggle('menu', open);
  $('menu').setAttribute('aria-expanded', open);
}
$('menu').onclick = () => setMenu(!document.body.classList.contains('menu'));
addEventListener('pointerdown', (e) => {
  if (!document.body.classList.contains('menu') || e.target.closest('#more, #menu')) return;
  closed.at = performance.now();
  setMenu(false);
}, true);
for (const id of ['hide', 'help', 'snap', 'record']) $(id).addEventListener('click', () => setMenu(false));
/** The color odds are along the bottom of a desktop, and in the menu on a phone. */
function adapt() {
  if (compact.matches) $('more').append($('odds'));
  else $('show').before($('odds'));
  setMenu(false);
  setSheet(sheetOpen());
}
compact.addEventListener('change', adapt);

// --- evolution
function evolveWall() {
  pool.drift(evolution.rng, evolution.amount * 0.5);
  odds.sync();
  const share = evolution.generation % 6 === 0 ? 1 : 0.22 + evolution.amount * 0.3;
  if (!wall.focused && !wall.edit) wall.retile(share);
}
evolution.listeners.add(evolveWall);
function shuffle() {
  // Half the time a classic palette, and otherwise a gradient.
  applyPalette((Math.random() < 0.5 ? palettes[Math.floor(Math.random() * palettes.length)] : shelf.random()).name);
  wall.focused = null;
  wall.retile(1);
}

// --- controls
$('play').onclick = toggle;
$('run').onclick = () => run();
$('every').onchange = (e) => { evolution.every = +e.target.value; evolution.lastPhrase = null; };
$('mutate').onclick = () => evolution.mutate();
$('shuffle').onclick = shuffle;

// --- your artwork: SVG drawings for the panels, and photos for color
/** With a panel ID in `into`, a drawing becomes that panel's cutout. Otherwise it goes to the Artwork panel. */
async function addArt(files, into = null) {
  for (const file of files) {
    const title = file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Drawing';
    try {
      if (/svg/.test(file.type) || /\.svg$/i.test(file.name)) {
        const { name, kept } = await art.add(await file.text(), title, { use: !into });
        if (into) setCutout(into, name);
        showArt(into ?? 'artwork');
        art.onChange();
        const where = into ? `${name} is now the shape on ${panelLib.get(into)?.name ?? 'this panel'}.` : `${name} is on the Artwork panel. Click Shape pack to fill it.`;
        status(kept ? where : `${name} works until you reload. This browser has no room to save it.`);
      } else if (/^image\//.test(file.type)) {
        const rgb = await readPhoto(file);
        art.setPhoto(title, rgb);
        const [name] = shelf.add([[pack(imageStops(rgb)), title]]);
        if (name) { store.set('gradients', shelf.added); applyPalette(name); }
        showArt('picture');
        status(name ? `The palette now comes from ${title}.` : `${title} is on the Picture tiles panel. The gradient shelf is full.`);
      } else throw new Error(`${file.name} is not an SVG or a picture.`);
    } catch (e) {
      status(e.message, 'error');
    }
  }
}
/** Bring a panel that shows the new artwork onto the wall. */
function showArt(id) {
  try { wall.show(id); } catch { /* every spot is pinned, and the artwork is ready when there is room */ }
}
function setCutout(id, name) {
  wall.cutouts[id] = name;
  store.set('cutouts', wall.cutouts);
}
// Only a panel that shows a drawing or a photo offers a way to change it.
drawingPicker = createPicker($('drawing'), {
  label: 'Drawing', grid: true, pictures: true, keepOpen: true, within: $('dock'), hint: stayHint,
  groups: () => {
    const item = (d) => ({ id: d.name, name: sentence(d.name), art: `center / contain no-repeat url("${d.thumb}"), #f2f2f0` });
    const of = (test) => art.list.filter(test).map(item);
    const groups = [{ title: 'Yours', items: of((d) => d.own) }, { title: 'In the lab', items: of((d) => !d.own && !d.shape) }];
    if (artKind === 'cutout') groups.splice(1, 0, { title: 'Bold shapes', items: of((d) => d.shape).sort((p, q) => (q.id === 'ghost') - (p.id === 'ghost')) });
    return groups;
  },
  value: () => {
    if (artKind !== 'cutout') return art.active?.name;
    const mine = wall.cutouts[editing];
    return art.find(mine) ? mine : panelItem.code.match(/\bcutout\(\s*['"`]([^'"`]+)/)?.[1] ?? 'ghost';
  },
  onPick: (name) => {
    if (artKind === 'cutout') setCutout(editing, name);
    else art.use(name);
    drawingPicker.refresh();
  },
  stay: onWallToo,
});
art.onChange = () => drawingPicker.refresh();
art.ready.then(art.onChange);
function offerArt(code) {
  const kind = /\bcutout\(/.test(code) ? 'cutout' : /\bstamp\(\s*null/.test(code) ? 'drawing' : /\bart\.photo\b/.test(code) ? 'photo' : null;
  artKind = kind;
  $('panel-art').hidden = !kind;
  $('drawing').hidden = kind !== 'drawing' && kind !== 'cutout';
  drawingPicker?.refresh();
  $('art').textContent = kind === 'photo' ? 'Add photo' : 'Add SVG';
  $('art').title = kind === 'photo' ? 'Rebuild a photo in tiles, and make a palette from its colors' : kind === 'cutout' ? 'Use an SVG of your own as the shape in this panel' : 'Add a drawing of your own to this panel';
  $('art-file').accept = kind === 'photo' ? 'image/png,image/jpeg,image/webp,image/avif,image/gif' : '.svg,image/svg+xml';
}
offerArt(panelItem.code);
$('art').onclick = () => $('art-file').click();
/** The open panel, when it has a cutout to fill. */
const openCutout = () => (panelOpen() && artKind === 'cutout' ? editing : null);
$('art-file').onchange = async (e) => { await addArt([...e.target.files], openCutout()); e.target.value = ''; };
const carriesFiles = (e) => e.dataTransfer?.types.includes('Files');
addEventListener('dragover', (e) => {
  if (!carriesFiles(e)) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  document.body.classList.add('dropping');
});
addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('dropping'); });
addEventListener('drop', (e) => {
  document.body.classList.remove('dropping');
  if (!carriesFiles(e)) return;
  e.preventDefault();
  // A panel under the pointer comes before the one in the dock.
  const under = e.target === $('wall') ? wall.at(e.clientX, e.clientY) : null;
  addArt([...e.dataTransfer.files], under ? under.cutout && under.id : openCutout());
});
addEventListener('paste', (e) => {
  const files = [...e.clipboardData.files];
  if (files.length && !e.target.closest?.('.cm-editor, input')) return void addArt(files, openCutout());
  const found = e.target.closest?.('.cm-editor, input') ? [] : fromLink(e.clipboardData.getData('text'));
  if (!found.length) return;
  const names = shelf.add(found);
  if (!names.length) return status('The gradient shelf is full.', 'warn');
  store.set('gradients', shelf.added);
  applyPalette(names[0]);
  status(names.length > 1 ? `Added ${names.length} gradients from your link.` : `Now using ${names[0]}.`);
});
const setGrain = () => { renderer.grain = $('grain').value * 0.9; };
$('grain').oninput = () => { store.set('grain', +$('grain').value); setGrain(); };
$('grain').value = store.get('grain') ?? 0.2;
setGrain();
$('volume').oninput = () => { engine.setVolume($('volume').value ** 1.6); store.set('volume', $('volume').value); };
$('volume').value = params.get('volume') ?? store.get('volume') ?? 0.8;
engine.volume = $('volume').value ** 1.6;
[$('grain'), $('volume')].forEach(paintRange);
$('help').onclick = () => $('guide').showModal();

function setBare(bare) {
  document.body.classList.toggle('bare', bare);
  $('show').hidden = !bare;
  if (bare && sheetOpen()) setSheet(false);
  light();
  resize();
}
$('hide').onclick = () => setBare(true);
$('show').onclick = () => setBare(false);
let awakeTimer;
function wake() {
  document.body.classList.add('awake');
  clearTimeout(awakeTimer);
  awakeTimer = setTimeout(() => document.body.classList.remove('awake'), touch.matches ? 4000 : 1800);
}
addEventListener('pointermove', wake);
addEventListener('pointerdown', wake);

const stamp = () => `polymer-${current.id.replace(/^my-/, '')}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
let wantSnapshot = false;
$('snap').onclick = () => { wantSnapshot = true; };

let recorder = null;
$('record').onclick = async () => {
  if (recorder) return recorder.stop();
  engine.unlock();
  await engine.ready;
  await engine.start();
  const stream = $('wall').captureStream(60);
  engine.recordStream().getAudioTracks().forEach((t) => stream.addTrack(t));
  const type = ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const chunks = [];
  try {
    recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 24e6, audioBitsPerSecond: 256e3 });
  } catch (e) {
    status(`This browser cannot record: ${e.message}`, 'error');
    return;
  }
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => {
    recorder = null;
    stream.getVideoTracks().forEach((t) => t.stop());
    $('record').classList.remove('on');
    $('record').textContent = 'Record';
    download(new Blob(chunks, { type }), `${stamp()}.${type.includes('mp4') ? 'mp4' : 'webm'}`);
    status('Recording saved');
  };
  recorder.start(1000);
  $('record').classList.add('on');
  $('record').textContent = 'Stop recording';
};

// --- wall interaction
const canvas = $('wall');
const arranger = createArranger({
  canvas, handle: $('panel-preview'), wall,
  canAdd: () => !compact.matches, // the sheet covers the wall
  onStep: stepPanel,
  onOpen: (id) => {
    if (compact.matches) {
      if (performance.now() - closed.at < 500) return;
      if (wall.solo) return setBare(!document.body.classList.contains('bare'));
      // One tap fills the wall with a panel, and the next one goes back.
      if (wall.focused) return setLarge(false);
      editPanel(id);
      wall.focused = wall.panels.find((p) => p.id === id) ?? null;
      return;
    }
    editPanel(id);
    if (!document.body.classList.contains('bare')) openTab('panel');
  },
  onBrowse: {
    pick: panelPicker.pick,
    point: panelPicker.point,
  },
  onPlace: (p) => { if (!p.error) status('Placed and pinned. Press P over the panel to unpin it.'); },
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && arranger.active) { arranger.cancel(); return; }
  if (e.key === 'Escape' && wall.focused && !e.defaultPrevented) { setLarge(false); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('.cm-editor, input, select, dialog, [role=separator]')) return;
  if (e.key === ' ' && e.target.closest('button')) return; // Space already presses the button
  const action = {
    ' ': toggle, m: () => evolution.mutate(), s: shuffle, h: () => setBare(!document.body.classList.contains('bare')),
    f: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
    c: () => $('snap').click(), r: () => $('record').click(),
    l: () => setLarge(!isLarge()),
    p: () => {
      if (wall.hover === wall.preview) $('panel-show').click();
      else if (wall.hover) wall.hover.pinned = !wall.hover.pinned;
    },
  }[e.key.toLowerCase()];
  const stem = Number(e.key) - 1;
  if (engine.stems[stem]) setMute(stem, !engine.stems[stem].muted);
  if (action) { e.preventDefault(); action(); }
});

// --- sizing. The renderer lowers its resolution if frames run long.
let quality = Math.min(devicePixelRatio, 2);
let playerHeight = 0; // on a phone, with the sheet closed
function resize() {
  const [w, h] = [innerWidth, innerHeight];
  const bare = document.body.classList.contains('bare');
  const small = compact.matches;
  const dock = $('dock');
  if (small) dock.removeAttribute('style');
  // The bar's padding is also the space that a notch needs.
  wall.margin = small ? parseFloat(getComputedStyle($('bar')).paddingLeft) : 14;
  wall.least = small ? 2 : 3;
  wall.solo = single.matches;
  if (small && !bare && !sheetOpen()) playerHeight = $('player').offsetHeight + parseFloat(getComputedStyle(dock).paddingBottom) + (innerHeight > 500 ? $('one').offsetHeight : 0);
  wall.top = bare ? 14 : small ? $('bar').offsetHeight + 4 : 54;
  wall.bottom = bare ? 14 : small ? playerHeight + 4 : 48;
  wall.dock = bare || small ? null : { w: Math.min(5, Math.max(4, Math.round(w / 420))), h: 99 };
  const beside = sheetOpen() && !bare && dock.offsetLeft > 0; // on its side, the sheet is next to the wall
  wall.cover = sheetOpen() && !bare && !beside ? Math.max(0, h - wall.bottom - dock.getBoundingClientRect().top) : 0;
  renderer.resize(w, h, quality);
  wall.layout(beside ? dock.offsetLeft : w, h);
  if (wall.dock) {
    const r = wall.rect(wall.dockTile()[0]);
    Object.assign(dock.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
  }
  placePreview();
}
addEventListener('resize', resize);
// Keep the sheet over a phone's keyboard, which covers the page without resizing it.
visualViewport?.addEventListener('resize', () => {
  const keys = visualViewport.scale > 1.01 ? 0 : Math.max(0, innerHeight - visualViewport.height);
  document.documentElement.style.setProperty('--keys', `${Math.round(keys)}px`);
  if (sheetOpen()) resize();
});

// --- frame loop
let last = performance.now();
let slow = 0;
let scoreAt = -1;
let notes = null; // the notes in view, by identity
function frame(t) {
  requestAnimationFrame(frame);
  const raw = (t - last) / 1000;
  last = t;
  const dt = Math.min(raw, 0.05);
  const { scheduler } = mirror.repl;
  const m = wall.music;
  if (scheduler.started) {
    m.cycle = Math.max(0, scheduler.now());
    m.bpm = scheduler.cps * 240;
    m.bar = Math.floor(m.cycle);
    m.beat = (m.cycle * 4) % 1;
    const step = Math.floor(m.cycle * 2);
    if (running && (!notes || step !== scoreAt)) {
      const at = step / 2;
      // Reading ahead is slow, so ask only for the half cycle that came into view.
      const next = notes && step === scoreAt + 1;
      if (!next) notes = new Map();
      scoreAt = step;
      // Held notes come back in pieces, one per cycle, so keep each whole once.
      for (const h of running.queryArc(next ? at + 3.5 : Math.max(0, at - 1), at + 4)) {
        if (!h.whole) continue;
        const [begin, end, orbit] = [+h.whole.begin, +h.whole.end, h.value.orbit ?? 1];
        const note = midiOf(h.value);
        notes.set(`${begin} ${end} ${orbit} ${note} ${h.value.s}`, { begin, end, orbit, note });
      }
      for (const [key, n] of notes) if (n.end < at - 1) notes.delete(key);
      m.score = [...notes.values()];
    }
  }
  const events = engine.frame(dt);
  if (scheduler.started) evolution.tick(m.cycle, dt, wall.audio);
  else evolution.tick(evolution.lastPhrase === null ? 0 : evolution.lastPhrase * evolution.every, dt, wall.audio);
  shelf.frame(dt);
  wall.capturing = wantSnapshot;
  wall.frame(dt, events);
  if (wantSnapshot) {
    wantSnapshot = false;
    canvas.toBlob((b) => { download(b, `${stamp()}.png`); status('Image saved'); });
  }
  arranger.follow();
  genes.frame(); // reads layout, so it goes before anything that writes styles
  odds.frame();
  paintPlacing();
  paintTools();
  logoDots.forEach((dot, i) => dot.style.setProperty('--level', wall.calm ? 0 : engine.stems[i].level.toFixed(2)));
  stemButtons.forEach((b, i) => b.style.setProperty('--level', `${Math.round(engine.stems[i].level * 100)}%`));

  if (document.visibilityState === 'visible' && raw < 0.25) slow += raw > 0.024 ? 1 : -0.6;
  slow = Math.max(0, slow);
  if (slow > 90 && quality > 1) {
    quality = Math.max(1, quality - 0.5);
    slow = 0;
    renderer.resize(innerWidth, innerHeight, quality);
  }
}

await Promise.all([document.fonts.load('300 24px Rajdhani'), document.fonts.load('12px "Share Tech Mono"')]);
applyPalette(params.get('palette') ?? store.get('palette') ?? palettes[0].name);
loadTrack(params.get('track') ?? store.get('last') ?? tracks[0].id, { play: false, save: false });
// The page shows before this code arrives, so Play waits until a tap can do something.
$('play').ariaLabel = 'Play';
$('play').disabled = false;
adapt();
requestAnimationFrame(frame);
// Compile the shader panels now, so the first one to appear does not hold up a beat.
[...wall.sources.keys()].forEach((id, i) => setTimeout(() => wall.warm(id), 1500 + i * 60));
if (import.meta.env.DEV) window.lab = { wall, engine, evolution, pool, mirror, renderer, run, stop, loadTrack, tracks, setBare, setSheet, setMenu, stepPanel, trackLib, panelLib, editPanel, openTab };
