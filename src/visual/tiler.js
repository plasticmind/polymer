// Packs panels onto a grid. Pure functions of (grid, catalog, rng), so the wall
// can re-tile parts of itself while everything else keeps running.

import { weighted } from '../rng.js';

export const parseSize = (s) => s.split('x').map(Number);

const cells = function* (t) {
  for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) yield [x, y];
};

export function occupancy(cols, rows, tiles) {
  const grid = Array.from({ length: rows }, () => new Array(cols).fill(false));
  for (const t of tiles) for (const [x, y] of cells(t)) if (grid[y]?.[x] !== undefined) grid[y][x] = true;
  return grid;
}

const fits = (grid, x, y, w, h) => {
  if (y + h > grid.length || x + w > grid[0].length) return false;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (grid[j][i]) return false;
  return true;
};

const mark = (grid, t) => {
  for (const [x, y] of cells(t)) grid[y][x] = true;
};

/**
 * Fill every empty cell. `catalog` is [{ id, sizes: ['3x2', ...] }]. Panels are
 * used once each before any repeats, and a few large ones go down first so the
 * wall has a clear hierarchy.
 */
export function fill({ cols, rows, fixed = [], catalog, rng, heroes = 2 }) {
  const grid = occupancy(cols, rows, fixed);
  const used = new Map(catalog.map((d) => [d.id, 0]));
  for (const t of fixed) if (used.has(t.id)) used.set(t.id, used.get(t.id) + 1);
  const placed = [];
  const options = catalog.flatMap((d) => d.sizes.map((s) => ({ id: d.id, w: parseSize(s)[0], h: parseSize(s)[1] })));

  const place = (o, x, y) => {
    const t = { id: o.id, x, y, w: o.w, h: o.h };
    mark(grid, t);
    used.set(o.id, used.get(o.id) + 1);
    placed.push(t);
  };

  for (let n = 0; n < heroes; n++) {
    const spots = [];
    for (const o of options) {
      if (o.w * o.h < 9 || used.get(o.id)) continue;
      for (let y = 0; y + o.h <= rows; y++) for (let x = 0; x + o.w <= cols; x++) if (fits(grid, x, y, o.w, o.h)) spots.push([o, x, y]);
    }
    if (!spots.length) break;
    place(...spots[Math.floor(rng() * spots.length)]);
  }

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid[y][x]) continue;
      const open = options.filter((o) => fits(grid, x, y, o.w, o.h));
      if (!open.length) continue;
      const least = Math.min(...open.map((o) => used.get(o.id)));
      const fresh = open.filter((o) => used.get(o.id) === least);
      const weights = fresh.map((o) => (o.w * o.h) ** 0.8);
      place(fresh[weighted(weights, rng())], x, y);
    }
  }
  return placed;
}

/** Largest of `sizes` that fits without touching `blocked`, at a random open spot. Null when none fits. */
export function findSpot({ cols, rows, blocked, sizes, rng }) {
  const grid = occupancy(cols, rows, blocked);
  for (const [w, h] of sizes.map(parseSize).sort((a, b) => b[0] * b[1] - a[0] * a[1])) {
    const spots = [];
    for (let y = 0; y + h <= rows; y++) for (let x = 0; x + w <= cols; x++) if (fits(grid, x, y, w, h)) spots.push({ x, y, w, h });
    if (spots.length) return spots[Math.floor(rng() * spots.length)];
  }
  return null;
}

/** Largest rectangle of `t` that is left after `hole` is cut out of it. Null when nothing is left. */
export function trim(t, hole) {
  const [tx, ty, hx, hy] = [t.x + t.w, t.y + t.h, hole.x + hole.w, hole.y + hole.h];
  if (hole.x >= tx || hx <= t.x || hole.y >= ty || hy <= t.y) return { x: t.x, y: t.y, w: t.w, h: t.h };
  return [
    { x: t.x, y: t.y, w: hole.x - t.x, h: t.h }, { x: hx, y: t.y, w: tx - hx, h: t.h },
    { x: t.x, y: t.y, w: t.w, h: hole.y - t.y }, { x: t.x, y: hy, w: t.w, h: ty - hy },
  ].filter((r) => r.w > 0 && r.h > 0).sort((a, b) => b.w * b.h - a.w * a.h)[0] ?? null;
}
