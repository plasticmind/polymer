const files = {
  ...import.meta.glob('./[0-9]*.js', { query: '?raw', import: 'default', eager: true }),
  // Work in progress. It plays from the dev server, and a build never includes it.
  ...(import.meta.env.DEV ? import.meta.glob('../../backlog/remakes/[0-9]*.js', { query: '?raw', import: 'default', eager: true }) : {}),
};

// The first comment line of each file is "// Name / style / tempo".
export const tracks = Object.entries(files)
  .sort(([a], [b]) => a.split('/').pop().localeCompare(b.split('/').pop()))
  .map(([path, code]) => {
    const [name, style] = code.split('\n')[0].replace(/^\/\/\s*/, '').split(' / ');
    return { id: path.replace(/^.*\/\d+-|\.js$/g, ''), name, style, code, draft: path.includes('/backlog/') };
  });
