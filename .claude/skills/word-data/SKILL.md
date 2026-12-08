---
name: word-data
description: Use when adding a word to the Etymon site, completing or fixing a word page's data (data/words, data/zh/words, data/roots, data/languages), or fact-checking an existing entry.
---

# Word data

Write the data for one English word so its page makes a reader curious about it.

## Ground rules

- **The page is for delight, not proof.** Absolute accuracy is unreachable; do not chase it.
- **Match the existing 797 words.** Their conventions win over a "better" method. The one exception is `story`, which follows the richer recipe in **Story**. Do not question or re-engineer them, and do not backfill old entries.
- **Spend little.** One good source per claim is enough. A blocked page: move on.
- **Tell uncertainty as story.** Write 「傳說」「流傳」「據說」 ("legend has it", "the story goes"). Never write 「未查證」「無法溯源」「尚未證實」, or any talk of verification, reliability or sources, into site data, pages or artifacts. A short mention in chat is fine.

Field shapes: `src/data/types.ts`. Rules enforced by build: `src/data/validate.ts`, `src/data/localize.ts`.

## 1. Look in the repo first

- Search `data/words/*.json` for the id. Existing entry: audit and complete it, do not add a second.
- Search `data/roots/*.json` for the word's ancestral root, and `data/words/*.json` for words sharing it, doublets, cognates and words named in your story.
- Search `data/languages/*.json` for every language code in your path.

A new word goes in the `data/words/*.json` file matching its origin's stream; its Chinese goes in the `data/zh/words/` file of the same name (where that name is split into `-1`, `-2`…, use the last).

## 2. Look it up

Wiktionary is on disk as JSON lines. Collect **every** word and ancestor form you need, then run this once for the whole batch:

```bash
file=../study-words/data-raw/wiktextract/en-entries.jsonl
words=(salary salarium salarie)
printf '"word": "%s"\n' "${words[@]}" |
  rg -N -F -f - "$file" |
  python3 -c '
import json, sys
want, seen = set(sys.argv[1:]), set()
for line in sys.stdin:
    e = json.loads(line)
    lang = e.get("lang_code") or "en"
    text = e.get("etymology_text")
    if not text and lang.endswith("-pro"):
        text = "meaning: " + "; ".join(g for s in e.get("senses", []) for g in s.get("glosses", []))
    key = (lang, e.get("word"), text)
    if e.get("word") in want and text and key not in seen:
        seen.add(key)
        print("##", lang, e.get("word"), e.get("pos"))
        print(text)
' "${words[@]}"
```

1. First run it on the small extract above (instant, only some English words).
2. For words still missing, and ancestors in other languages, run it again with `file=data-raw/wiktextract/raw-wiktextract-data.jsonl`. That file is 26 GB: never open, `cat` or Read it. A scan takes about a minute however many words it carries, so never scan once per word.
3. For one or two stray words, or when the files are absent, go online: `curl 'https://en.wiktionary.org/w/index.php?title=WORD&action=raw'`.

Search by page title: no macrons for Latin and Old English (`salarium`, not `salārium`), no asterisk for reconstructions (`twerḱ-`, language code `ine-pro`; take the exact spelling from the entry that cites it, e.g. the salt root is `sḗh₂l`). The chain in structured form is in each entry's `etymology_templates`.

Need more colour, consult only dictionaries for languages that are in the path:

| Language in path | Dictionary |
|---|---|
| French | `https://www.cnrtl.fr/etymologie/WORD` |
| Anglo-Norman | `https://anglo-norman.net/entry/WORD` |
| Latin, Greek | Logeion: `https://anastrophe.uchicago.edu/logeion-api/detail?w=WORD` (Lewis & Short, LSJ) |
| Old English | `https://bosworthtoller.com/search?q=WORD` |

## 3. Fill every field

| Field | Rule |
|---|---|
| `path` | Oldest first, ends with the English form. Follow the one thread that makes the best story, as deep as it goes; the other half of a compound need not appear (*Thursday* traces Thor back to the root for "thunder", not "day"). Give `meaning` where it differs from `gloss`, and on the oldest stage. A stage is a form the next one took its shape from; calques, cognates and influences go in `story` or `note`. |
| `year` | Every stage has one. Approximate and period placeholders are normal (`ine-pro` -4000, `gem-pro` -500). |
| `origin` | Immediate source language, and present in `path`. `en` for words formed in English. |
| `first` | Approximate year, as existing entries do. Sources differ: pick one. |
| `root` | Set if the chain reaches a root. Not in `data/roots`: add it there and in `data/zh/roots.json`. |
| `related` | Ids that exist in `data/words`, from the step 1 search: shared ancestry, doublets, or words your story names. Not merely the same theme. |
| `story` | The reason the page exists. Write it by the recipe in **Story** below. |
| `gloss`, `pos` | Today's main sense. |
| `usage` | Hand-estimated shape, as all existing words: about 6 `[year, 0–100]` points from `first` to 2020, own peak = 100. No Ngram or other measurement. |
| `tags` | Reuse existing tags. |
| `status`, `died`, `replacedBy` | Only for archaic or extinct words. |
| `featured` | Leave unset. |

New language code: add to `data/languages/*.json` (Wiktionary code, `stream`, `parent`, `region`) and `data/zh/languages.json`.

### Story

Before writing, jot down from memory three concrete things tied to this word: a person, a year, a place, a line from a book or play, an object, a custom, a rival word it beat, a familiar word hiding the same root. Keep the most surprising ones. This needs no extra fetching.

The story is 3–4 sentences (Chinese 120–170 characters, English 50–80 words) containing, in whatever order reads best:

1. **A picture** — what the oldest form literally showed.
2. **The turn** — how the sense moved, told as things people did.
3. **A scene** — something the reader can see: who, when, where, or a quoted line.
4. **A hook** — a word the reader already knows that carries the same origin or keeps the old sense alive.

Example (*salary*):

> 拉丁文 salārium 出自 sāl（「鹽」），是羅馬人領的津貼，也就是「鹽錢」。傳說士兵曾直接拿鹽當餉，所以稱職的人叫 “worth his salt”；另一種說法是這筆錢本來就是拿去買鹽的。如今鹽早已化開，只剩下每個月準時入帳的固定薪水。

## 4. Chinese overlay

In the matching `data/zh/words/*.json`, keyed by word id: `gloss`, `story`, and `stages` for every stage with `meaning` or `note`. Stage key is `lang|form` (`lang|form#2` on repeat). Traditional Chinese; language names in Chinese, word forms and proper names in original script.

## 5. Verify

```bash
npm run validate
```

Zero errors, and no warnings naming your word.

## 6. Reply

A few lines in chat: what was added or changed.
