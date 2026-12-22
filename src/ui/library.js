/**
 * Tracks and panels share this: built-in items you can edit and reset, plus your
 * own items you can create, duplicate, and delete. Everything lives in `store`.
 * A draft is code that has not run yet, so nothing runs it on your behalf.
 */
export function createLibrary({ store, key, builtin, nameOf, rename }) {
  let own = store.get(`${key}:own`) ?? [];
  const edits = store.get(`${key}:edits`) ?? {};
  const drafts = store.get(`${key}:drafts`) ?? {};
  const write = () => { store.set(`${key}:own`, own); store.set(`${key}:edits`, edits); store.set(`${key}:drafts`, drafts); };
  const original = (id) => builtin.find((b) => b.id === id)?.code;
  const get = (id) => {
    const mine = own.find((o) => o.id === id);
    const code = mine?.code ?? edits[id] ?? original(id);
    if (code === undefined) return null;
    return { id, code, own: Boolean(mine), edited: !mine && id in edits, name: nameOf(code) || id, draft: drafts[id] };
  };
  const items = () => [...builtin, ...own].map((x) => get(x.id));

  const uniqueName = (wanted) => {
    const taken = new Set(items().map((x) => x.name));
    let name = wanted;
    for (let n = 2; taken.has(name); n++) name = `${wanted} ${n}`;
    return name;
  };
  const add = (code, wanted) => {
    const name = uniqueName(wanted);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';
    let id = `my-${slug}`;
    for (let n = 2; get(id); n++) id = `my-${slug}-${n}`;
    own.push({ id, code: rename(code, name) });
    write();
    return id;
  };

  return {
    items, get,
    save(id, code) {
      const mine = own.find((o) => o.id === id);
      delete drafts[id];
      if (mine) mine.code = code;
      else if (code === original(id)) delete edits[id];
      else edits[id] = code;
      write();
    },
    draft(id, code) {
      if (code === get(id)?.code) delete drafts[id];
      else drafts[id] = code;
      write();
    },
    create: (template) => add(template, nameOf(template)),
    duplicate: (id, code = get(id).code) => add(code, `${nameOf(code) || get(id).name} copy`),
    /** Delete your own item, or put a built-in one back. Returns a function that undoes it. */
    discard(id) {
      const [i, before] = [own.findIndex((o) => o.id === id), { edit: edits[id], draft: drafts[id] }];
      const mine = own[i];
      if (mine) own = own.filter((o) => o.id !== id);
      delete edits[id];
      delete drafts[id];
      write();
      return () => {
        if (mine) own.splice(i, 0, mine);
        if (before.edit !== undefined) edits[id] = before.edit;
        if (before.draft !== undefined) drafts[id] = before.draft;
        write();
      };
    },
  };
}

// A track's name is the first part of its first comment: "// Name / style / tempo".
export const trackName = (code) => code.match(/^\/\/\s*(.*?)\s*(?:\/|\n|$)/)?.[1] ?? '';
export const trackStyle = (code) => code.match(/^\/\/[^/\n]*\/\s*(.*?)\s*(?:\/|\n|$)/)?.[1] ?? '';
/** The tempo in the first comment, such as "140 bpm". */
export const trackTempo = (code) => code.split('\n')[0].match(/\/\s*([\d.]+ bpm)\s*$/)?.[1] ?? '';
export const renameTrack = (code, name) =>
  (/^\/\//.test(code) ? code.replace(/^\/\/[^/\n]*/, () => `// ${name} `).replace(/^(.*?)[ \t]+(?=\n|$)/, '$1') : `// ${name}\n${code}`);

// A panel's name is the first argument of panel().
const TITLE = /\bpanel\(\s*(['"`])((?:\\.|(?!\1).)*)\1/;
export const panelName = (code) => code.match(TITLE)?.[2].replace(/\\(.)/g, '$1') ?? '';
export const renamePanel = (code, name) => {
  const quoted = `panel('${name.replace(/[\\']/g, '\\$&')}'`;
  return TITLE.test(code) ? code.replace(TITLE, () => quoted) : `${quoted});\n${code}`;
};

const TEMPO = /^([^/\n]*?)\bsetcp(m|s)\(\s*([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)/im;
/** Tempo written in a track, in beats per minute with four beats to a cycle. Null when there is none. */
export function readBpm(code) {
  const m = code.match(TEMPO);
  if (!m) return null;
  const value = Number(m[3]) / Number(m[4] ?? 1);
  return Math.round((m[2].toLowerCase() === 'm' ? value * 4 : value * 240) * 100) / 100;
}
/** The edit that sets the tempo: { from, to, insert }. */
export function bpmEdit(code, bpm) {
  const m = code.match(TEMPO);
  const insert = `setcpm(${bpm}/4)`;
  if (m) return { from: m.index + m[1].length, to: m.index + m[0].length, insert };
  const head = code.match(/^(?:\/\/.*\n)*/)[0].length;
  return { from: head, to: head, insert: `${insert}\n` };
}

/** The edit that sets one stem in the track's faders() line, or null when that level is not a plain number. */
export function faderEdit(code, name, gain) {
  const value = String(+gain.toFixed(2));
  const call = /^[ \t]*faders\(\s*\{([^}]*)\}/m.exec(code);
  if (!call) {
    if (/^[ \t]*faders\(/m.test(code)) return null;
    const tempo = /^[ \t]*setcp[ms]\(.*\n?/m.exec(code);
    const at = tempo ? tempo.index + tempo[0].length : 0;
    return { from: at, to: at, insert: `${tempo && !tempo[0].endsWith('\n') ? '\n' : ''}faders({ ${name}: ${value} })\n` };
  }
  const start = call.index + call[0].length - 1 - call[1].length;
  const entry = new RegExp(`(\\b${name}\\s*:\\s*)([^,]*?)(\\s*)(?=,|$)`).exec(call[1]);
  if (!entry) {
    const body = call[1].trimEnd().replace(/,$/, '');
    return { from: start, to: start + call[1].length, insert: `${body}${body.trim() ? ',' : ''} ${name}: ${value} ` };
  }
  if (!/^[\d.]+$/.test(entry[2])) return null;
  const from = start + entry.index + entry[1].length;
  return { from, to: from + entry[2].length, insert: value };
}
