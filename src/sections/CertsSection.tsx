import { useCallback, useMemo, useState } from 'react'
import { CertLightbox } from '../components/CertLightbox'
import { certCategories, certs, featuredCerts, type CertCategory } from '../data/certs'

type Filter = 'all' | CertCategory

export function CertsSection() {
  const [filter, setFilter] = useState<Filter>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const visibleCerts = useMemo(
    () => (filter === 'all' ? certs : certs.filter((cert) => cert.category === filter)),
    [filter],
  )
  const visibleGroups = useMemo(
    () => certCategories.filter((category) => filter === 'all' || category === filter),
    [filter],
  )

  const closeLightbox = useCallback(() => setOpenIndex(null), [])
  const changeIndex = useCallback((index: number) => setOpenIndex(index), [])

  const openFeaturedCert = useCallback((file: string) => {
    const index = certs.findIndex((cert) => cert.file === file)
    if (index < 0) return
    setFilter('all')
    setOpenIndex(index)
  }, [])

  return (
    <section id="certs" className="profile-section">
      <p className="kicker">2026 Certs</p>
      <div className="certs-head">
        <h2 className="section-title">Learning log</h2>
        <span>{certs.length} certificates</span>
      </div>

      <p className="section-label">Featured</p>
      <div className="cert-list featured-certs">
        {featuredCerts.map((cert) => {
          const file = cert.file
          if (file) {
            return (
              <button
                type="button"
                className="cert-row"
                key={cert.title}
                onClick={() => openFeaturedCert(file)}
              >
                <span className="cert-copy">
                  <strong>{cert.title}</strong>
                  <span className="cert-issuer">{cert.issuer}</span>
                  <span className="cert-date">{cert.date}</span>
                </span>
                <span className="cert-view">View</span>
              </button>
            )
          }

          return (
            <div className="cert-row is-static" key={cert.title}>
              <span className="cert-copy">
                <strong>{cert.title}</strong>
                <span className="cert-issuer">{cert.issuer}</span>
                <span className="cert-date">{cert.date}</span>
              </span>
              {cert.status ? <span className="mode Pending">{cert.status}</span> : null}
            </div>
          )
        })}
      </div>

      <div className="pills" style={{ marginBottom: 12, marginTop: 16 }}>
        <button
          type="button"
          className={`filter-pill${filter === 'all' ? ' is-on' : ''}`}
          onClick={() => {
            setFilter('all')
            setOpenIndex(null)
          }}
        >
          All
        </button>
        {certCategories.map((category) => (
          <button
            type="button"
            key={category}
            className={`filter-pill${filter === category ? ' is-on' : ''}`}
            onClick={() => {
              setFilter(category)
              setOpenIndex(null)
            }}
          >
            {category}
          </button>
        ))}
      </div>
      {visibleGroups.map((category) => {
        const items = visibleCerts.filter((cert) => cert.category === category)
        return (
          <div key={category}>
            <div className="group-head">
              <h3>{category}</h3>
              <span>{items.length}</span>
            </div>
            <div className="cert-list">
              {items.map((cert) => {
                const index = visibleCerts.findIndex((item) => item.file === cert.file)
                return (
                  <button
                    type="button"
                    className="cert-row"
                    key={cert.file}
                    onClick={() => setOpenIndex(index)}
                  >
                    <span className="cert-copy">
                      <strong>{cert.title}</strong>
                      <span className="cert-issuer">{cert.issuer}</span>
                      <span className="cert-date">{cert.date}</span>
                    </span>
                    <span className="cert-view">View</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
      {openIndex !== null ? (
        <CertLightbox certs={visibleCerts} index={openIndex} onClose={closeLightbox} onIndex={changeIndex} />
      ) : null}
    </section>
  )
}
