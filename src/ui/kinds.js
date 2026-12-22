// How the pickers sort the built-in panels and tracks, and what they say about each one.
const PANELS = {
  Spectrum: 'barcode radial ridgelines thermal flyover skyline sankey parallel matrix',
  'Stems and mix': 'mixer levels impulse lanes horizon river rose magnetosphere relief',
  'Loudness and waveform': 'dial usage readout tower voice scopes lissajous helix',
  Notes: 'score eventlog scatter pitchclass globe radar pegs targets truchet',
  'Beats and phrases': 'phase hourglass orrery pendulums sorter cube formation',
  'Shapes and artwork': 'packing mosaic artwork dotspiral dotsphere gravitywell knock loopfield picture',
  'Color and texture': 'prism gradientlab grainfield marbling papercut mandala contour treemap',
  'Motion and trails': 'orbit butterfly swarm wake',
  Controls: 'routes',
};
const kinds = Object.fromEntries(Object.entries(PANELS).flatMap(([kind, ids]) => ids.split(' ').map((id) => [id, kind])));
export const PANEL_KINDS = [...Object.keys(PANELS), 'More'];
export const panelKind = (id) => kinds[id] ?? 'More';

// The first match wins, so "electro house" is house and "ambient techno" is techno.
const STYLES = [
  ['Demoscene', /demoscene/],
  ['Trance', /trance/], ['Techno', /techno/], ['House and garage', /house|garage/], ['Bass and electro', /drum and bass|dubstep|electro/],
  ['Synth, pop, and score', /synth|pop|chiptune|ambient|cinematic/],
];
export const TRACK_KINDS = [...STYLES.map(([title]) => title), 'More'];
export const trackKind = (style) => STYLES.find(([, test]) => test.test(style))?.[0] ?? 'More';

const TEMPOS = [['Under 100 bpm', 0], ['100 to 119 bpm', 100], ['120 to 134 bpm', 120], ['135 bpm and up', 135]];
export const TRACK_SORTS = ['Tempo', 'Most played', 'Newest', 'Name', 'Style'];
/** Tracks in titled groups, with yours first and then drafts. Each item has { name, own, draft, style, bpm, plays }, and they arrive oldest first. */
export function sortTracks(items, by) {
  const rest = items.filter((t) => !t.own && !t.draft);
  const byName = (a, b) => a.name.localeCompare(b.name);
  const groups = {
    'Most played': () => [
      { title: 'Most played', items: rest.filter((t) => t.plays).sort((a, b) => b.plays - a.plays || byName(a, b)) },
      { title: 'Not played yet', items: rest.filter((t) => !t.plays).sort(byName) },
    ],
    Newest: () => [{ title: 'Newest first', items: rest.toReversed() }],
    Name: () => [{ title: 'A to Z', items: rest.toSorted(byName) }],
    Style: () => TRACK_KINDS.map((title) => ({ title, items: rest.filter((t) => trackKind(t.style) === title) })),
    Tempo: () => TEMPOS.map(([title, from], i) => ({
      title, items: rest.filter((t) => t.bpm >= from && t.bpm < (TEMPOS[i + 1]?.[1] ?? Infinity)).sort((a, b) => a.bpm - b.bpm || byName(a, b)),
    })),
  };
  return [{ title: 'Yours', items: items.filter((t) => t.own) }, { title: 'In progress', items: items.filter((t) => t.draft && !t.own) }, ...(groups[by] ?? groups.Tempo)()];
}

/** What the comment at the top of the code says, from line `from` on. */
export function noteOf(code, from = 0) {
  const lines = code.split('\n');
  const text = [];
  for (let i = from; lines[i]?.startsWith('//'); i++) text.push(lines[i].replace(/^\/\/\s*/, ''));
  return text.join(' ');
}
