import test from 'node:test';
import assert from 'node:assert/strict';
import { ColorPool, contrast, luminance, palettes } from '../src/color.js';
import { fromLink, gradients, imageStops, pack, paletteFrom, printsFrom, rampBytes, sample, toLch, unpack } from '../src/gradients.js';

test('every gradient makes a palette you can read', () => {
  assert.equal(gradients.length, 49);
  for (const g of gradients) {
    const p = paletteFrom(g.name, g.stops);
    const hex = p.colors.map((c) => c[0]);
    assert.ok([...hex, p.ground].every((h) => /^#[0-9a-f]{6}$/.test(h)), `${g.name} ${hex}`);
    assert.ok(luminance(p.ground) < 0.02, `${g.name} ground ${p.ground}`);
    assert.ok(contrast(p.ground, p.ink) > 12, `${g.name} ink`);
    assert.ok(contrast(p.ground, hex[4]) >= 4.5, `${g.name} label text ${contrast(p.ground, hex[4])}`);
    assert.ok(contrast(p.ground, hex[6]) >= 4.5, `${g.name} hot ${contrast(p.ground, hex[6])}`);
    assert.ok(contrast(p.ground, hex[1]) >= 3, `${g.name} main ${contrast(p.ground, hex[1])}`);
    assert.equal(new ColorPool(p).stops, g.stops);
  }
});

test('ramps start and end on the outer stops', () => {
  const stops = unpack('ff000000' + '0000ff2s');
  assert.deepEqual([...rampBytes(stops)].slice(0, 4), [255, 0, 0, 255]);
  assert.deepEqual([...rampBytes(stops)].slice(-4), [0, 0, 255, 255]);
  assert.deepEqual(sample(stops, 0.5), [0.5, 0, 0.5]);
  assert.ok(Math.abs(toLch([1, 1, 1]).l - 1) < 0.01);
});

test('reads gradients from a Gradient Lab link, and ignores anything else', () => {
  const link = (data) => `https://plasticmind.com/labs/gradient-lab/#v1-${btoa(JSON.stringify(data)).replace(/=+$/, '').replace(/\+/g, '-a').replace(/\//g, '-b')}`;
  assert.deepEqual(fromLink(link({ s: [], t: [], g: [gradients[3].packed, 'nope', 7], m: '0' })), [gradients[3].packed]);
  for (const bad of ['', 'hello', 'https://example.com/#v1-zzzz', link({ g: 'x' }), link(null)]) assert.deepEqual(fromLink(bad), []);
});

test('a photo becomes a gradient of its main colors, and small vivid areas count', () => {
  const bytes = new Uint8Array(3000);
  for (let i = 0; i < 1000; i++) bytes.set(i < 600 ? [20, 30, 60] : i < 950 ? [210, 200, 190] : [240, 60, 20], i * 3);
  const stops = imageStops(bytes);
  const near = (r, g, b) => stops.some((s) => Math.hypot(s.rgb[0] - r / 255, s.rgb[1] - g / 255, s.rgb[2] - b / 255) < 0.02);
  assert.ok(near(20, 30, 60) && near(210, 200, 190) && near(240, 60, 20));
  assert.equal(pack(unpack(pack(stops))), pack(stops));
  assert.ok(unpack(pack(imageStops(new Uint8Array(300)))), 'one flat color still makes a gradient');
});

test('every theme has three prints that stay apart from each other and the background', () => {
  const lab = (rgb) => { const { l, c, h } = toLch(rgb); return [l, c * Math.cos(h), c * Math.sin(h)]; };
  const gap = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  for (const p of [...palettes, ...gradients.map((g) => paletteFrom(g.name, g.stops))]) {
    const pool = new ColorPool(p), [a, b, c] = printsFrom(pool);
    const least = Math.min(gap(a, b), gap(b, c), gap(a, c), ...[a, b, c].map((x) => gap(x, pool.groundRgb)));
    assert.ok(least > 0.1, `${p.name} ${least.toFixed(3)}`);
  }
});
