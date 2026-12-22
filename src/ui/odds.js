import { paintRange } from './range.js';

/** The color pool as a strip. Width is the odds you set; fill is the live odds. */
export function createOdds(root, pool, { onChange }) {
  let live = [];
  root.innerHTML = '<label class="bias">Audio bias <input name="bias" type="range" min="0" max="1" step="0.01"></label><label class="bias" title="SVG noise over the whole wall">Grain <input id="grain" name="grain" type="range" min="0" max="1" step="0.01"></label><span class="name">Odds</span><div class="strip"></div>';
  const bias = root.querySelector('input');
  bias.value = pool.bias;
  bias.oninput = () => { pool.bias = +bias.value; };
  paintRange(bias);
  const strip = root.querySelector('.strip');

  const sync = () => {
    strip.querySelectorAll('.swatch').forEach((s, i) => {
      s.style.flex = `${pool.weights[i]} 1 0`;
      s.style.setProperty('--c', pool.hex[i]);
      s.title = `${pool.hex[i]}, ${(pool.weights[i] * 100).toFixed(1)}%`;
      s.firstElementChild.nextElementSibling.setAttribute('aria-label', `Color ${i + 1}, ${(pool.weights[i] * 100).toFixed(0)} percent`);
    });
    strip.querySelectorAll('.divider').forEach((d, i) => d.setAttribute('aria-valuenow', Math.round(pool.weights[i] * 100)));
  };

  const build = () => {
    strip.replaceChildren();
    pool.hex.forEach((hex, i) => {
      const s = document.createElement('div');
      s.className = 'swatch';
      s.innerHTML = `<i></i><input name="color-${i}" type="color">`;
      s.lastElementChild.value = hex;
      s.lastElementChild.oninput = (e) => { pool.setHex(i, e.target.value); sync(); onChange(); };
      strip.append(s);
      if (i === pool.size - 1) return;
      const d = document.createElement('div');
      d.className = 'divider';
      Object.entries({ role: 'separator', tabindex: 0, 'aria-orientation': 'vertical', 'aria-label': `Odds between color ${i + 1} and ${i + 2}`, 'aria-valuemin': 0, 'aria-valuemax': 100 })
        .forEach(([k, v]) => d.setAttribute(k, v));
      d.onpointerdown = (e) => {
        d.setPointerCapture(e.pointerId);
        let x = e.clientX;
        d.onpointermove = (m) => { pool.shiftBoundary(i, (m.clientX - x) / strip.clientWidth); x = m.clientX; sync(); };
        d.onpointerup = () => { d.onpointermove = null; };
      };
      d.onkeydown = (e) => {
        const step = { ArrowLeft: -0.01, ArrowRight: 0.01 }[e.key];
        if (step) { pool.shiftBoundary(i, step); sync(); e.preventDefault(); }
      };
      strip.append(d);
    });
    live = [...strip.querySelectorAll('i')];
    sync();
  };
  build();

  return {
    build, sync,
    frame() { live.forEach((el, i) => { el.style.transform = `scaleY(${Math.min(1, (pool.live[i] / (pool.weights[i] || 1)) * 0.5).toFixed(3)})`; }); },
  };
}
