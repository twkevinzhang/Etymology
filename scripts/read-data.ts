import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Dataset } from '../src/data/types.ts';
import type { Overlay } from '../src/data/localize.ts';

const root = join(import.meta.dirname, '..', 'data');
const json = (p: string) => {
  try {
    return JSON.parse(readFileSync(join(root, p), 'utf8'));
  } catch (e) {
    throw new Error(`data/${p}: ${(e as Error).message}`);
  }
};
const dir = (d: string) =>
  readdirSync(join(root, d))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => json(join(d, f)));

export function readDataset(): Dataset {
  return {
    languages: dir('languages'),
    roots: dir('roots'),
    words: dir('words'),
    eras: json('eras.json'),
    events: json('events.json'),
    influx: json('influx.json'),
  };
}

export function readOverlay(): Overlay {
  const meta = (name: string) => (existsSync(join(root, 'zh', `${name}.json`)) ? json(`zh/${name}.json`) : {});
  const words = readdirSync(join(root, 'zh', 'words')).filter((f) => f.endsWith('.json')).sort();
  return {
    words: Object.assign({}, ...words.map((f) => json(join('zh', 'words', f)))),
    languages: meta('languages'),
    roots: meta('roots'),
    eras: meta('eras'),
    events: meta('events'),
    influx: meta('influx'),
  };
}
