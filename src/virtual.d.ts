// Modules generated from /data by scripts/data-plugin.ts.
declare module 'virtual:etymon/index-*' {
  const dataset: import('./data/types').Dataset;
  export default dataset;
  export const downloadBytes: number;
}

declare module 'virtual:etymon/stories-*' {
  const shards: (() => Promise<{ default: Record<string, string> }>)[];
  export default shards;
}
