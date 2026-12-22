// Artwork for sketches: SVG drawings split into parts that the color pool can
// paint, and one photo that lends its colors. Everything stays in this browser.
import { packShapes } from './visual/shapes.js';
import { ART_SIZE } from './visual/renderer.js';

const PARTS = 10; // most parts per drawing. A busier drawing is grouped, bottom layer first.
const OWN = 8; // most drawings of your own
const MASK = 144; // the long side of the outline that shapes pack into
export const PHOTO = 96;
const DRAWN = 'path,rect,circle,ellipse,polygon,polyline,line,text,use';
const NEVER = 'script,foreignObject,image,animate,animateMotion,animateTransform,set,iframe,audio,video';

/** Parse an SVG file. The result is only ever drawn as a picture, and never joins the page. */
export function readSvg(text) {
  if (text.length > 2e6) throw new Error('That SVG is too large. The limit is 2 MB.');
  const parse = (s) => new DOMParser().parseFromString(s, 'image/svg+xml');
  let doc = parse(text);
  if (doc.documentElement.localName === 'svg' && !doc.documentElement.namespaceURI) doc = parse(text.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"'));
  const svg = doc.documentElement;
  if (svg.localName !== 'svg' || doc.querySelector('parsererror')) throw new Error('That file is not an SVG that the lab can read.');
  svg.querySelectorAll(NEVER).forEach((el) => el.remove());
  for (const el of [svg, ...svg.querySelectorAll('*')]) for (const { name } of [...el.attributes]) if (/^on/i.test(name)) el.removeAttribute(name);
  const unit = { pt: 4 / 3, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 };
  const size = (k) => { const v = svg.getAttribute(k) ?? ''; return parseFloat(v) * (unit[v.trim().slice(-2)] ?? 1) || 100; };
  if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${size('width')} ${size('height')}`);
  svg.removeAttribute('preserveAspectRatio');
  const shapes = [...svg.querySelectorAll(DRAWN)].filter((el) => !el.closest('defs,clipPath,mask,symbol,pattern,marker'));
  if (!shapes.length) throw new Error('That SVG has no shapes to color. Convert pictures inside it to paths first.');
  return { svg, shapes };
}

/** The alpha of a drawing with only some of its shapes showing. */
async function render({ svg, shapes }, show, size) {
  const was = shapes.map((el) => el.getAttribute('style'));
  shapes.forEach((el, i) => { if (!show.includes(i)) el.setAttribute('style', `${was[i] ?? ''};visibility:hidden!important`); });
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  shapes.forEach((el, i) => (was[i] === null ? el.removeAttribute('style') : el.setAttribute('style', was[i])));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const pen = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true });
    pen.drawImage(img, 0, 0, size, size);
    const px = pen.getImageData(0, 0, size, size).data;
    return Uint8Array.from({ length: size * size }, (_, i) => px[i * 4 + 3]);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function boundsOf(alpha, size) {
  let [x0, y0, x1, y1, sum, top] = [size, size, -1, -1, 0, 0];
  alpha.forEach((v, i) => {
    if (v < 16) return;
    const [x, y] = [i % size, Math.floor(i / size)];
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    sum++; top = Math.max(top, v);
  });
  return { x0, y0, x1: x1 + 1, y1: y1 + 1, cover: sum / alpha.length, top };
}

/**
 * Choose the parts. When the drawing has a few layers of its own, those are the parts.
 * Otherwise its shapes are shared out in the order they were drawn.
 */
function partsOf({ svg, shapes }) {
  const drawn = (el) => shapes.some((s) => el.contains(s));
  let top = svg;
  let layers = [...top.children].filter(drawn);
  while (layers.length === 1 && layers[0].children.length) { [top] = layers; layers = [...top.children].filter(drawn); }
  if (layers.length > 1 && layers.length <= PARTS) {
    // data-ink marks a part that stays dark, such as an outline.
    return layers.map((el) => Object.assign(shapes.flatMap((s, i) => (el.contains(s) ? [i] : [])), { ink: el.hasAttribute('data-ink') }));
  }
  const share = Math.max(1, shapes.length / PARTS);
  return Array.from({ length: Math.min(PARTS, shapes.length) }, (_, g) => shapes.flatMap((_, i) => (Math.floor(i / share) === g ? [i] : [])));
}

/** Split an SVG into square masks, one for each part, and crop them to what is drawn. */
async function cut(text) {
  const art = readSvg(text);
  let groups = partsOf(art);
  const [x, y, w, h] = art.svg.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
  if (!(w > 0 && h > 0)) throw new Error('That SVG has no size. Give it a viewBox.');
  const small = 128;
  const side = Math.max(w, h);
  const [left, up] = [x - (side - w) / 2, y - (side - h) / 2];
  const rough = [];
  for (const g of groups) rough.push(boundsOf(await render(art, g, small), small));
  // Leave out empty parts, and a backdrop that covers the whole drawing.
  const frame = (w * h) / side ** 2;
  let keep = groups.map((_, i) => i).filter((i) => rough[i].top > 0);
  const front = keep.filter((i) => rough[i].cover < frame * 0.96);
  if (front.length) keep = front;
  if (!keep.length) throw new Error('That SVG looks empty.');
  groups = keep.map((i) => groups[i]);
  const b = keep.map((i) => rough[i]).reduce((p, q) => ({ x0: Math.min(p.x0, q.x0), y0: Math.min(p.y0, q.y0), x1: Math.max(p.x1, q.x1), y1: Math.max(p.y1, q.y1) }));
  const span = Math.max(b.x1 - b.x0, b.y1 - b.y0) * 1.06;
  const unit = side / small;
  art.svg.setAttribute('viewBox', [left + ((b.x0 + b.x1 - span) / 2) * unit, up + ((b.y0 + b.y1 - span) / 2) * unit, span * unit, span * unit].join(' '));
  const masks = [];
  for (const g of groups) {
    const alpha = await render(art, g, ART_SIZE);
    const top = alpha.reduce((p, q) => Math.max(p, q), 1);
    masks.push(alpha.map((v) => (v * 255) / top)); // a faint part keeps a full mask, so its edge stays sharp
  }
  const step = ART_SIZE / MASK;
  const inside = new Uint8Array(MASK * MASK);
  for (let i = 0; i < inside.length; i++) {
    const at = Math.floor((Math.floor(i / MASK) + 0.5) * step) * ART_SIZE + Math.floor(((i % MASK) + 0.5) * step);
    inside[i] = masks.some((m) => m[at] > 100) ? 1 : 0;
  }
  return { masks, inks: groups.map((g) => Boolean(g.ink)), outline: { inside, w: MASK, h: MASK } };
}

/** A small picture for menus, with a different gray for each part so that they stay apart. */
function thumbnail(masks, inks) {
  const size = 128;
  const pen = Object.assign(document.createElement('canvas'), { width: size, height: size }).getContext('2d');
  const picture = pen.createImageData(size, size);
  const step = ART_SIZE / size;
  masks.forEach((mask, k) => {
    const gray = inks[k] ? 16 : [40, 120, 176, 88, 150][k % 5];
    for (let i = 0; i < size * size; i++) {
      const cover = mask[Math.floor(Math.floor(i / size) * step) * ART_SIZE + Math.floor((i % size) * step)] / 255;
      const at = i * 4;
      for (let c = 0; c < 3; c++) picture.data[at + c] += (gray - picture.data[at + c]) * cover;
      picture.data[at + 3] = Math.max(picture.data[at + 3], cover * 255);
    }
  });
  pen.putImageData(picture, 0, 0);
  return pen.canvas.toDataURL();
}

/** The outline of a word or a letter, thickened so that shapes fit inside the strokes. */
function outlineOf(word) {
  const size = 200;
  const pen = new OffscreenCanvas(size * (word.length + 1), size * 1.5).getContext('2d', { willReadFrequently: true });
  pen.font = `500 ${size}px Rajdhani, sans-serif`;
  pen.textBaseline = 'alphabetic';
  pen.lineWidth = size * 0.13;
  pen.letterSpacing = `${size * 0.1}px`;
  pen.fillText(word, size * 0.2, size);
  pen.strokeText(word, size * 0.2, size);
  const { width, height } = pen.canvas;
  const px = pen.getImageData(0, 0, width, height).data;
  let [x0, y0, x1, y1] = [width, height, 0, 0];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (px[(y * width + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0) return { inside: new Uint8Array(1), w: 1, h: 1 };
  const step = Math.max(x1 - x0, y1 - y0) / (word.length > 2 ? MASK * 1.6 : MASK);
  const [w, h] = [Math.max(1, Math.floor((x1 - x0) / step)), Math.max(1, Math.floor((y1 - y0) / step))];
  const inside = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) inside[j * w + i] = px[(Math.floor(y0 + j * step) * width + Math.floor(x0 + i * step)) * 4 + 3] > 100 ? 1 : 0;
  return { inside, w, h };
}

/** `builtin` drawings take turns on the Artwork panel. `shapes` are small stamps that sketches use by name. */
export function createArt({ renderer, store, builtin, shapes, onError = () => {} }) {
  const list = []; // { name, layers, inks, outline, own, shape, thumb }
  const packs = new Map();
  let active = store.get('drawing');
  const own = (store.get('drawings') ?? []).slice(-OWN); // [name, svg]

  async function load(name, svg, { mine = false, shape = false } = {}) {
    const { masks, inks, outline } = await cut(svg);
    const layers = renderer.addArt(masks);
    list.push({ name, layers, inks, outline, own: mine, shape, thumb: shape ? null : thumbnail(masks, inks) });
  }
  function drop(name) {
    const i = list.findIndex((d) => d.name === name);
    if (i < 0) return;
    renderer.freeArt(list[i].layers);
    list.splice(i, 1);
    for (const k of packs.keys()) if (k.startsWith(`${name}|`)) packs.delete(k);
  }

  const art = {
    list,
    /** The drawing in use. Yours if you added one, and otherwise one of the lab's. */
    get active() { return list.find((d) => d.name === active) ?? list.find((d) => !d.shape); },
    find: (name) => list.find((d) => d.name === name),
    use(name) { active = name; store.set('drawing', name); art.onChange(); },
    onChange() {}, // the page replaces this to keep its menu current
    next() {
      const all = list.filter((d) => !d.shape);
      if (all.length) art.use(all[(all.indexOf(art.active) + 1) % all.length].name);
    },
    async add(svg, title) {
      let name = title;
      for (let n = 2; art.find(name) && !art.find(name).own; n++) name = `${title} ${n}`;
      const known = own.findIndex(([n]) => n === name);
      if (known >= 0) { own.splice(known, 1); drop(name); }
      while (own.length >= OWN) drop(own.shift()[0]);
      await load(name, svg, { mine: true });
      own.push([name, svg]);
      art.use(name);
      return { name, kept: store.set('drawings', own) !== false };
    },
    /** Forget a drawing that you added. */
    remove(name) {
      const i = own.findIndex(([n]) => n === name);
      if (i < 0) return;
      own.splice(i, 1);
      store.set('drawings', own);
      drop(name);
    },
    /** Circles that fill a drawing, or any letters. Positions run from -0.5 to 0.5 along the longer side. */
    pack(source, opts = {}) {
      const drawing = art.find(source);
      const key = `${source}|${JSON.stringify(opts)}`;
      if (!packs.has(key)) {
        if (packs.size > 60) packs.delete(packs.keys().next().value);
        const outline = drawing?.outline ?? outlineOf(String(source).slice(0, 12));
        const long = Math.max(outline.w, outline.h);
        packs.set(key, { wide: outline.w / long, tall: outline.h / long, spots: packShapes(outline, opts)
          .map(({ x, y, r }) => ({ x: (x - outline.w / 2) / long, y: (y - outline.h / 2) / long, r: r / long })) });
      }
      return packs.get(key);
    },
    photo: null,
    /** Keep a small copy of a photo: 96 by 96 pixels of color. */
    setPhoto(name, rgb, save = true) {
      art.photo = { name, rgb };
      if (save) store.set('photo', [name, btoa(String.fromCharCode(...rgb))]);
    },
    /** The photo's color at x and y, from 0 to 1. */
    colorAt(x, y) {
      const { rgb } = art.photo;
      const at = (v) => Math.min(PHOTO - 1, Math.max(0, Math.floor(v * PHOTO)));
      const i = (at(y) * PHOTO + at(x)) * 3;
      return [rgb[i] / 255, rgb[i + 1] / 255, rgb[i + 2] / 255];
    },
  };

  const saved = store.get('photo');
  if (saved) try { art.setPhoto(saved[0], Uint8Array.from(atob(saved[1]), (ch) => ch.charCodeAt(0)), false); } catch { /* not a photo */ }
  art.ready = (async () => {
    for (const [name, svg] of Object.entries(shapes)) await load(name, svg, { shape: true }).catch(onError);
    for (const [name, svg] of [...own]) await load(name, svg, { mine: true }).catch(onError);
    for (const [name, svg] of Object.entries(builtin)) await load(name, svg).catch(onError);
  })();
  return art;
}

/** Shrink a photo to its colors. */
export async function readPhoto(file) {
  const picture = await createImageBitmap(file).catch(() => { throw new Error('The lab cannot read that picture. Try a PNG or a JPEG.'); });
  const pen = new OffscreenCanvas(PHOTO, PHOTO).getContext('2d', { willReadFrequently: true });
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, 0, 0, PHOTO, PHOTO);
  picture.close();
  const px = pen.getImageData(0, 0, PHOTO, PHOTO).data;
  return Uint8Array.from({ length: PHOTO * PHOTO * 3 }, (_, i) => px[Math.floor(i / 3) * 4 + (i % 3)]);
}
