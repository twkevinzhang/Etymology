import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { isZh, tr } from './i18n';
import { pauseOffscreenAnimations } from './lib/offscreen';
import './fonts/fonts.css';
import './styles/tokens.css';
import './styles/base.css';

if (isZh) {
  document.documentElement.lang = 'zh-Hant-TW';
  document.title = 'Etymon — 英語的身世';
  document.querySelector('meta[name="description"]')?.setAttribute('content', '會動的英語史：每個字從何而來、一路如何變化、有多常用，還有那些我們失落的字。');
}

pauseOffscreenAnimations();

// Importing App waits for the word index (data/load.ts), so index.html's placeholder stays up until then.
const mount = document.getElementById('root')!;
import('./App').then(
  ({ default: App }) =>
    createRoot(mount).render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  (error) => {
    console.error(error);
    createRoot(mount).render(
      <div className="boot">
        <button type="button" aria-label={tr('Reload', '重新整理')} onClick={() => location.reload()}>
          ↻
        </button>
      </div>,
    );
  },
);
