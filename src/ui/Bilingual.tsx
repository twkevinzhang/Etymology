/**
 * The Chinese site sets its display type in English, where Fraunces has a voice Chinese type cannot
 * match, and keeps the Chinese within reach:
 *
 *   <Title zh="…">English</Title>  headings: the Chinese stays visible underneath
 *   <Label zh="…">English</Label>  small labels: the Chinese is a tip (hover, focus or tap)
 *   zhTip(w.gloss)                 the same tip on a link to an English word
 *   prose(text)                    Chinese running text: sets the English words in it apart
 *
 * On the English site all of them give back the plain English.
 */
import type { ReactNode } from 'react';
import { isZh } from '../i18n';
import './bilingual.css';

export function Title({ zh, children }: { zh: string; children: ReactNode }) {
  if (!isZh) return <>{children}</>;
  return (
    <>
      <span className="bi-en" lang="en">{children}</span>
      <span className="bi-zh">{zh}</span>
    </>
  );
}

const noop = () => {};

/** Never inside a link or button: there a tap acts before the tip can be read. */
export function Label({ zh, children }: { zh: string; children: ReactNode }) {
  if (!isZh) return <>{children}</>;
  return (
    // The empty handler makes iOS Safari send taps on a plain element.
    <span className="bi-label" data-zh={zh} tabIndex={0} onClick={noop}>
      <span lang="en" aria-hidden>{children}</span>
      <span className="sr-only">{zh}</span>
    </span>
  );
}

/** Props that give an element a Chinese tip (see TipLayer). */
export function zhTip(text: string | undefined): { 'data-zh'?: string } {
  return isZh && text ? { 'data-zh': text } : {};
}

// Lower-case Latin words and phrases, with an optional suffix hyphen (-ology). Names keep the text's own
// type, and so do reconstructed *forms, which have their own font.
const WORDS = /(?<![\p{L}\p{M}\p{N}*-])(-?(?=\p{Script=Latin})\p{Ll}[\p{Script=Latin}\p{M}’'-]*(?: (?=\p{Script=Latin})\p{Ll}[\p{Script=Latin}\p{M}’'-]*)*)/u;

export function prose(text: string | undefined): ReactNode {
  if (!isZh || !text) return text;
  return text.split(WORDS).map((part, i) => (i % 2 ? <i key={i} className="bi-word">{part}</i> : part));
}
