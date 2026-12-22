/**
 * How often people play each track, from the small counter in worker/index.js.
 * The lab works without it: when load() finds no counter, `counts` stays null, and nothing is ever sent.
 *
 * A play is 30 seconds of one track. A track counts once in a visit, however long or often it plays.
 */
export function createPlays({ url, ids, request = (...args) => fetch(...args), wait = 30_000 }) {
  const mine = new Set(ids); // only the built-in tracks, so nobody's own track names leave the browser
  const counted = new Set();
  let counts = null;
  let on = null;
  let timer;

  async function count(id) {
    if (!counts || counted.has(id)) return;
    counted.add(id);
    try {
      const { ok } = await request(`${url}/${id}`, { method: 'POST', priority: 'low', keepalive: true });
      if (ok) counts[id] = (counts[id] ?? 0) + 1;
    } catch { /* offline: a missed play is no loss */ }
  }

  return {
    get counts() { return counts; },
    /** True after somebody has played something. */
    get any() { return Boolean(counts) && Object.values(counts).some(Boolean); },
    async load() {
      try {
        const reply = await request(url, { priority: 'low' });
        const { plays } = reply.ok ? await reply.json() : {};
        if (plays && typeof plays === 'object') counts = { ...plays };
      } catch { /* no counter here */ }
    },
    /** Say which track plays now, or null when the music stops. */
    playing(id) {
      if (id === on) return;
      on = id;
      clearTimeout(timer);
      if (mine.has(id)) timer = setTimeout(count, wait, id);
    },
  };
}

export const playsText = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'play' : 'plays'}`;
