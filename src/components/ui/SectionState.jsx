export default function SectionState({ loading, error, empty, emptyLabel, children }) {
  if (loading) {
    return <p className="mt-8 text-ink-soft">Loading…</p>
  }

  if (error) {
    return (
      <p role="alert" className="mt-8 text-terracotta-deep">
        Unable to load this section: {error.message}
      </p>
    )
  }

  if (empty) {
    return <p className="mt-8 text-ink-soft">{emptyLabel}</p>
  }

  return children
}
