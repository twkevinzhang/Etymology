import type { StreamId } from '../data/types';
import { isZh } from '../i18n';

export interface StreamInfo {
  id: StreamId;
  label: string;
  labelEn: string;
  /** Short label for tight spaces. */
  short: string;
  color: string;
  blurb: string;
}

/**
 * The streams of the River of English, in the order they are stacked (bottom → top is the order
 * in which they joined, roughly). Colours are mid-saturation jewel tones that read on both the
 * light paper theme (drawn with `multiply`) and the dark ink theme (drawn with `screen`).
 */
const STREAMS_EN: Omit<StreamInfo, 'labelEn'>[] = [
  { id: 'ancient', label: 'Proto-Indo-European & older', short: 'Ancient', color: '#8b8172', blurb: 'Reconstructed mother tongues, spoken before writing.' },
  { id: 'native', label: 'Old English (Germanic)', short: 'Germanic', color: '#e3a008', blurb: 'The inherited core: the words of daily life, brought by Angles, Saxons and Jutes.' },
  { id: 'norse', label: 'Old Norse', short: 'Norse', color: '#0ea5e9', blurb: 'Viking settlers gave English sky, egg, they and law.' },
  { id: 'latin', label: 'Latin', short: 'Latin', color: '#e11d48', blurb: 'Church, scholarship and science: the language of learning for a thousand years.' },
  { id: 'french', label: 'French', short: 'French', color: '#9333ea', blurb: 'After 1066 French became the language of power, law, fashion and food.' },
  { id: 'greek', label: 'Greek', short: 'Greek', color: '#2563eb', blurb: 'Philosophy, medicine and nearly every -ology.' },
  { id: 'dutch', label: 'Dutch & German', short: 'Dutch/German', color: '#f97316', blurb: 'Sailors, traders and painters: yacht, boss, cookie, kindergarten.' },
  { id: 'celtic', label: 'Celtic', short: 'Celtic', color: '#16a34a', blurb: 'Few words but lovely ones: whisky, slogan, clan, bard.' },
  { id: 'romance', label: 'Italian, Spanish & Portuguese', short: 'Romance', color: '#db2777', blurb: 'Music, art and the New World: piano, canyon, mosquito.' },
  { id: 'semitic', label: 'Arabic, Hebrew & Near East', short: 'Arabic/Hebrew', color: '#0d9488', blurb: 'Algebra, coffee, sugar and amen.' },
  { id: 'asia', label: 'Asian languages', short: 'Asian', color: '#c2410c', blurb: 'Persian, Sanskrit, Hindi, Malay, Chinese, Japanese: shampoo, ketchup, tycoon.' },
  { id: 'world', label: 'Rest of the world', short: 'World', color: '#65a30d', blurb: 'The Americas, Africa, Oceania and Slavic lands: chocolate, kangaroo, robot.' },
  { id: 'english', label: 'Made in English', short: 'Coined', color: '#6366f1', blurb: 'Compounds, blends and inventions: blog, selfie, smog, nerd.' },
];

const ZH: Record<StreamId, Pick<StreamInfo, 'label' | 'short' | 'blurb'>> = {
  ancient: { label: '原始印歐語及更早', short: '遠古', blurb: '有文字以前的母語，今人推擬重建。' },
  native: { label: '古英語（日耳曼）', short: '日耳曼', blurb: '承繼而來的根基：Angles、Saxons、Jutes 帶來的日常詞彙。' },
  norse: { label: '古諾斯語', short: '諾斯', blurb: '維京移民留給英語 sky、egg、they 與 law。' },
  latin: { label: '拉丁文', short: '拉丁', blurb: '教會、學術與科學：千年來的知識語言。' },
  french: { label: '法語', short: '法語', blurb: '1066 年後，法語成了權力、法律、時尚與飲食的語言。' },
  greek: { label: '希臘語', short: '希臘', blurb: '哲學、醫學，以及幾乎所有的 -ology。' },
  dutch: { label: '荷蘭語與德語', short: '荷／德', blurb: '水手、商人與畫家：yacht、boss、cookie、kindergarten。' },
  celtic: { label: '凱爾特語', short: '凱爾特', blurb: '字不多，卻很動人：whisky、slogan、clan、bard。' },
  romance: { label: '義大利語、西班牙語、葡萄牙語', short: '羅曼', blurb: '音樂、藝術與新大陸：piano、canyon、mosquito。' },
  semitic: { label: '阿拉伯語、希伯來語與近東', short: '阿／希', blurb: 'algebra、coffee、sugar 與 amen。' },
  asia: { label: '亞洲語言', short: '亞洲', blurb: '波斯語、梵語、印地語、馬來語、漢語、日語：shampoo、ketchup、tycoon。' },
  world: { label: '世界其他地區', short: '世界', blurb: '美洲、非洲、大洋洲與斯拉夫諸地：chocolate、kangaroo、robot。' },
  english: { label: '英語自造', short: '自造', blurb: '複合、混成與發明：blog、selfie、smog、nerd。' },
};

export const STREAMS: StreamInfo[] = STREAMS_EN.map((s) => ({ ...s, labelEn: s.label, ...(isZh ? ZH[s.id] : {}) }));

export const STREAM: Record<StreamId, StreamInfo> = Object.fromEntries(STREAMS.map((s) => [s.id, s])) as Record<StreamId, StreamInfo>;
