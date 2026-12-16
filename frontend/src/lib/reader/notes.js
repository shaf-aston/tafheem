/**
 * Highlights and side notes on a book's pages.
 *
 * A note is { id, page, y, text }: `y` is where the tap landed, as a share of the
 * page's height (0 top, 1 bottom), so it marks the same band at any zoom and on
 * scanned pages with no text layer. All books' notes are one saved value
 * (lib/store/stored.js), so an account's notes follow it to other devices.
 * A file of them is { book, notes } and imports only into the book it names.
 */
export const NOTES_KEY = 'reader.notes'

const isNote = (n) =>
  n && typeof n.id === 'string' && Number.isInteger(n.page) && n.page >= 1 &&
  typeof n.y === 'number' && n.y >= 0 && n.y <= 1 && typeof n.text === 'string'

/** A new note on `page` at height share `y`. */
export const newNote = (page, y) => ({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, page, y, text: '' })

/** The file text for one book's notes. */
export const exportNotes = (book, notes) => JSON.stringify({ book, notes }, null, 1)

/**
 * The book's notes with a file's added. A note already held (same id) keeps the
 * file's text; anything that is not a note is refused and the whole file with it.
 */
export function importNotes(held, text, book) {
  const file = JSON.parse(text)
  if (file?.book !== book) throw new Error('notes of another book')
  if (!Array.isArray(file?.notes) || !file.notes.every(isNote)) throw new Error('not a notes file')
  const byId = new Map(held.map((n) => [n.id, n]))
  file.notes.forEach((n) => byId.set(n.id, { id: n.id, page: n.page, y: n.y, text: n.text }))
  return [...byId.values()]
}
