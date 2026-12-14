/**
 * Turns /data into what the site downloads: for each language, one index (everything except the
 * stories) and STORY_SHARDS small story files fetched when a word page is opened. Lost words keep
 * their story in the index because the Lost section shows them all at once.
 *
 *   virtual:etymon/index-{en,zh}       Dataset
 *   virtual:etymon/stories-{en,zh}     loaders for the shards, in shard order
 *   virtual:etymon/shard-{en,zh}-{n}   { [wordId]: story }
 */
import { join, sep } from 'node:path';
import type { Plugin } from 'vite';
import { localize } from '../src/data/localize.ts';
import { STORY_SHARDS, storyShard } from '../src/data/shard.ts';
import type { Dataset } from '../src/data/types.ts';
import { readDataset, readOverlay } from './read-data.ts';

type Locale = 'en' | 'zh';

export function splitDataset(locale: Locale): { index: Dataset; shards: Record<string, string>[] } {
  const ds = locale === 'zh' ? localize(readDataset(), readOverlay()) : readDataset();
  const shards = Array.from({ length: STORY_SHARDS }, (): Record<string, string> => ({}));
  const words = ds.words.map((w) => {
    if (w.status === 'extinct' || w.status === 'archaic') return w;
    shards[storyShard(w.id)][w.id] = w.story;
    return { ...w, story: '' };
  });
  return { index: { ...ds, words }, shards };
}

const PREFIX = 'virtual:etymon/';
const MODULE = /^\0virtual:etymon\/(index|stories|shard)-(en|zh)(?:-(\d+))?$/;
// JSON.parse of a string is much faster for the browser than the same data as an object literal.
const asModule = (v: unknown) => `export default JSON.parse(${JSON.stringify(JSON.stringify(v))});`;

export function etymonData(): Plugin {
  const dataDir = join(import.meta.dirname, '..', 'data') + sep;
  let cache: Partial<Record<Locale, ReturnType<typeof splitDataset>>> = {};

  return {
    name: 'etymon-data',
    resolveId(id) {
      if (id.startsWith(PREFIX)) return `\0${id}`;
    },
    load(id) {
      const m = MODULE.exec(id);
      if (!m) return;
      const [, kind, locale, n] = m as unknown as [string, 'index' | 'stories' | 'shard', Locale, string];
      if (kind === 'stories') {
        const loaders = Array.from({ length: STORY_SHARDS }, (_, i) => `() => import('${PREFIX}shard-${locale}-${i}')`);
        return `export default [${loaders.join(',')}];`;
      }
      const split = (cache[locale] ??= splitDataset(locale));
      return asModule(kind === 'index' ? split.index : split.shards[Number(n)]);
    },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(dataDir) || !file.endsWith('.json')) return;
        cache = {};
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
