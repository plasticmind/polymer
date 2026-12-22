// Development only. Times how long each panel takes to draw, with the panel filling the wall and the music playing.
// In the console: (await import('/tools/draw-time.js')).default(['flyover', 'contour'])
export default async function drawTime(ids, ms = 1500) {
  const lab = window.lab, wait = (t) => new Promise((r) => setTimeout(r, t)), out = {};
  document.querySelector('#tab-panel').click();
  if (document.querySelector('#panel-large').getAttribute('aria-pressed') !== 'true') document.querySelector('#panel-large').click();
  const frame = lab.wall.frame;
  for (const id of ids) {
    lab.editPanel(id);
    await wait(900);
    const cpu = [];
    lab.wall.frame = function (...a) { const t = performance.now(); frame.apply(this, a); cpu.push(performance.now() - t); };
    await wait(ms);
    delete lab.wall.frame;
    cpu.sort((a, b) => a - b);
    out[id] = [+(cpu.reduce((a, b) => a + b, 0) / cpu.length).toFixed(2), +cpu[Math.floor(cpu.length * 0.95)].toFixed(2), Math.round(cpu.length / (ms / 1000)), lab.wall.focused?.error ?? ''];
  }
  return out;
}
