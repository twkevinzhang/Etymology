import { isZh } from '../i18n';
import { localize, type Overlay } from './localize';
import type { Dataset, Era, HistoryEvent, Influx, Language, Root, Word } from './types';
import eras from '../../data/eras.json';
import events from '../../data/events.json';
import influx from '../../data/influx.json';

// Every file in these folders is merged, so new batches of words/languages/roots can be added
// as new files without touching code.
const words = import.meta.glob<Word[]>('../../data/words/*.json', { eager: true, import: 'default' });
const languages = import.meta.glob<Language[]>('../../data/languages/*.json', { eager: true, import: 'default' });
const roots = import.meta.glob<Root[]>('../../data/roots/*.json', { eager: true, import: 'default' });

const flat = <T,>(m: Record<string, T[]>) => Object.keys(m).sort().flatMap((k) => m[k]);

const zhWords = import.meta.glob<Overlay['words']>('../../data/zh/words/*.json', { eager: true, import: 'default' });
const zhMeta = import.meta.glob<Record<string, unknown>>('../../data/zh/*.json', { eager: true, import: 'default' });

function overlay(): Overlay {
  const meta = <T,>(name: string) => (zhMeta[`../../data/zh/${name}.json`] ?? {}) as T;
  return {
    words: Object.assign({}, ...Object.values(zhWords)),
    languages: meta('languages'),
    roots: meta('roots'),
    eras: meta('eras'),
    events: meta('events'),
    influx: meta('influx'),
  };
}

export function loadDataset(): Dataset {
  const ds: Dataset = {
    languages: flat(languages),
    roots: flat(roots),
    words: flat(words),
    eras: eras as Era[],
    events: events as HistoryEvent[],
    influx: influx as Influx,
  };
  return isZh ? localize(ds, overlay()) : ds;
}
