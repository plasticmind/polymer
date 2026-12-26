// Everything the gradient code hands to the renderer, as JSON, so two versions can be compared.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [repo, out] = process.argv.slice(2);
const G = await import(`${repo}/src/gradients.js`);
const { ColorPool, palettes } = await import(`${repo}/src/color.js`);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const links = JSON.parse(readFileSync(new URL('./links.json', import.meta.url)));
const page = (h) => `https://plasticmind.com/labs/gradient-lab/#${h}`;
const bytes = new Uint8Array(3000);
for (let i = 0; i < 1000; i++) bytes.set(i < 600 ? [20, 30, 60] : i < 950 ? [210, 200, 190] : [240, 60, 20], i * 3);
const ramps = [];
const shelf = G.createShelf({ renderer: { uploadRamp: (i, b) => ramps.push([i, sha(b)]) }, pool: new ColorPool(palettes[0]), saved: [] });
const snap = {
  gradients: G.gradients.map((g) => ({ name: g.name, packed: g.packed, stops: g.stops, ramp: sha(G.rampBytes(g.stops)),
    palette: G.paletteFrom(g.name, g.stops), prints: G.printsFrom(new ColorPool(G.paletteFrom(g.name, g.stops))) })),
  links: links.map((l) => ({ name: l.name, found: G.fromLink(page(l.hash)), added: shelf.add(G.fromLink(page(l.hash))) })),
  photo: G.pack(G.imageStops(bytes)),
  ramps,
};
writeFileSync(out, JSON.stringify(snap, null, 1));
console.log('gradients', snap.gradients.length, 'links with gradients', snap.links.filter((l) => l.found.length).length, '/', links.length);
