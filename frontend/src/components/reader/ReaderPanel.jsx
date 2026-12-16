/**
 * Reader: open a book of your own and read it page by page.
 *
 * Books stay on this device (lib/reader/library.js keeps them, pdfSource.js
 * draws them); nothing is sent. The library reopens each at the page it was
 * left on, with its highlights and notes. Next steps: docs/plans/2026-11-27-reader-tab.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react'

import { accentOf } from '../../lib/nav/tabs'
import { openPdf } from '../../lib/reader/pdfSource'
import { NOTES_KEY } from '../../lib/reader/notes'
import { useSavedState } from '../../lib/store/stored'
import { addBook, listBooks, removeBook, updateBook } from '../../lib/reader/library'

import SectionHeader from '../ui/display/SectionHeader'
import PrimaryButton from '../ui/buttons/PrimaryButton'
import SmallButton from '../ui/buttons/SmallButton'
import FilePick from '../ui/inputs/FilePick'
import EmptyState from '../ui/feedback/EmptyState'
import BookView from './BookView'
import Library from './Library'

export default function ReaderPanel() {
  const [books, setBooks] = useState(null) // null while the library loads
  const [open, setOpen] = useState(null) // { book, name, id, start }
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(false)
  const pick = useRef(null)
  const [allNotes, setAllNotes] = useSavedState(NOTES_KEY, {})

  const reload = () => listBooks().then(setBooks, () => setBooks([]))
  useEffect(() => { reload() }, [])
  useEffect(() => () => open?.book.close(), [open])

  /** Open a book from the library, or a file just picked (which joins the library). */
  const read = async (from, kept) => {
    setOpening(true)
    setError('')
    try {
      const book = kept ?? await addBook(from)
      if (kept) updateBook(kept.id, { opened: Date.now() })
      setOpen({ book: await openPdf(book.file), name: book.name, id: book.id, start: book.page })
    } catch {
      setError(`${(kept ?? from).name} could not be opened as a PDF.`)
    } finally {
      setOpening(false)
      reload()
    }
  }

  const onNotes = useCallback((notes) => setAllNotes((all) => ({ ...all, [open.id]: notes })), [open, setAllNotes])
  const onPage = useCallback((page) => open && updateBook(open.id, { page }), [open])

  return (
    <div className="panel space-y-5">
      <SectionHeader tab="reader" />
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs">
          <PrimaryButton accent={accentOf('reader')} loading={opening} onClick={() => pick.current?.()}>
            Open a PDF
          </PrimaryButton>
        </div>
        {open && <SmallButton onClick={() => { setOpen(null); reload() }}>Your books</SmallButton>}
        <FilePick pick={pick} accept="application/pdf,.pdf" onPicked={(file) => read(file)} />
      </div>
      {error && <p role="alert" className="type-body text-[var(--text-dim)]">{error}</p>}
      {open && <BookView key={open.id + open.start} book={open.book} name={open.name} start={open.start} accent={accentOf('reader')} onPage={onPage} notes={allNotes[open.id] ?? []} onNotes={onNotes} />}
      {!open && books?.length > 0 && (
        <Library books={books} onOpen={(book) => read(null, book)} onRemove={(book) => { setAllNotes(({ [book.id]: _gone, ...rest }) => rest); removeBook(book.id).then(reload) }} />
      )}
      {!open && books?.length === 0 && (
        <EmptyState detail="It stays on this device and is never uploaded.">Open a PDF to read it here.</EmptyState>
      )}
    </div>
  )
}
