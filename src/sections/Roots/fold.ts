import type { FNode } from './tree.ts';

/** Families this small are drawn whole. */
const WHOLE = 24;
/** Rows a big family gets before the reader opens anything: about one screen. */
const ROWS = 20;

/** Which words a folded branch shows first. */
const rank = (a: FNode, b: FNode) =>
  Number(!!b.word!.featured) - Number(!!a.word!.featured) || a.word!.word.length - b.word!.word.length || (a.word!.first ?? 0) - (b.word!.first ?? 0);

/**
 * A big family with parts of its branches behind "+N" rows. The room goes to whichever branch is
 * hiding the most, so small branches may show only their language. A node in `open` shows all of
 * its own words and sub-branches, plus a row (`more: 0`) that folds it again.
 */
export function fold(tree: FNode, open: ReadonlySet<string>, rows = ROWS): FNode {
  if (tree.leaves <= WHOLE) return tree;

  // Every node on screen, with the children it is still holding back (first to be shown first).
  const hidden = new Map<FNode, FNode[]>();
  let used = 0;
  const hiding = (n: FNode) => hidden.get(n)!.reduce((s, c) => s + c.leaves, 0);
  const reveal = (n: FNode, child: FNode) => {
    const list = hidden.get(n)!;
    list.splice(list.indexOf(child), 1);
    if (!list.length) used--; // its "+N" row goes
    if (child.word) used++;
    else add(child);
    // A lone hidden child costs no more room than the "+N" standing for it.
    if (list.length === 1) reveal(n, list[0]);
  };
  const add = (n: FNode) => {
    const words = n.children.filter((c) => c.word).sort(rank);
    const branches = n.children.filter((c) => !c.word).sort((a, b) => b.leaves - a.leaves);
    hidden.set(n, [...words.slice(0, 1), ...branches, ...words.slice(1)]);
    used++;
    if (hidden.get(n)!.length === 1) reveal(n, hidden.get(n)![0]);
  };

  add(tree);
  for (const branch of tree.children) if (!branch.word && hidden.get(tree)!.includes(branch)) reveal(tree, branch);
  // Every main branch shows at least one word, taken from where most of it went (*steh₂- has to
  // show "stand", not only the Germanic stragglers), however small it is beside its neighbours.
  const held = (n: FNode) => hidden.get(n)!;
  for (const branch of tree.children) {
    if (branch.word) continue;
    let n = branch;
    while (!n.children.some((c) => c.word)) {
      const largest = n.children.reduce((a, c) => (c.leaves > a.leaves ? c : a));
      if (held(n).includes(largest)) reveal(n, largest);
      n = largest;
    }
    if (n.children.every((c) => !c.word || held(n).includes(c))) reveal(n, held(n).find((c) => c.word)!);
  }
  while (used < rows) {
    let most: FNode | undefined;
    for (const [n, list] of hidden) if (list.length && (!most || hiding(n) > hiding(most))) most = n;
    if (!most) break;
    reveal(most, hidden.get(most)![0]);
  }

  const build = (n: FNode): FNode => {
    const opened = open.has(n.key) && hidden.get(n)!.length > 0;
    if (opened) for (const child of [...hidden.get(n)!]) if (hidden.get(n)!.includes(child)) reveal(n, child);
    const back = new Set(held(n));
    const children = n.children.filter((c) => !back.has(c)).map((c) => (c.word ? c : build(c)));
    const count = hiding(n);
    if (count || opened) children.push({ key: `${n.key}>more`, lang: n.lang, forms: [], children: [], leaves: count, more: count, of: n.key });
    return { ...n, children };
  };
  return build(tree);
}
