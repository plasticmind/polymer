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

/** What the comment at the top of the code says, from line `from` on. */
export function noteOf(code, from = 0) {
  const lines = code.split('\n');
  const text = [];
  for (let i = from; lines[i]?.startsWith('//'); i++) text.push(lines[i].replace(/^\/\/\s*/, ''));
  return text.join(' ');
}
