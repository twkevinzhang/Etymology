/** Which story file a word is in. Shared by the build (scripts/data-plugin.ts) and the app. */
export const STORY_SHARDS = 64;

export function storyShard(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  return (h >>> 0) % STORY_SHARDS;
}
