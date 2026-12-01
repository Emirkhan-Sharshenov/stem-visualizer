// Takes a Kyrgyz review sheet back into the site: every row with something in "Исправление (заполнить)" becomes a
// hand-made line in src/i18n/ky.ts (hand lines win over the machine ones).
//   node scripts/apply-ky-review.mjs docs/kyrgyz-review/robotics-electronics.csv
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/apply-ky-review.mjs <sheet.csv>');
  process.exit(1);
}

/** a CSV parser for quoted fields with "" escapes, commas or semicolons (Excel may save either) */
function parse(text) {
  text = text.replace(/^\uFEFF/, '');
  const sep = text.split('\n')[0].includes(';') && !text.split('\n')[0].includes(',') ? ';' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) row.push(cell), (cell = '');
    else if (c === '\n') row.push(cell.replace(/\r$/, '')), rows.push(row), (row = []), (cell = '');
    else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows;
}

const rows = parse(fs.readFileSync(path.resolve(file), 'utf8'));
const head = rows.shift();
const ru = head.findIndex((h) => h.startsWith('Русский'));
const fix = head.findIndex((h) => h.startsWith('Исправление'));
const fixes = rows.filter((r) => r[fix] && r[fix].trim()).map((r) => [r[ru].trim(), r[fix].trim()]);
if (!fixes.length) {
  console.log('No corrections in the sheet.');
  process.exit(0);
}
const kyPath = path.join(ROOT, 'src/i18n/ky.ts');
let ky = fs.readFileSync(kyPath, 'utf8');
let added = 0;
let changed = 0;
for (const [r, k] of fixes) {
  const key = JSON.stringify(r);
  const line = `  ${key}: ${JSON.stringify(k)},`;
  // replace an existing hand line (either quote style), else add before the closing brace
  const re = new RegExp(`^  (?:${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|'${r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "\\\\'")}'): .*,$`, 'm');
  if (re.test(ky)) {
    ky = ky.replace(re, line);
    changed++;
  } else {
    ky = ky.replace(/\n};\s*$/, `\n${line}\n};\n`);
    added++;
  }
}
fs.writeFileSync(kyPath, ky);
console.log(`Corrections applied: ${added} new, ${changed} replaced. Check with: npx tsc --noEmit`);
