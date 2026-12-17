/** A row of figures read in one glance: value over label. A missing value shows a skeleton. */
import { Skeleton } from './Skeleton'

export default function StatStrip({ items }) {
  return (
    <dl className="stat-strip">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dd>{value ?? <Skeleton className="h-6 w-10" />}</dd>
          <dt>{label}</dt>
        </div>
      ))}
    </dl>
  )
}
