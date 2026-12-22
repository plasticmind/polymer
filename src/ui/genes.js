import { paintCentered, paintRange } from './range.js';

// The sounds that can push a gene, and what each one follows.
const SOURCES = {
  sub: 'The deepest bass, under 70 Hz', bass: 'Bass, 70 to 200 Hz', mid: 'Mids, 600 Hz to 2.4 kHz', high: 'Highs, 2.4 to 7 kHz',
  kick: 'Each kick', snare: 'Each snare or clap', hat: 'Each hi-hat', level: 'Loudness right now', energy: 'Loudness over the last few seconds',
};

/** Controls for the genes of one panel. getNames() returns the genes it declares, and levels holds the live sounds. */
export function createGenes(root, evolution, { getNames, inTrack, levels }) {
  let rows = [];
  let key = null;

  // Genes of one panel often share a first word, which its title already says.
  const shorten = (name, names) => {
    const [first, ...rest] = name.split('_');
    const shared = rest.length && names.filter((n) => n.startsWith(`${first}_`)).length > 1;
    return (shared ? rest : [first, ...rest]).join(' ').trim();
  };

  const build = (names) => {
    root.replaceChildren();
    if (!names.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = "None yet. Add const size = gene('size', 0, 1) to the code, then read it with size().";
      root.append(p);
    }
    rows = names.map((name) => {
      const g = evolution.genes.get(name);
      const plain = shorten(name, names);
      const row = document.createElement('div');
      row.className = 'gene';
      row.innerHTML = `<label></label><output></output><button type="button" class="lock">Lock</button>
        <div class="track"><input type="range" min="${g.min}" max="${g.max}" step="${g.step || (g.max - g.min) / 200}"><i></i></div>
        <div class="sources" role="group">${Object.entries(SOURCES).map(([s, about]) => `<button type="button" title="${about}" style="--level: var(--sound-${s})">${s}</button>`).join('')}</div>
        <div class="route"><span></span><input class="centered" type="range" min="-1" max="1" step="0.01"><output></output></div><small></small>`;
      const [slider, amount] = row.querySelectorAll('input');
      const [out, push] = row.querySelectorAll('output');
      const [label, lock, sources, route, live, by, note] = ['label', '.lock', '.sources', '.route', 'i', '.route span', 'small'].map((q) => row.querySelector(q));
      label.textContent = plain;
      label.title = `gene('${name}'), from ${g.min} to ${g.max}`;
      label.htmlFor = slider.id = slider.name = `gene-${name}`;
      lock.setAttribute('aria-label', `Lock ${plain}`);
      lock.title = 'A locked gene ignores Mutate, Shuffle, and evolution';
      lock.onclick = () => { g.locked = !g.locked; };
      sources.setAttribute('aria-label', `Sound that pushes ${plain}`);
      amount.name = `gene-${name}-amount`;
      amount.setAttribute('aria-label', `How far the sound pushes ${plain}`);
      amount.title = 'Left of center pushes down, and right of center pushes up.';
      slider.oninput = () => { g.base = g.current = +slider.value; };
      amount.oninput = () => { g.amount = +amount.value; };
      const buttons = [...sources.children].map((b, i) => {
        const source = Object.keys(SOURCES)[i];
        b.onclick = () => {
          g.source = g.source === source ? 'none' : source;
          if (g.source !== 'none' && !g.amount) g.amount = 0.4;
        };
        return [b, source];
      });
      root.append(row);
      return { name, g, slider, amount, lock, route, by, out, push, note, live, buttons };
    });
  };

  return {
    frame() {
      if (!root.offsetParent) return;
      const names = getNames().filter((n) => evolution.genes.has(n));
      // The range is part of the key, so editing it in the code rebuilds the slider.
      const next = names.map((n) => { const g = evolution.genes.get(n); return [n, g.min, g.max, g.step]; }).join(';');
      if (next !== key) { key = next; build(names); }
      if (names.length) for (const s of Object.keys(SOURCES)) root.style.setProperty(`--sound-${s}`, (levels[s] ?? 0).toFixed(2));
      const set = (el, prop, v) => { if (el[prop] !== v) el[prop] = v; };
      for (const { name, g, slider, amount, lock, route, by, out, push, note, live, buttons } of rows) {
        const part = (v) => ((v - g.min) / (g.max - g.min || 1)) * 100;
        if (document.activeElement !== slider) set(slider, 'value', String(g.base));
        set(amount, 'value', String(g.amount));
        set(route, 'hidden', g.source === 'none');
        set(by, 'textContent', `${g.source} push`);
        set(push, 'value', `${g.amount > 0 ? '+' : ''}${Math.round(g.amount * 100)}%`);
        for (const [b, source] of buttons) set(b, 'ariaPressed', String(g.source === source));
        paintRange(slider);
        paintCentered(amount);
        live.style.left = `calc(4px + (100% - 8px) * ${(part(g.out) / 100).toFixed(4)})`; // the thumb is 8 px wide
        set(out, 'value', g.step >= 1 ? String(g.out) : g.out.toFixed(g.max < 0.1 ? 3 : 2));
        set(lock, 'ariaPressed', String(g.locked));
        set(note, 'textContent', inTrack(name) ? 'This track reads this gene, so it changes the sound too.' : '');
      }
    },
  };
}
