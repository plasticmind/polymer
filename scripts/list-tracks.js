// Writes worker/tracks.js, the list of tracks whose plays count. scripts/deploy-lab.sh runs it before each deploy.
import { readdirSync, writeFileSync } from 'node:fs';

export const listTracks = () => readdirSync(new URL('../src/tracks', import.meta.url))
  .map((file) => file.match(/^\d+-(.+)\.js$/)?.[1]).filter(Boolean).sort();

export const source = (ids) => `// Written by scripts/list-tracks.js from the files in src/tracks.\nexport default [\n${ids.map((id) => `  '${id}',\n`).join('')}];\n`;

if (process.argv[1] === new URL(import.meta.url).pathname) writeFileSync(new URL('../worker/tracks.js', import.meta.url), source(listTracks()));
