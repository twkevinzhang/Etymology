import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { data, wordColor } from '../data';
import type { Word } from '../data';
import { href } from '../lib/router';
import { STREAM } from '../lib/streams';
import { openSearch } from '../search/bus';
import { lookupWiktionary } from './wiktionary';
import type { LiveEntry, LiveResult } from './wiktionary';
import { suggestions, wiktionaryUrl } from './model';
import type { SheetRoot, SheetWord } from './model';
import { langInfo } from './langs';
import { SheetBody } from './SheetBody';
import { IconArrow, IconSearch } from './icons';
import { isZh, tr } from '../i18n';
import { Label } from '../ui/Bilingual';

const normRoot = (s: string) => s.normalize('NFC').replace(/[*\-\s()]/g, '').toLowerCase();

function fromLive(e: LiveEntry, id: string): SheetWord {
  const l = langInfo(e.origin);
  let root: SheetRoot | undefined;
  let family: Word[] = [];
  if (e.root) {
    const r = data.roots.find((x) => normRoot(x.form) === normRoot(e.root!.form));
    root = r ? { id: r.id, form: r.form, lang: r.lang, meaning: r.meaning, blurb: r.blurb } : { form: e.root.form, lang: e.root.lang };
    if (r) family = data.wordsByRoot.get(r.id) ?? [];
  }
  return {
    id,
    word: e.word,
    pos: e.pos,
    gloss: e.gloss && e.gloss.length > 150 ? `${e.gloss.slice(0, 150).replace(/[\s,;]+\S*$/, '')}…` : e.gloss,
    first: e.first,
    origin: l.id,
    lang: e.lang,
    inherited: e.inherited,
    status: e.status,
    path: e.first !== undefined ? e.path.map((st, i) => (i === e.path.length - 1 ? { ...st, year: e.first } : st)) : e.path,
    root,
    family,
    related: [],
    stream: l.stream,
    color: STREAM[l.stream].color,
    source: 'wiktionary',
    summary: e.summary || undefined,
    wikiUrl: wiktionaryUrl(e.title, e.heading),
  };
}

export function LiveSheet({ word, lang, titleId }: { word: string; lang?: string; titleId: string }) {
  const [res, setRes] = useState<LiveResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setRes(null);
    lookupWiktionary(word, lang).then((r) => live && setRes(r));
    return () => {
      live = false;
    };
  }, [word, lang, attempt]);

  if (!res) return <Loading word={word} titleId={titleId} />;
  if (res.kind === 'ok') return <SheetBody sw={fromLive(res.entry, word)} titleId={titleId} live afterHero={<AlsoIn entry={res.entry} />} />;
  return <Missing word={word} lang={lang} titleId={titleId} error={res.kind === 'error'} onRetry={() => setAttempt((a) => a + 1)} />;
}

const ALSO_MAX = 8;

