import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
export const FONTS_CSS = join(root, 'src', 'fonts', 'fonts.css');

const read = (dir: string, ext: RegExp) =>
  readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => ext.test(f))
    .sort()
    .map((f) => readFileSync(join(root, dir, f), 'utf8'))
    .join('');

export const readSource = () => read('src', /\.tsx?$/);

/** What the bundled fonts draw: Chinese, and the signs and rare letters (→ ≈ ḱ) the Latin typefaces lack. */
export const chinese = (text: string) => new Set(text.match(/[\u0180-\u1fff\u2070-\u2bff\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[\u{20000}-\u{3ffff}]/gu));

/** Every such character the site can show, most used first. */
export function siteCharacters(): string[] {
  const text = readSource() + read('data', /\.json$/);
  const count = new Map([...chinese(text)].map((c) => [c, 0]));
  for (const c of text) if (count.has(c)) count.set(c, count.get(c)! + 1);
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c]) => c);
}

/** Characters a unicode-range list covers. */
export function parseRange(range: string): string[] {
  return range.split(',').flatMap((r) => {
    const [from, to = from] = r.trim().slice(2).split('-').map((h) => parseInt(h, 16));
    return Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i));
  });
}

/** What fonts.css has already dealt with, per family: drawn, or known to be missing from the typeface. */
export function bundled(family: string): Set<string> {
  const css = existsSync(FONTS_CSS) ? readFileSync(FONTS_CSS, 'utf8') : '';
  const faces = css.split('@font-face').filter((f) => f.includes(`'${family}'`));
  const ranges = faces.flatMap((f) => f.match(/unicode-range: ([^;]+)/)?.[1] ?? []);
  const none = css.match(new RegExp(`/\\* Not in ${family}: (.*) \\*/`))?.[1] ?? '';
  return new Set([...ranges.flatMap(parseRange), ...none]);
}
