import { steps } from '../data/sections'
import { stepOf, useTab } from '../hooks/useTab'

/** Previous and Next at the end of every page. */
export function PageSteps() {
  const here = stepOf(useTab())
  const before = steps[here - 1]
  const after = steps[here + 1]
  return (
    <nav className="page-steps" aria-label="Previous and next page">
      {before ? (
        <a className="step-back" href={`#${before.path}`}>
          <span aria-hidden="true">←</span> {before.name}
        </a>
      ) : null}
      {after ? (
        <a className="step-next" href={`#${after.path}`}>
          <small>Next</small>
          <b>{after.name}</b>
          <span aria-hidden="true">→</span>
        </a>
      ) : null}
    </nav>
  )
}
