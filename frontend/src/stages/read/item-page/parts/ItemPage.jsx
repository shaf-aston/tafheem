/**
 * One Item drawn as a page: the title with its cover, the main action, what
 * it opens into, its parts, and what comes next. The shape is in ../index.js.
 * Look: styles/itemPage.css. Words of the frame: ../config.json.
 */
import ArabicText from '../../../../components/ui/text/ArabicText'
import CloseButton from '../../../../components/ui/buttons/CloseButton'
import config from '../config.json'

export default function ItemPage({ item, accent, onOpen, onClose }) {
  const { title, facts, start, gets, parts, next } = item
  return (
    <article className="item-page rise-in" style={{ '--c': accent }} aria-labelledby={`${item.id}-title`}>
      <header className="item-hero">
        <div className="item-cover" aria-hidden="true">
          <ArabicText size="lg">{title.ar}</ArabicText>
        </div>
        <div className="item-head">
          <h2 id={`${item.id}-title`} className="item-title">{title.en}</h2>
          <ArabicText as="p" size="base" className="text-[var(--c)]">{title.ar}</ArabicText>
          {facts.length > 0 && (
            <ul className="item-facts">
              {facts.map((fact) => (
                <li key={fact.label}><b className="tabular-nums">{fact.value}</b>{fact.label}</li>
              ))}
            </ul>
          )}
          <button type="button" className="item-start press" onClick={() => onOpen(start.open)}>
            {start.label} <span aria-hidden="true">→</span>
          </button>
        </div>
        {onClose && <CloseButton className="item-close" aria-label={config.back} onClick={onClose} />}
      </header>

      {gets.length > 0 && (
        <section className="item-card" aria-label={config['gets-heading']}>
          <h3 className="eyebrow">{config['gets-heading']}</h3>
          <div className="item-gets">
            {gets.map((get) => (
              <button key={get.id} type="button" className="item-get press" onClick={() => onOpen(get.open)}>
                <span className="item-tick" aria-hidden="true">✓</span>
                <span>{get.label}<small>{get.say}</small></span>
              </button>
            ))}
          </div>
        </section>
      )}

      {parts.list.length > 0 && (
        <section className="item-card" aria-label={parts.label}>
          <h3 className="eyebrow">{parts.label}</h3>
          <ol className="item-parts">
            {parts.list.map((part) => (
              <li key={part.id}>
                <button type="button" className="item-part press" data-done={part.done || undefined}
                  aria-label={part.name ?? part.label} onClick={() => onOpen(part.open)}>
                  <span className="tabular-nums">{part.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {next.length > 0 && (
        <section className="item-card" aria-label={config['next-heading']}>
          <h3 className="eyebrow">{config['next-heading']}</h3>
          <div className="item-next">
            {next.map((n) => (
              <button key={n.id} type="button" className="item-next-one press" onClick={() => onOpen(n.open)}>
                <span className="min-w-0">{n.title.en}<small>{n.say}</small></span>
                <ArabicText size="sm" className="text-[var(--c)]">{n.title.ar}</ArabicText>
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
