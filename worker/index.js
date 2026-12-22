// Counts how often each track plays. Everything else on this route is a static file, which Cloudflare serves without this script.
//   GET  /labs/polymer/api/plays          { "plays": { "arrivals": 12 } }
//   POST /labs/polymer/api/plays/arrivals  one more play
// The database holds a track name and a number, and nothing about who listened.
import tracks from './tracks.js';

const PATH = '/labs/polymer/api/plays';
const known = new Set(tracks);
const answer = (status, headers) => new Response(null, { status, headers: { 'cache-control': 'no-store', ...headers } });

export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url);
    if (pathname === PATH) {
      if (request.method !== 'GET') return answer(405, { allow: 'GET' });
      const { results } = await env.DB.prepare('SELECT track, count FROM plays').all();
      return Response.json({ plays: Object.fromEntries(results.map((r) => [r.track, r.count])) }, { headers: { 'cache-control': 'public, max-age=60' } });
    }
    const id = pathname.startsWith(`${PATH}/`) ? pathname.slice(PATH.length + 1) : '';
    if (!known.has(id)) return answer(404);
    if (request.method !== 'POST') return answer(405, { allow: 'POST' });
    if (request.headers.get('origin') !== origin) return answer(403); // only the lab itself counts plays
    // A play takes 30 seconds, so nobody needs many a minute. The address is only a key for this limit, and nothing keeps it.
    const { success } = await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
    if (!success) return answer(429, { 'retry-after': '60' });
    await env.DB.prepare('INSERT INTO plays (track, count) VALUES (?, 1) ON CONFLICT (track) DO UPDATE SET count = count + 1').bind(id).run();
    return answer(204);
  },
};
