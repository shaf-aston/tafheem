/**
 * A ranking by words learnt, the global one or one circle's: your row stands
 * out, and is added below when you are not among the rows shown. `limit` keeps the
 * top few only. Only the measure shows: answers count one module here but
 * every module in the profile, so showing both would disagree.
 */
import DataRows from '../ui/DataRows'
import ErrorAlert from '../ui/ErrorAlert'
import { Skeleton } from '../ui/Skeleton'
import Subsection from '../ui/Subsection'

export default function Ranking({ board, name, title, limit, children }) {
  if (board.isPending) return <Skeleton className="h-24 w-full" />
  if (board.isError) return <ErrorAlert inline title="Could not load the ranking." onRetry={() => board.refetch()} />
  const { you } = board.data
  const top = board.data.rows.slice(0, limit)
  const shown = you && !top.some((row) => row.name === name) ? [...top, you] : top
  const rows = shown.map((row) => {
    const mine = row.name === name
    return { key: row.name, mine, cells: [`${row.rank} · ${mine ? `${row.name} (you)` : row.name}`, `${row.learnt} learnt`] }
  })
  return <Subsection title={title}><DataRows as="ol" rows={rows} />{children}</Subsection>
}
