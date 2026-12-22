// One floor per beat. Floors record how loud that beat was, then the tower restarts.
panel('Voxel tower', { tag: 'energy / beat', sizes: ['1x3', '1x4', '2x4', '2x3'] });
let floors = [], last = -1;
const taper = gene('taper', 0.3, 1, { value: 0.6 });
draw((w, h) => {
  const b = floor(music.cycle * 4);
  if (music.playing && b !== last) { last = b; floors.push({ v: a.level, col: random(1000) }); if (floors.length > 40) floors = []; }
  const s = min(w * 0.3, 40), fh = (h - s * 2.4) / 42;
  floors.forEach((f, i) => {
    const k = s * (1 - (i / 40) * (1 - taper()) * 0.8) * (0.62 + f.v * 0.38);
    const top = i >= floors.length - 2;
    cube(w / 2, h - s * 1.1, -k / 2, -k / 2, i * fh, k, k, fh * (top ? 1.6 : 0.92), top ? c.hot : f.v > 0.92 ? c.light : i % 8 === 0 ? c.deep : c.main);
  });
  num(floors.length.toString().padStart(2, '0'), 0, 22);
  text('of 40', 0, 34, { size: 8 });
});
