import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import listed from '../worker/tracks.js';
import { listTracks } from '../scripts/list-tracks.js';
import { createPlays, playsText } from '../src/ui/plays.js';
import { sortTracks } from '../src/ui/kinds.js';

const HOME = 'https://plasticmind.com';
/** The two statements that the worker uses, over a Map. */
function fakeEnv({ allow = true } = {}) {
  const rows = new Map();
  const DB = {
    prepare: (sql) => (sql.startsWith('SELECT')
      ? { all: async () => ({ results: [...rows].map(([track, count]) => ({ track, count })) }) }
      : { bind: (id) => ({ run: async () => rows.set(id, (rows.get(id) ?? 0) + 1) }) }),
  };
  return { rows, DB, LIMIT: { limit: async () => ({ success: allow }) } };
}
const call = (env, path, { method = 'GET', origin = HOME } = {}) =>
  worker.fetch(new Request(`${HOME}/labs/polymer/api/${path}`, { method, headers: { origin } }), env);

test('the counter adds plays and reports them', async () => {
  const env = fakeEnv();
  assert.equal((await call(env, 'plays/arrivals', { method: 'POST' })).status, 204);
  await call(env, 'plays/arrivals', { method: 'POST' });
  assert.deepEqual(await (await call(env, 'plays')).json(), { plays: { arrivals: 2 } });
});

test('the counter turns away everything else', async () => {
  const env = fakeEnv();
  const status = async (...args) => (await call(...args)).status;
  assert.equal(await status(env, 'plays/not-a-track', { method: 'POST' }), 404);
  assert.equal(await status(env, 'plays/toString', { method: 'POST' }), 404);
  assert.equal(await status(env, 'other'), 404);
  assert.equal(await status(env, 'plays/arrivals'), 405);
  assert.equal(await status(env, 'plays', { method: 'DELETE' }), 405);
  assert.equal(await status(env, 'plays/arrivals', { method: 'POST', origin: 'https://example.com' }), 403);
  assert.equal(await status(fakeEnv({ allow: false }), 'plays/arrivals', { method: 'POST' }), 429);
  assert.equal(env.rows.size, 0);
});

test('the counter knows exactly the tracks in this folder', () => assert.deepEqual(listed, listTracks()));

const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });
function lab(reply = { plays: { a: 4 } }) {
  const sent = [];
  const request = async (url, { method } = {}) => {
    if (method === 'POST') sent.push(url);
    return reply ? { ok: true, json: async () => reply } : { ok: false };
  };
  return { sent, plays: createPlays({ url: 'api/plays', ids: ['a', 'b'], request, wait: 20 }) };
}

test('a track counts once, after it plays long enough', async () => {
  const { sent, plays } = lab();
  await plays.load();
  plays.playing('a'); plays.playing('b'); // b replaces a too soon
  await pause(40);
  plays.playing(null); plays.playing('b');
  await pause(40);
  plays.playing('my-own-song');
  await pause(40);
  assert.deepEqual(sent, ['api/plays/b']);
  assert.deepEqual(plays.counts, { a: 4, b: 1 });
});

test('without a counter, nothing is sent', async () => {
  const { sent, plays } = lab(null);
  await plays.load();
  plays.playing('a');
  await pause(40);
  assert.deepEqual([sent, plays.counts, plays.any], [[], null, false]);
});

test('most played comes first, and the rest are in order', () => {
  const items = [['Cedar', 0], ['Birch', 3], ['Aspen', 9], ['Alder', 0]].map(([name, plays]) => ({ name, plays, style: 'techno', bpm: 120 }));
  const groups = sortTracks(items, 'Most played').map((g) => [g.title, g.items.map((t) => t.name)]);
  assert.deepEqual(groups.slice(-2), [['Most played', ['Aspen', 'Birch']], ['Not played yet', ['Alder', 'Cedar']]]);
  assert.deepEqual([playsText(1), playsText(1200)], ['1 play', '1,200 plays']);
});
