import type { ReactNode } from 'react';
import { href } from '../lib/router';
import { findWord, wordColor } from '../data';
import { zhTip } from './Bilingual';

/** An inline link that opens a word's sheet, tinted by the stream it came through. Turn `tip` off where the gloss is already in view. */
export function WordLink({ word, children, className = '', tip = true }: { word: string; children?: ReactNode; className?: string; tip?: boolean }) {
  const w = findWord(word);
  return (
    <a {...(tip ? zhTip(w?.gloss) : {})} href={href.word(w?.id ?? word)} className={`word-link ${className}`} style={{ '--c': w ? wordColor(w) : undefined } as React.CSSProperties}>
      {children ?? w?.word ?? word}
    </a>
  );
}
