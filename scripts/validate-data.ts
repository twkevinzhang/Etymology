import { readDataset, readOverlay } from './read-data';
import { bundled, siteCharacters } from './site-text';
import { missingTranslations } from '../src/data/localize';
import { validateDataset } from '../src/data/validate';

const ds = readDataset();
const { errors, warnings } = validateDataset(ds);
errors.push(...missingTranslations(ds, readOverlay()));
const site = siteCharacters();
for (const family of ['Noto Sans TC', 'LXGW WenKai TC']) {
  const have = bundled(family);
  const without = site.filter((c) => !have.has(c));
  if (without.length) warnings.push(`${family} is bundled without ${without.slice(0, 20).join('')}${without.length > 20 ? '…' : ''}: run npm run fonts`);
}
for (const w of warnings) console.warn(`  ⚠ ${w}`);
for (const e of errors) console.error(`  ✖ ${e}`);
const lost = ds.words.filter((w) => w.status === 'extinct' || w.status === 'archaic').length;
console.log(
  `\n${errors.length ? '✖' : '✔'} ${ds.words.length} words (${lost} lost or archaic), ${ds.languages.length} languages, ` +
    `${ds.roots.length} roots, ${ds.eras.length} eras, ${ds.events.length} events — ${errors.length} errors, ${warnings.length} warnings`,
);
process.exit(errors.length ? 1 : 0);
