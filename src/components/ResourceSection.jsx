import { useId } from 'react'

// Shows loading, empty or data, plus an error with a retry button.
export function ResourceSection({ title, resource, emptyText, children }) {
  const headingId = useId()
  const { data, error, refresh } = resource

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>

      {error && (
        <div role="alert" className="error">
          <p>
            Could not load this list. {error}
            {data && ' The list below may be out of date.'}
          </p>
          <button type="button" className="secondary" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      {!data && !error && <p role="status">Loading…</p>}
      {data?.length === 0 && <p>{emptyText}</p>}
      {data?.length > 0 && <div className="table-scroll">{children}</div>}
    </section>
  )
}
