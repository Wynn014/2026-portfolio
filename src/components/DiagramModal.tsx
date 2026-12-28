import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Diagram } from '../data/diagrams'
import { useIsMobile } from '../hooks/useIsMobile'
import { ArchitectureDiagram } from './ArchitectureDiagram'

type DiagramModalProps = {
  title: string
  diagram: Diagram
  onClose: () => void
}

export function DiagramModal({ title, diagram, onClose }: DiagramModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const mobile = useIsMobile()

  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus.current?.focus()
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      // Keep keyboard focus inside the dialog (Close is its only control).
      if (event.key === 'Tab') {
        event.preventDefault()
        closeRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="cert-lightbox diagram-modal" role="presentation" onClick={onClose}>
      <div
        className="cert-lightbox-panel diagram-panel glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="diagram-modal-title"
        aria-describedby="diagram-modal-caption"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cert-lightbox-top">
          <div className="diagram-head">
            <p className="kicker">Architecture</p>
            <h3 id="diagram-modal-title">{title}</h3>
          </div>
          <button ref={closeRef} type="button" className="cert-lightbox-close" onClick={onClose} aria-label={`Close ${title} diagram`}>
            Close
          </button>
        </div>
        <p id="diagram-modal-caption" className="diagram-caption">
          {diagram.caption}
        </p>
        <div className="diagram-wrap">
          <ArchitectureDiagram diagram={diagram} title={title} vertical={mobile} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
