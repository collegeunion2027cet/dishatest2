import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { site } from '../../shared/site.js'
import PixelScene from '../components/UI/PixelScene.jsx'
import Reveal from '../components/UI/Reveal.jsx'

export function AboutSection() {
  return (
    <section id="about" className="section wrap" aria-labelledby="about-title">
      <Reveal>
        <h2 id="about-title" className="pixel">
          About DISHA
        </h2>
        <p className="lead">
          DISHA is a festival at CET that brings competitions, performances and
          hands-on experiences together in one place.
        </p>
      </Reveal>
    </section>
  )
}

const shots = [
  { title: 'Main Stage', sprite: 'note', color: '#8b5cf6' },
  { title: 'Arena', sprite: 'gamepad', color: '#3478f6' },
  { title: 'Sports Ground', sprite: 'ball', color: '#A3E635' },
  { title: 'Art Corner', sprite: 'palette', color: '#FF7849' },
  { title: 'Tech Lab', sprite: 'chip', color: '#22D3EE' },
  { title: 'Winners', sprite: 'trophy', color: '#FFD447' },
]

export function Gallery() {
  const [open, setOpen] = useState(null)
  const dialog = useRef(null)
  useEffect(() => {
    if (open !== null) dialog.current?.showModal()
  }, [open])
  const shot = open === null ? null : shots[open]
  const art = (i) => {
    const s = shots[i]
    return s.src ? (
      <img src={s.src} alt={s.title} loading="lazy" />
    ) : (
      <PixelScene
        sprite={s.sprite}
        color={s.color}
        seed={i * 31 + 5}
        label={`${s.title} pixel illustration`}
      />
    )
  }

  return (
    <section
      id="gallery"
      className="section wrap"
      aria-labelledby="gallery-title"
    >
      <Reveal>
        <h2 id="gallery-title" className="pixel">
          Gallery
        </h2>
        <p className="lead">
          Festival photos will appear here. For now, a few pixel postcards.
        </p>
      </Reveal>
      <div className="gallery">
        {shots.map((s, i) => (
          <motion.button
            key={s.title}
            type="button"
            className="shot"
            onClick={() => setOpen(i)}
            aria-label={`Open ${s.title}`}
            initial={{ opacity: 0, rotateY: 90, y: 40 }}
            whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{
              type: 'spring',
              stiffness: 90,
              damping: 13,
              delay: (i % 3) * 0.12,
            }}
          >
            {art(i)}
            <span className="pixel">{s.title}</span>
          </motion.button>
        ))}
      </div>
      {shot && open !== null && (
        <dialog
          ref={dialog}
          className="lightbox panel"
          onClose={() => setOpen(null)}
          onClick={(e) =>
            e.target === e.currentTarget && dialog.current?.close()
          }
          aria-label={shot.title}
        >
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dialog.current?.close()}
          >
            <X size={16} aria-hidden="true" /> Close
          </button>
          {art(open)}
          <p className="pixel">{shot.title}</p>
        </dialog>
      )}
    </section>
  )
}

export function Contact() {
  if (!site.contactsReady) return null
  return (
    <section
      id="contact"
      className="section wrap"
      aria-labelledby="contact-title"
    >
      <Reveal>
        <h2 id="contact-title" className="pixel">
          Contact
        </h2>
      </Reveal>
      <div className="contacts">
        {site.contacts.map((c, i) => (
          <Reveal key={c.role} delay={i * 0.08} className="panel">
            <h3 className="pixel">{c.role}</h3>
            <p>
              <strong>{c.name}</strong>
            </p>
            <p>{c.phone}</p>
            <p>{c.email}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
