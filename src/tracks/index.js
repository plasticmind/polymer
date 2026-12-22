const files = import.meta.glob('./[0-9]*.js', { query: '?raw', import: 'default', eager: true });

// The first comment line of each file is "// Name / style / tempo".
export const tracks = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, code]) => {
    const [name, style] = code.split('\n')[0].replace(/^\/\/\s*/, '').split(' / ');
    return { id: path.replace(/^\.\/\d+-|\.js$/g, ''), name, style, code };
  });
