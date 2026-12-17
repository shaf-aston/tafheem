/** A labelled tick box. */
export default function Toggle({ checked, onChange, disabled, children }) {
  return (
    <label className="flex items-center gap-2 type-small text-[var(--text-dim)]">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  )
}
