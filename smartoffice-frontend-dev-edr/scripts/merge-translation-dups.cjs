/**
 * Merge duplicate top-level keys in a translation JSON file.
 * - Reads the file preserving duplicate keys at the top level.
 * - Deep-merges each duplicate group (later occurrence wins on inner conflicts,
 *   matching JSON.parse behavior so keys already in use are unaffected).
 * - Writes a clean JSON file with one entry per key.
 *
 * Usage: node scripts/merge-translation-dups.cjs <path-to-json>
 */
const fs = require('fs');

function parseTopLevelEntries(text) {
  let i = text.indexOf('{');
  if (i < 0) throw new Error('No opening brace');
  i++;
  const entries = [];
  while (i < text.length) {
    while (i < text.length && /[\s,]/.test(text[i])) i++;
    if (text[i] === '}') return { entries, tailIndex: i + 1 };
    if (text[i] !== '"') throw new Error(`Expected '"' at ${i}, got '${text[i]}'`);
    const keyStart = i;
    i = skipString(text, i);
    const key = JSON.parse(text.slice(keyStart, i));
    while (i < text.length && /\s/.test(text[i])) i++;
    if (text[i] !== ':') throw new Error(`Expected ':' at ${i}`);
    i++;
    while (i < text.length && /\s/.test(text[i])) i++;
    const valueStart = i;
    i = skipValue(text, i);
    const valueText = text.slice(valueStart, i);
    const value = JSON.parse(valueText);
    entries.push([key, value]);
  }
  throw new Error('Unexpected end of input');
}

function skipString(text, i) {
  if (text[i] !== '"') throw new Error(`Expected " at ${i}`);
  i++;
  while (i < text.length) {
    if (text[i] === '\\') { i += 2; continue; }
    if (text[i] === '"') return i + 1;
    i++;
  }
  throw new Error('Unterminated string');
}

function skipValue(text, i) {
  const c = text[i];
  if (c === '"') return skipString(text, i);
  if (c === '{' || c === '[') {
    const open = c;
    const close = open === '{' ? '}' : ']';
    let depth = 1;
    i++;
    while (i < text.length && depth > 0) {
      const ch = text[i];
      if (ch === '"') { i = skipString(text, i); continue; }
      if (ch === open) depth++;
      else if (ch === close) depth--;
      i++;
    }
    return i;
  }
  while (i < text.length && !/[\s,}\]]/.test(text[i])) i++;
  return i;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(a, b) {
  if (!isPlainObject(a) || !isPlainObject(b)) return b;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = k in out ? deepMerge(out[k], v) : v;
  }
  return out;
}

function main() {
  const path = process.argv[2];
  if (!path) { console.error('usage: node merge-translation-dups.cjs <file>'); process.exit(1); }
  const text = fs.readFileSync(path, 'utf8');
  const { entries } = parseTopLevelEntries(text);

  const seen = new Map();
  const order = [];
  const dupCounts = new Map();
  for (const [key, value] of entries) {
    if (seen.has(key)) {
      seen.set(key, deepMerge(seen.get(key), value));
      dupCounts.set(key, (dupCounts.get(key) || 1) + 1);
    } else {
      seen.set(key, value);
      order.push(key);
    }
  }

  const merged = {};
  for (const k of order) merged[k] = seen.get(k);

  const output = JSON.stringify(merged, null, 2) + '\n';
  fs.writeFileSync(path, output);

  console.log(`[${path}] merged ${entries.length - order.length} duplicate occurrence(s) across ${dupCounts.size} key(s):`);
  for (const [k, n] of dupCounts) console.log(`  - "${k}" had ${n} copies`);
  console.log(`  unique top-level keys: ${order.length}`);
}

main();
