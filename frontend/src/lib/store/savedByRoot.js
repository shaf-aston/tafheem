/**
 * Saved words grouped by Arabic root (lib/quiz/savedWords). A word carries a root
 * only when one was known at save time; the rest go under NO_ROOT, never a guess.
 */
export const NO_ROOT = 'No root'

/** `{ [root]: [word] }`, in saved order; a word saved twice appears once. */
export function savedByRoot(words) {
  const groups = {}
  const seen = new Set()
  for (const word of words) {
    if (seen.has(word.lemma)) continue
    seen.add(word.lemma)
    ;(groups[word.root?.trim() || NO_ROOT] ??= []).push(word)
  }
  return groups
}
