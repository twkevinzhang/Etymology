import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { isZh } from './i18n';
import './styles/tokens.css';
import './styles/base.css';

if (isZh) {
  document.documentElement.lang = 'zh-Hant-TW';
  document.title = 'Etymon — 英語的身世';
  document.querySelector('meta[name="description"]')?.setAttribute('content', '會動的英語史：每個字從何而來、一路如何變化、有多常用，還有那些我們失落的字。');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
