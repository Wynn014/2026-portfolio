import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Cert } from '../data/certs'

type CertLightboxProps = {
  certs: Cert[]
  index: number
  onClose: () => void
  onIndex: (index: number) => void
}

export function CertLightbox({ certs, index, onClose, onIndex }: CertLightboxProps) {
  const cert = certs[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)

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
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onIndex((index + 1) % certs.length)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onIndex((index - 1 + certs.length) % certs.length)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [certs.length, index, onClose, onIndex])

  if (!cert) return null

  return createPortal(
    <div className="cert-lightbox" role="presentation" onClick={onClose}>
      <div
        className="cert-lightbox-panel glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-lightbox-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cert-lightbox-top">
          <p className="cert-lightbox-count">
            {index + 1} / {certs.length}
          </p>
          <button ref={closeRef} type="button" className="cert-lightbox-close" onClick={onClose} aria-label="Close certificate">
            Close
          </button>
        </div>
        <div className="cert-lightbox-image-wrap">
          <img src={`${import.meta.env.BASE_URL}certs/${cert.file}`} alt={cert.title} />
        </div>
        <div className="cert-lightbox-meta">
          <h3 id="cert-lightbox-title">{cert.title}</h3>
          <p>
            {cert.issuer} · {cert.date}
          </p>
        </div>
        <div className="cert-lightbox-nav">
          <button type="button" onClick={() => onIndex((index - 1 + certs.length) % certs.length)}>
            Previous
          </button>
          <button type="button" onClick={() => onIndex((index + 1) % certs.length)}>
            Next
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
