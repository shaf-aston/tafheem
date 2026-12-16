/**
 * This page's notes, top to bottom, beside the open book; and the book's notes
 * saved to a file or loaded from one (lib/reader/notes.js owns the file's shape).
 */
import { useRef, useState } from 'react'

import { exportNotes, importNotes } from '../../lib/reader/notes'

import SmallButton from '../ui/buttons/SmallButton'
import FilePick from '../ui/inputs/FilePick'

export default function NotesRail({ name, page, notes, onNotes }) {
  const pick = useRef(null)
  const [error, setError] = useState('')
  const here = notes.filter((n) => n.page === page).sort((a, b) => a.y - b.y)
  const edit = (id, changes) => onNotes(notes.map((n) => (n.id === id ? { ...n, ...changes } : n)))

  const save = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([exportNotes(name, notes)], { type: 'application/json' }))
    link.download = `${name.replace(/\.pdf$/i, '')} notes.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const load = async (file) => {
    try {
      onNotes(importNotes(notes, await file.text(), name))
      setError('')
    } catch {
      setError(`${file.name} is not a notes file for this book.`)
    }
  }

  return (
    <section aria-label="Notes" className="space-y-3">
      {here.length === 0 && <p className="type-small text-[var(--text-faint)]">Tap a line on the page to highlight it and write a note.</p>}
      {here.map((n) => (
        <div key={n.id} className="flex items-start gap-2">
          <textarea
            value={n.text}
            autoFocus={!n.text}
            rows={2}
            placeholder="Your note"
            aria-label={`Note ${Math.round(n.y * 100)}% down page ${page}`}
            onChange={(event) => edit(n.id, { text: event.target.value })}
            onBlur={() => n.text.trim() || onNotes(notes.filter((m) => m.id !== n.id))}
            className="flex-1 min-w-0 type-body px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-transparent text-[var(--text)]"
          />
          <SmallButton onClick={() => onNotes(notes.filter((m) => m.id !== n.id))}>Remove</SmallButton>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {notes.length > 0 && <SmallButton onClick={save}>Save notes to a file</SmallButton>}
        <SmallButton onClick={() => pick.current?.()}>Load notes from a file</SmallButton>
        <FilePick pick={pick} accept="application/json,.json" onPicked={load} />
      </div>
      {error && <p role="alert" className="type-body text-[var(--text-dim)]">{error}</p>}
    </section>
  )
}
