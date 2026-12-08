/**
 * Chinese / English switching. The locale is fixed at startup and changing it reloads the page,
 * so `tr()` is safe anywhere: components, canvas code and module-level constants alike.
 * Dataset text is translated separately, by the overlays in /data/zh (see data/localize.ts).
 */
export type Locale = 'zh' | 'en';

const KEY = 'etymon-locale';

function read(): Locale {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export const locale: Locale = read();
export const isZh = locale === 'zh';

export const tr = (en: string, zh: string): string => (isZh ? zh : en);

export function setLocale(next: Locale) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    return; // storage blocked: a reload would only come back in the same language
  }
  location.reload();
}

// Parts of speech and tags double as logic keys in the data, so they are translated on display.
const POS: Record<string, string> = {
  noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', pronoun: '代名詞', preposition: '介系詞',
  conjunction: '連接詞', interjection: '感嘆詞', determiner: '限定詞', numeral: '數詞', phrase: '片語',
  prefix: '字首', suffix: '字尾', article: '冠詞', particle: '助詞', 'proper noun': '專有名詞',
  proverb: '諺語', idiom: '慣用語', contraction: '縮寫形', symbol: '符號', letter: '字母', infix: '中綴',
  participle: '分詞', 'verb form': '動詞變化形', 'noun form': '名詞變化形', 'prepositional phrase': '介詞片語',
};

const TAGS: Record<string, string> = {
  food: '飲食', animals: '動物', 'meaning-shift': '詞義轉變', time: '時間', feelings: '情感', places: '地方',
  people: '人物', sea: '海洋', art: '藝術', music: '音樂', war: '戰爭', trade: '貿易', money: '金錢',
  technology: '科技', law: '法律', power: '權力', math: '數學', core: '基本詞彙', numbers: '數字', colors: '顏色',
  medicine: '醫學', home: '居家', clothing: '服飾', family: '家庭', body: '身體', education: '教育',
  nature: '自然', religion: '宗教', science: '科學', weather: '天氣', vikings: '維京', work: '工作',
  mythology: '神話', philosophy: '哲學', empire: '帝國', shakespeare: 'Shakespeare', slang: '俚語',
  portmanteau: '混成詞', eponym: '人名成詞', acronym: '首字母縮略詞', internet: '網路', days: '星期',
  insults: '罵人話', astronomy: '天文',
};

export const posLabel = (pos: string): string => (isZh ? (POS[pos.toLowerCase()] ?? pos) : pos);
export const tagLabel = (tag: string): string => (isZh ? (TAGS[tag] ?? tag) : tag);
