// Reading-level check for DCC pages (Flesch-Kincaid grade, simple syllable count).
// Usage: node scripts/reading-level.mjs index.html faq.html modules/module-1.html
//        node scripts/reading-level.mjs --max 8 index.html faq.html   (exit 1 if any page is above 8)
// Reads only the <main> element when present; skips scripts and styles.
// Rough by design: use it to compare before and after, not as an exact score.
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2);
let max = null;
if (args[0] === '--max') { max = Number(args[1]); args.splice(0, 2); }
const syl = (w) => {
  w = w.toLowerCase();
  let n = (w.match(/[aeiouy]+/g) || []).length;
  if (w.endsWith('e') && n > 1 && !w.endsWith('le')) n -= 1;
  return Math.max(1, n);
};
let fail = false;
for (const f of args) {
  let html = readFileSync(f, 'utf8');
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  if (m) html = m[0];
  const text = html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const words = text.match(/[A-Za-z']+/g) || [];
  const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim());
  const long = sentences.filter((s) => s.split(/\s+/).length > 20).length;
  const grade = 0.39 * words.length / Math.max(1, sentences.length)
    + 11.8 * words.reduce((a, w) => a + syl(w), 0) / Math.max(1, words.length) - 15.59;
  const g = Math.round(grade * 10) / 10;
  if (max !== null && g > max) fail = true;
  console.log(`${f}: grade ${g}, ${words.length} words, ${long} sentences over 20 words`);
}
if (fail) { console.error(`One or more pages are above grade ${max}.`); process.exit(1); }
