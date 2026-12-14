import { locale } from '../i18n';
import { storyShard } from './shard';
import type { Dataset } from './types';

// Only the reader's language is downloaded, and stories only when a word page asks for them.
// scripts/data-plugin.ts builds both from /data; new files there need no code change.
// One function per language: inside a ternary, Vite preloads both branches' files.
const files = {
  en: { index: () => import('virtual:etymon/index-en'), stories: () => import('virtual:etymon/stories-en') },
  zh: { index: () => import('virtual:etymon/index-zh'), stories: () => import('virtual:etymon/stories-zh') },
}[locale];
const index = await files.index();

export function loadDataset(): Dataset {
  return index.default;
}

/** Size of the JSON the footer offers for download. */
export const downloadBytes: number = index.downloadBytes;

/** Every story, keyed by word id, for the data download. */
export async function loadAllStories(): Promise<Record<string, string>> {
  const { default: shards } = await files.stories();
  const parts = await Promise.all(shards.map((load) => load()));
  return Object.assign({}, ...parts.map((p) => p.default));
}

/** The story of a word whose index entry has none. */
export async function loadStory(id: string): Promise<string> {
  const { default: shards } = await files.stories();
  return (await shards[storyShard(id)]()).default[id] ?? '';
}