/** The same spelling is a word in other languages too: Gift is "present" in English, "poison" in German. */
function AlsoIn({ entry }: { entry: LiveEntry }) {
  const [all, setAll] = useState(false);
  if (!entry.others.length) return null;
  const shown = all ? entry.others : entry.others.slice(0, ALSO_MAX);
  const more = entry.others.length - shown.length;
  return (
    <nav className="ws-also" aria-label={tr(`“${entry.title}” in other languages`, `其他語言中的「${entry.title}」`)}>
      <span className="ws-also__k"><Label zh="這些語言也有此字">Also a word in</Label></span>
      <ul className="ws-chips ws-also__list">
        {shown.map((o) => (
          <li key={o.code}>
            <a className="chip ws-chip" href={href.word(entry.title, o.code)} style={{ '--c': langInfo(o.code).color } as React.CSSProperties}>
              <span className="dot" />
              {o.name}
            </a>
          </li>
        ))}
        {more > 0 && (
          <li>
            <button type="button" className="chip ws-chip ws-also__more" onClick={() => setAll(true)}>
              {tr(`+${more} more`, `還有 ${more} 種`)}
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}

function Loading({ word, titleId }: { word: string; titleId: string }) {
  return (
    <article className="ws-body ws-loading" aria-busy="true">
      <header className="ws-hero">
        <div className="ws-hero__aura" aria-hidden />
        <div className="ws-hero__eyebrow">
          <span className="ws-badge ws-badge--live">
            <span className="ws-live-dot" />
            {tr('Looking it up on Wiktionary…', '正在 Wiktionary 查詢…')}
          </span>
        </div>
        <h1 id={titleId} className="ws-word ws-shimmer" style={{ '--len': Math.max(3, [...word].length) } as React.CSSProperties}>
          {word}
        </h1>
        <div className="ws-hero__caption" />
        <div className="ws-skel ws-skel--gloss" />
        <div className="ws-skel ws-skel--gloss2" />
        <div className="ws-skel-row">
          <span className="ws-skel ws-skel--pill" />
          <span className="ws-skel ws-skel--pill" />
          <span className="ws-skel ws-skel--pill" />
        </div>
      </header>
      <div className="ws-sec">
        <div className="ws-skel ws-skel--eyebrow" />
        <div className="ws-skel ws-skel--title" />
        <div className="ws-skel-journey">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="ws-skel-node" style={{ animationDelay: `${i * 0.12}s` }}>
              <span className="ws-skel ws-skel--dot" />
              <span className="ws-skel ws-skel--form" />
              <span className="ws-skel ws-skel--lang" />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function Missing({ word, lang, titleId, error, onRetry }: { word: string; lang?: string; titleId: string; error: boolean; onRetry: () => void }) {
  const foreign = !!lang && lang !== 'en';
  // The curated suggestions are English words, so they only help English (or any-language) searches.
  const sugg = foreign ? [] : suggestions(word, 6);
  const langLabel = lang ? langInfo(lang).name : '';
  return (
    <article className="ws-body ws-missing">
      <header className="ws-hero">
        <div className="ws-hero__aura" aria-hidden />
        <motion.div className="ws-hero__eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <span className="dot" />
          {error ? tr('Wiktionary is out of reach', '連不上 Wiktionary') : tr('Not in the dictionary — yet', '詞典裡還沒有')}
        </motion.div>
        <motion.h1
          id={titleId}
          className="ws-word is-missing"
          style={{ '--len': Math.max(3, [...word].length) } as React.CSSProperties}
          initial={{ opacity: 0, filter: 'blur(14px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          {word}
        </motion.h1>
        <motion.div className="ws-missing__body" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <p className="ws-missing__msg">
            {error ? (
              tr('We couldn’t reach Wiktionary just now, so this word’s story will have to wait. Check your connection and try again.', '眼下連不上 Wiktionary，這個字的故事得等一等。請檢查網路連線後再試一次。')
            ) : isZh ? (
              <>
                Wiktionary 沒有 <em>「{word}」</em>的{langLabel}條目。
                {foreign ? (
                  <>請檢查拼字和附加符號，或<a className="ws-link" href={href.word(word)}>改查任何語言</a>。</>
                ) : (
                  '換個拼法試試，或看看這幾個字？'
                )}
              </>
            ) : (
              <>
                Wiktionary has no {langLabel ? `${langLabel} ` : ''}entry for <em>“{word}”</em>.{' '}
                {foreign ? (
                  <>Check the spelling and accents, or <a className="ws-link" href={href.word(word)}>try it in any language</a>.</>
                ) : (
                  'Perhaps a different spelling, or one of these?'
                )}
              </>
            )}
          </p>
          {sugg.length > 0 && (
            <ul className="ws-chips">
              {sugg.map((w) => (
                <li key={w.id}>
                  <a className="chip ws-chip" href={href.word(w.id)} style={{ '--c': wordColor(w) } as React.CSSProperties}>
                    <span className="dot" />
                    {w.word}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="ws-missing__actions">
            {error ? (
              <button type="button" className="btn" onClick={onRetry}>
                {tr('Try again', '再試一次')}
              </button>
            ) : (
              <button type="button" className="btn" onClick={() => openSearch()}>
                <IconSearch /> {tr('Search Etymon', '搜尋 Etymon')}
              </button>
            )}
            <a className="btn btn--ghost" href={`https://en.wiktionary.org/w/index.php?search=${encodeURIComponent(word)}`} target="_blank" rel="noopener noreferrer">
              {tr('Search Wiktionary', '搜尋 Wiktionary')} <IconArrow dir="up-right" />
            </a>
          </div>
        </motion.div>
      </header>
    </article>
  );
}
