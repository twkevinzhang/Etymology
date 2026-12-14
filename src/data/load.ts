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

/** The story of a word whose index entry has none. */
export async function loadStory(id: string): Promise<string> {
  const { default: shards } = await files.stories();
  return (await shards[storyShard(id)]()).default[id] ?? '';
}
