import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const folder = new URL('../src/panels/', import.meta.url);

// now() * speed() jumps when the gene drifts, and the jump grows with the clock. Add dt * speed() to a total instead.
test('no panel multiplies the clock by a gene', () => {
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(new URL(file, folder), 'utf8');
    const genes = [...code.matchAll(/(?:const|let) (\w+) = gene\(/g)].map((m) => m[1]);
    const clock = String.raw`(?:now\(\)|music\.(?:cycle|beat|bar))`;
    for (const g of genes) {
      assert.doesNotMatch(code, new RegExp(String.raw`${clock}\s*\*\s*${g}\(\)|\b${g}\(\)\s*\*\s*${clock}`), `${file}: ${g}`);
    }
    assert.doesNotMatch(code, /\b(?:time|cycle|beat) \* gene_|gene_\w+ \* (?:time|cycle|beat)\b/, file);
  }
});
