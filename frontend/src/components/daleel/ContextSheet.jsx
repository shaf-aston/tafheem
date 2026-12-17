/**
 * A quotation read where it stands: the passages before and after it in the
 * same book, in the book's order, the chosen one boxed and the rest quieter.
 *
 * A line lifted out of a chapter can say the opposite of the chapter, so the
 * view exists to let a reader check that before citing it. Neighbours never
 * cross into another book (search.around); the citation sits at the foot with
 * a copy button.
 */
import { useQuery } from '@tanstack/react-query'

import { daleelAroundQuery } from '../../api'
import BottomSheet from '../ui/BottomSheet'
import CloseButton from '../ui/CloseButton'
import CopyButton from '../ui/CopyButton'
import ErrorAlert from '../ui/ErrorAlert'
import { AnalyzerSkeleton } from '../ui/Skeleton'
import PassageText from './PassageText'
import { citeOf } from './cite'
import StatusNote from '../ui/StatusNote'

const same = (a, b) => a.id === b.id && a.locator === b.locator && a.book === b.book

export default function ContextSheet({ hit, query, accent, onClose }) {
  const { data: passages, isPending, isError, error, refetch } = useQuery(daleelAroundQuery(hit.id))
  const title = hit.book || hit.source?.label || 'In context'

  return (
    <BottomSheet label={`${title}, in context`} onClose={onClose} className="max-h-[var(--sheet-tall)] flex flex-col">
      <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <h2 className="type-ui font-semibold text-[var(--text)]">{title}</h2>
        <CloseButton onClick={onClose} className="shrink-0" />
      </header>

      <div className="overflow-y-auto px-5 pb-4 space-y-4">
        {isPending && <AnalyzerSkeleton />}
        {isError && <ErrorAlert title="Could not open the book here" error={error} onRetry={refetch} />}
        {/* A passage saved before the index was rebuilt can have a new number;
            its neighbours would then be another passage's, so say so instead. */}
        {passages && !passages.some((p) => same(p, hit)) && (
          <StatusNote>This book has changed since the passage was saved. Search for it again to read it in context.</StatusNote>
        )}
        {passages?.some((p) => same(p, hit)) && passages.map((p) => {
          const chosen = same(p, hit)
          return (
            <article
              key={p.id}
              aria-current={chosen || undefined}
              style={{ '--c': accent }}
              className={chosen
                ? 'rounded-[var(--radius-md)] border border-[var(--c)] p-4 space-y-2'
                : 'px-4 space-y-2 opacity-60'}
            >
              {p.arabic && <PassageText text={p.arabic} query={chosen ? query : ''} accent={accent} arabic />}
              {p.english && <PassageText text={p.english} query={chosen ? query : ''} accent={accent} />}
              <p className="type-small text-[var(--text-faint)] font-mono">{p.locator}</p>
            </article>
          )
        })}
      </div>

      <footer className="flex items-center justify-between gap-3 px-5 py-3 border-t border-[var(--border)]">
        <span className="type-small text-[var(--text-faint)]">{citeOf(hit)}</span>
        <CopyButton text={citeOf(hit)} label="Copy citation" small />
      </footer>
    </BottomSheet>
  )
}
