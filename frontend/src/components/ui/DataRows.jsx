/**
 * Rows whose cells line up in columns across every row (module records,
 * rankings). `rows` are { key, cells, mine }; the first cell takes the spare
 * width, `mine` is your own row, picked out.
 */
export default function DataRows({ rows, as: Tag = 'ul' }) {
  const columns = rows[0]?.cells.length ?? 1
  return (
    <Tag className="data-rows" style={{ '--data-cols': columns - 1 }}>
      {rows.map(({ key, cells, mine }) => (
        <li key={key} className={mine ? 'data-row-mine' : undefined}>
          {cells.map((cell, i) => <span key={i} dir={i === 0 ? 'auto' : undefined}>{cell}</span>)}
        </li>
      ))}
    </Tag>
  )
}
