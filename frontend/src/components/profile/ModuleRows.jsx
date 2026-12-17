/** One row per module someone answered in, the most used first: words learnt, answers given, the last day. */
import { labelOf } from '../../lib/moduleTab'
import { count, shortDay } from '../../lib/words'

import DataRows from '../ui/DataRows'
import ErrorAlert from '../ui/ErrorAlert'
import { Skeleton } from '../ui/Skeleton'
import Subsection from '../ui/Subsection'

export default function ModuleRows({ overview }) {
  if (overview.isPending) return <Skeleton className="h-16 w-full" />
  if (overview.isError) return <ErrorAlert inline title="Could not load the modules." onRetry={() => overview.refetch()} />
  const { modules } = overview.data
  if (modules.length === 0) return <p className="type-small text-[var(--text-faint)]">No answers yet.</p>
  const rows = [...modules].sort((a, b) => b.attempts - a.attempts).map((row) => ({
    key: row.module,
    cells: [labelOf(row.module), `${row.learnt} learnt`, count(row.attempts, 'answer'), shortDay(row.lastAt)],
  }))
  return <Subsection title="Modules"><DataRows rows={rows} /></Subsection>
}
