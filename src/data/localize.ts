import type { Dataset } from './types.ts';

/** Translated text laid over the English dataset. Anything missing stays English. */
export interface Overlay {
  /** By word id. `stages` is keyed by `stageKeys`. */
  words: Record<string, { gloss?: string; story?: string; stages?: Record<string, { meaning?: string; note?: string }> }>;
  languages: Record<string, { name?: string; blurb?: string }>;
  roots: Record<string, { meaning?: string; blurb?: string }>;
  eras: Record<string, { name?: string; blurb?: string }>;
  /** By `eventKey`. */
  events: Record<string, { title?: string; blurb?: string }>;
  influx: { note?: string };
}

/** One key per step: "lang|form", then "lang|form#2" when a path repeats the same step. */
export function stageKeys(path: { lang: string; form: string }[]): string[] {
  const seen = new Map<string, number>();
  return path.map((s) => {
    const k = `${s.lang}|${s.form}`;
    const n = (seen.get(k) ?? 0) + 1;
    seen.set(k, n);
    return n === 1 ? k : `${k}#${n}`;
  });
}
export const eventKey = (e: { year: number; title: string }) => `${e.year}|${e.title}`;

export function localize(ds: Dataset, o: Overlay): Dataset {
  return {
    words: ds.words.map((w) => {
      const t = o.words[w.id];
      if (!t) return w;
      const { stages, ...text } = t;
      const keys = stageKeys(w.path);
      return { ...w, ...text, path: w.path.map((s, i) => ({ ...s, ...stages?.[keys[i]] })) };
    }),
    // nameEn stays: Wiktionary section headings are matched against the English name.
    languages: ds.languages.map((l) => ({ ...l, ...o.languages[l.id], nameEn: l.name })),
    roots: ds.roots.map((r) => ({ ...r, ...o.roots[r.id] })),
    eras: ds.eras.map((e) => ({ ...e, ...o.eras[e.id] })),
    events: ds.events.map((e) => ({ ...e, ...o.events[eventKey(e)] })),
    influx: { ...ds.influx, ...o.influx },
  };
}

/** Every piece of English text that has no Chinese yet, and every translation that matches nothing. */
export function missingTranslations(ds: Dataset, o: Overlay): string[] {
  const out: string[] = [];
  const need = (en: string | undefined, zh: string | undefined, at: string) => {
    if (en && !zh?.trim()) out.push(`zh: missing ${at}`);
  };
  const stale = (keys: string[], known: Set<string>, at: string) => {
    for (const k of keys) if (!known.has(k)) out.push(`zh: ${at} "${k}" matches nothing`);
  };
  for (const w of ds.words) {
    const t = o.words[w.id];
    need(w.gloss, t?.gloss, `word ${w.id}.gloss`);
    need(w.story, t?.story, `word ${w.id}.story`);
    const keys = stageKeys(w.path);
    w.path.forEach((s, i) => {
      const st = t?.stages?.[keys[i]];
      need(s.meaning, st?.meaning, `word ${w.id} stage "${keys[i]}".meaning`);
      need(s.note, st?.note, `word ${w.id} stage "${keys[i]}".note`);
    });
    stale(Object.keys(t?.stages ?? {}), new Set(keys), `word ${w.id} stage`);
  }
  stale(Object.keys(o.words), new Set(ds.words.map((w) => w.id)), 'word');
  for (const l of ds.languages) {
    need(l.name, o.languages[l.id]?.name, `language ${l.id}.name`);
    need(l.blurb, o.languages[l.id]?.blurb, `language ${l.id}.blurb`);
  }
  for (const r of ds.roots) {
    need(r.meaning, o.roots[r.id]?.meaning, `root ${r.id}.meaning`);
    need(r.blurb, o.roots[r.id]?.blurb, `root ${r.id}.blurb`);
  }
  for (const e of ds.eras) {
    need(e.name, o.eras[e.id]?.name, `era ${e.id}.name`);
    need(e.blurb, o.eras[e.id]?.blurb, `era ${e.id}.blurb`);
  }
  for (const e of ds.events) {
    need(e.title, o.events[eventKey(e)]?.title, `event "${eventKey(e)}".title`);
    need(e.blurb, o.events[eventKey(e)]?.blurb, `event "${eventKey(e)}".blurb`);
  }
  need(ds.influx.note, o.influx.note, 'influx.note');
  return out;
}
