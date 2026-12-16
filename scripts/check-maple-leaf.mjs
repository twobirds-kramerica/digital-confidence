// Guard: the header maple leaf must be drawn whole.
// The leaf path spans x 540-4260, y 400-4430. An older viewBox
// ("2400 0 4800 4800") started at the leaf's centre line and showed only
// the right half on every page (reported by Aaron three times, 2026-07 to 2026-12).
// Run: node scripts/check-maple-leaf.mjs   (exit 1 on any bad page)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const GOOD = 'viewBox="490 350 3820 4130"';
const skip = new Set(['.git', 'node_modules', 'classic', 'backups']);
const bad = [];
let count = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|tpl)$/.test(name)) continue;
    const src = readFileSync(p, 'utf8');
    for (const m of src.matchAll(/class="ca-leaf"\s+(viewBox="[^"]*")/g)) {
      count++;
      if (m[1] !== GOOD) bad.push(`${p}: ${m[1]}`);
    }
  }
})(process.argv[2] || '.');
if (bad.length) { console.error('Half-drawn maple leaf found:\n' + bad.join('\n')); process.exit(1); }
console.log(`OK: ${count} maple leaves drawn whole.`);
