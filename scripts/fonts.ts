/**
 * Cuts the two Chinese typefaces down to the characters this site uses (src/fonts).
 *
 * Google Fonts serves Chinese in ready-made parcels, so one character costs a whole parcel, and the
 * home page alone needed 3 MB. Here the first parcels hold what the home page shows and the rest
 * go by how often a character is used, so a word page fetches only a few small ones.
 *
 *   npm run fonts          add a parcel for characters no parcel has yet
 *   npm run fonts -- --all cut everything again (changes every file, so readers download all of it)
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readDataset, readOverlay } from './read-data';
import { FONTS_CSS, bundled, chinese, parseRange, readSource, siteCharacters } from './site-text';

const dir = dirname(FONTS_CSS);
// Google picks the file format by browser; without this it sends TrueType, three times the size.
const headers = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' };
const get = async (url: string) => {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 120)}`);
  return r;
};

const FIRST = 400; // characters per parcel for the home page; also about the most one request can name
const REST = 50;

const ds = readDataset();
const zh = readOverlay();
const text = (v: unknown) => JSON.stringify(v) ?? '';
const lost = ds.words.filter((w) => w.status === 'extinct' || w.status === 'archaic').map((w) => zh.words[w.id]);
const source = readSource();

const FAMILIES = [
  {
    name: 'Noto Sans TC',
    query: 'Noto+Sans+TC:wght@300..700',
    weight: '300 700',
    // Interface, root cards, languages, eras, events and the lost words.
    first: source + text(Object.values(zh.roots).map((r) => r.meaning)) + text(Object.values(zh.languages).map((l) => l.name)) + text([zh.eras, zh.events, zh.influx, lost]),
  },
  {
    name: 'LXGW WenKai TC',
    query: 'LXGW+WenKai+TC',
    weight: '400',
    // Headings, tips, event titles and the glosses of the lost words.
    first: (source.match(/(?:\bzh=|titleZh|zhTip).*/g) ?? []).join('') + text(Object.values(zh.languages).map((l) => l.name)) + text(Object.values(zh.events).map((e) => e.title)) + text(lost.map((w) => w?.gloss)),
  },
];

const hex = (c: string) => c.codePointAt(0)!.toString(16);
function toRange(chars: string[]): string {
  const out: [number, number][] = [];
  for (const n of chars.map((c) => c.codePointAt(0)!).sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && n === last[1] + 1) last[1] = n;
    else out.push([n, n]);
  }
  return out.map(([a, b]) => `U+${a.toString(16)}${b > a ? `-${b.toString(16)}` : ''}`).join(', ');
}
const parcels = (chars: string[], size: number) => Array.from({ length: Math.ceil(chars.length / size) }, (_, i) => chars.slice(i * size, (i + 1) * size));

mkdirSync(dir, { recursive: true });
if (process.argv.includes('--all')) for (const f of readdirSync(dir)) if (/\.(woff2|css)$/.test(f)) rmSync(join(dir, f));
if (!existsSync(FONTS_CSS)) writeFileSync(FONTS_CSS, '/* Written by scripts/fonts.ts (npm run fonts). Licence: public/fonts-licence.txt. */\n');

const site = siteCharacters();
for (const { name, query, weight, first } of FAMILIES) {
  const have = bundled(name);
  const wanted = site.filter((c) => !have.has(c));
  if (!wanted.length) { console.log(`${name}: nothing to add`); continue; }

  const all = await (await get(`https://fonts.googleapis.com/css2?family=${query}`)).text();
  const slices = [...all.matchAll(/url\(([^)]+)\)[^}]*?unicode-range: ([^;]+)/g)].map((m) => ({ url: m[1], chars: parseRange(m[2]) }));
  const google = slices.map((s) => s.chars);
  const drawn = new Set(google.flat());
  const missing = wanted.filter((c) => !drawn.has(c));
  const early = chinese(first);
  const add = wanted.filter((c) => drawn.has(c));
  // Browsers close up neighbouring punctuation (」，) only when both marks come from one file. Keeping
  // Google's grouping keeps the spacing the pages were designed with.
  const mark = (c: string) => /[\u3000-\u303f\uff00-\uffef]/.test(c);
  const marks = google.map((g) => add.filter((c) => mark(c) && g.includes(c))).filter((g) => g.length);
  // Cutting drops the data that places accents and joins letters (ḱ, Arabic), so letters keep Google's own files.
  const letter = (c: string) => c < '\u2000';
  const letters = slices.filter((s) => s.chars.some((c) => letter(c) && add.includes(c)));
  const rest = add.filter((c) => !mark(c) && !letter(c));
  const cuts = [...marks, ...parcels(rest.filter((c) => early.has(c)), FIRST), ...parcels(rest.filter((c) => !early.has(c)), REST)];

  const slug = name.toLowerCase().replaceAll(' ', '-');
  let n = readdirSync(dir).filter((f) => f.startsWith(slug)).length;
  let bytes = 0;
  let css = '';
  const save = async (url: string, chars: string[]) => {
    const font = Buffer.from(await (await get(url)).arrayBuffer());
    const file = `${slug}-${String(n++).padStart(2, '0')}.woff2`;
    writeFileSync(join(dir, file), font);
    bytes += font.length;
    css += `@font-face { font-family: '${name}'; font-weight: ${weight}; font-display: swap; src: url('./${file}') format('woff2'); unicode-range: ${toRange(chars)}; }\n`;
  };
  for (const cut of cuts) {
    const face = await (await get(`https://fonts.googleapis.com/css2?family=${query}&text=${encodeURIComponent(cut.join(''))}`)).text();
    const url = face.match(/url\(([^)]+)\) format\('woff2'\)/)?.[1];
    if (!url) throw new Error(`${name}: no woff2 for ${cut.slice(0, 5).join('')}…`);
    await save(url, cut);
  }
  for (const s of letters) await save(s.url, s.chars.filter(letter));
  // One line per family, so an earlier one is replaced rather than repeated.
  const label = `/* Not in ${name}: `;
  const old = readFileSync(FONTS_CSS, 'utf8');
  const known = old.split('\n').find((l) => l.startsWith(label))?.slice(label.length, -3) ?? '';
  writeFileSync(FONTS_CSS, old.split('\n').filter((l) => !l.startsWith(label)).join('\n'));
  if (known || missing.length) css += `${label}${known}${missing.join('')} */\n`;
  appendFileSync(FONTS_CSS, css);
  console.log(`${name}: ${add.length} characters in ${cuts.length + letters.length} files, ${Math.round(bytes / 1024)} KB${missing.length ? `; the typeface has no ${missing.map((c) => `${c} (U+${hex(c)})`).join(' ')}` : ''}`);
}
