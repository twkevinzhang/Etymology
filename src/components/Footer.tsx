/**
 * The closing page: a last big line, an invitation to search, credits and sources, a download
 * of the whole dataset as JSON, and the repository link.
 */
import { Fragment, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { data } from '../data';
import { downloadBytes, loadAllStories } from '../data/load';
import { isZh, tr } from '../i18n';
import { href } from '../lib/router';
import { STREAMS } from '../lib/streams';
import { openSearch } from '../search/bus';
import { isApple } from '../search/recent';
import { ArrowUpIcon, DownloadIcon, GitHubIcon, SearchIcon } from '../search/icons';
import { Label } from '../ui/Bilingual';
import './footer.css';

const REPO = 'https://github.com/twkevinzhang/Etymology';

async function download() {
  const stories = await loadAllStories();
  const { languages, roots, eras, events, influx } = data;
  const words = data.words.map((w) => (w.story ? w : { ...w, story: stories[w.id] ?? '' }));
  const json = JSON.stringify({ languages, roots, words, eras, events, influx }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'etymon-data.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const fmtSize = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);

const WRITTEN = 'still being written.';

export default function Footer() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'failed'>('idle');
  const year = new Date().getFullYear();
  const apple = typeof navigator !== 'undefined' && isApple();
  // Mirrored so the drifting background repeats without a seam.
  const gradient = useMemo(() => {
    const cs = STREAMS.filter((s) => s.id !== 'ancient').map((s) => s.color);
    return `linear-gradient(90deg, ${[...cs, ...cs.slice(0, -1).reverse()].join(', ')})`;
  }, []);

  // A failed story file usually means a new deploy replaced it, so the retry is a reload.
  const onDownload = () => {
    if (state === 'failed') return location.reload();
    setState('busy');
    download().then(
      () => {
        setState('saved');
        window.setTimeout(() => setState('idle'), 2400);
      },
      () => setState('failed'),
    );
  };

  return (
    <footer className="foot" aria-labelledby="foot-title">
      <div className="foot__stream" style={{ backgroundImage: gradient }} aria-hidden />
      <div className="page">
        <div className="foot__closing">
          <p className="foot__eyebrow"><Label zh="尾聲">Epilogue</Label></p>
          <h2 className="foot__title" id="foot-title">
            <span className="sr-only">{tr(`English is ${WRITTEN}`, '英語仍在書寫中。')}</span>
            <span aria-hidden>
              English is{' '}
              <motion.em
                className="foot__typed"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.6 }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.055, delayChildren: 0.2 } } }}
              >
                {WRITTEN.split(' ').map((word, wi, all) => (
                  <Fragment key={wi}>
                  <span className="foot__w">
                    {Array.from(word).map((c, ci) => (
                      <motion.span
                        key={ci}
                        className="foot__l"
                        variants={reduce ? { hidden: { opacity: 1 }, show: { opacity: 1 } } : { hidden: { opacity: 0, y: '0.12em', filter: 'blur(6px)' }, show: { opacity: 1, y: '0em', filter: 'blur(0px)', transition: { duration: 0.35 } } }}
                      >
                        {c}
                      </motion.span>
                    ))}
                    {wi === all.length - 1 && <span className="foot__caret" />}
                  </span>
                  {wi < all.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </motion.em>
            </span>
            {isZh && <span className="bi-zh" aria-hidden>英語仍在書寫中。</span>}
          </h2>
          <p className="foot__lede">
            {tr(
              'Every year, thousands of new words knock at the door. A few will stay for centuries, and someone, someday, will trace them back to us. Which word will you follow next?',
              '每年都有成千上萬個新字前來敲門。少數幾個會一住好幾百年，總有一天，會有人循著它們追溯到我們身上。下一個，你想追哪個字？',
            )}
          </p>
          <button type="button" className="foot__search" onClick={() => openSearch()}>
            <SearchIcon size={18} />
            <span className="foot__search-txt">{tr('Search any word', '搜尋任何單字')}</span>
            <span className="foot__search-keys" aria-hidden><kbd>{apple ? '⌘' : 'Ctrl'}</kbd><kbd>K</kbd></span>
          </button>
        </div>

        <div className="foot__grid">
          <section className="foot__col" aria-labelledby="foot-sources">
            <h3 id="foot-sources"><Label zh="資料來源">Sources</Label></h3>
            <p>
              {tr('Etymologies are compiled with reference to public sources such as ', '字源整理參考 ')}
              <a href="https://en.wiktionary.org/" target="_blank" rel="noreferrer">Wiktionary</a>
              {tr(', and partly written with AI assistance.', ' 等公開資料，部分由 AI 協助編寫。')}
            </p>
          </section>
          <section className="foot__col" aria-labelledby="foot-notes">
            <h3 id="foot-notes"><Label zh="關於資料">A note on the data</Label></h3>
            <p>
              {tr('Dates are approximate and reconstructed forms (marked ', '年代皆為約略值；擬構形式（標有 ')}<span className="old">*</span>
              {tr(
                ') were never written down. Popularity curves are honest estimates of shape, not measurements. Words outside the collection are looked up live from ',
                '）從未見諸文字。熱門度曲線是對走勢的誠實估計，並非實測數據。未收錄的字詞，則即時查詢 ',
              )}
              <a href="https://en.wiktionary.org/" target="_blank" rel="noreferrer">Wiktionary</a>{tr(' & ', ' 與 ')}
              <a href="https://www.datamuse.com/api/" target="_blank" rel="noreferrer">Datamuse</a>{tr('.', '。')}
            </p>
          </section>
          <section className="foot__col" aria-labelledby="foot-take">
            <h3 id="foot-take"><Label zh="帶著走">Take it with you</Label></h3>
            <p>
              {isZh
                ? `${data.words.length.toLocaleString('en-US')} 個單字、${data.languages.length} 種語言、${data.roots.length} 個字根，全部以開放的純 JSON 提供。`
                : `${data.words.length.toLocaleString('en-US')} words, ${data.languages.length} languages and ${data.roots.length} roots, as plain, open JSON.`}
            </p>
            <div className="foot__btns">
              <button type="button" className="foot__btn foot__btn--solid" onClick={onDownload} disabled={state === 'busy'} aria-busy={state === 'busy'}>
                <DownloadIcon size={17} />
                <span>{state === 'saved' ? tr('Saved', '已儲存') : tr('Download the data', '下載資料')}</span>
                {state !== 'saved' && (
                  <span className="foot__btn-meta">{state === 'busy' ? '…' : state === 'failed' ? '↻' : `JSON · ${fmtSize(downloadBytes)}`}</span>
                )}
              </button>
              <a className="foot__btn" href={REPO} target="_blank" rel="noreferrer">
                <GitHubIcon size={16} />
                <span>{tr('Source on GitHub', 'GitHub 原始碼')}</span>
              </a>
            </div>
          </section>
        </div>

        <div className="foot__base">
          <a className="foot__mark" href={href.section('top')}>Etym<em>o</em>n</a>
          <span className="foot__fine">© {year} Etymon · {tr('An open, animated history of English words.', '開放、會動的英語詞彙史。')}</span>
          <a className="foot__top" href={href.section('top')} onClick={(e) => { if (location.hash === href.section('top')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }}>
            <span>{tr('Back to top', '回到頂端')}</span>
            <ArrowUpIcon size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
