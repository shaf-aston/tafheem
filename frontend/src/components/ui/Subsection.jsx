/** A small gold heading over a block inside a sheet, with its own action on the same line. */
export default function Subsection({ title, action = null, className = '', children }) {
  return (
    <section className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-3 min-h-8">
        <h3 className="eyebrow">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}
