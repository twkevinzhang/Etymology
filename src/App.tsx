import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useRoute } from './lib/router';
import { prepareSections, scrollToSection } from './lib/scroll';
import TopNav from './components/TopNav';
import Footer from './components/Footer';
import Hero from './sections/Hero/Hero';
import River from './sections/River/River';
import Roots from './sections/Roots/Roots';
import Languages from './sections/Languages/Languages';
import Trends from './sections/Trends/Trends';
import Lost from './sections/Lost/Lost';
import WordSheet from './word/WordSheet';
import SearchPalette from './search/SearchPalette';
import TipLayer from './ui/TipLayer';
import { isZh } from './i18n';

const SECTION_FOR: Record<string, string> = { root: 'roots', lang: 'languages' };

export default function App() {
  const route = useRoute();

  // Section links (#/river, #/root/…, #/lang/…) scroll their section into view.
  const target = route.kind === 'section' ? route.id : SECTION_FOR[route.kind];
  useEffect(() => {
    if (target) requestAnimationFrame(() => scrollToSection(target));
  }, [target, route.kind === 'root' || route.kind === 'lang' ? route.id : '']);

  useEffect(() => { void prepareSections(); }, []);

  return (
    <>
      <TopNav />
      <main>
        <Hero />
        <River />
        <Roots />
        <Languages />
        <Trends />
        <Lost />
      </main>
      <Footer />
      <AnimatePresence>{route.kind === 'word' && <WordSheet key={`${route.word}/${route.lang ?? ''}`} word={route.word} lang={route.lang} />}</AnimatePresence>
      <SearchPalette />
      {isZh && <TipLayer />}
    </>
  );
}
