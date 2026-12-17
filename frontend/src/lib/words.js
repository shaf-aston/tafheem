/** "1 answer", "25 answers": the count and its noun, written once. */
export const count = (n, noun) => `${n} ${n === 1 ? noun : `${noun}s`}`

/** A day as "11 Oct", short enough for a column. */
export const shortDay = (when) => new Date(when).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
