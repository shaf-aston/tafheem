/**
 * Everything the reader saved, in one list grouped by Arabic root.
 *
 * Merges the three stores (saved words, starred hadith, kept Daleel passages).
 * An item carries a root only when one was known at save time; the rest go under
 * NO_ROOT, never under a guessed one. An item saved twice appears once.
 */
export const NO_ROOT = 'No root'

/**
 * `{ [root]: [{ kind: 'word' | 'hadith' | 'passage', id, root, item }] }`, in the order given.
 * `hadithKey` is the hadith store's own id rule, passed in so lib never reaches up into components.
 */
export function savedByRoot({ words = [], hadith = [], passages = [], hadithKey }) {
  const groups = {}
  const seen = new Set()
  const add = (kind, id, item) => {
    const mark = `${kind}:${id}`
    if (seen.has(mark)) return
    seen.add(mark)
    const root = (item.root ?? '').trim() || NO_ROOT
    ;(groups[root] ??= []).push({ kind, id, root, item })
  }
  words.forEach((w) => add('word', w.key, w))
  hadith.forEach((h) => add('hadith', hadithKey(h), h))
  passages.forEach((p) => add('passage', p.id, p))
  return groups
}
