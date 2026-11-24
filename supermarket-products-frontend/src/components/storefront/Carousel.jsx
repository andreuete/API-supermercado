import { useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export default function Carousel({ title, description, children, className = '' }) {
  const track = useRef(null)

  const move = (direction) => {
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: 'smooth' })
  }

  return <section className={`store-section ${className}`}>
    <div className="store-section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <div className="store-carousel-controls">
        <button type="button" className="store-icon-button" onClick={() => move(-1)} aria-label={`Anterior: ${title}`}><ArrowLeft size={18} /></button>
        <button type="button" className="store-icon-button" onClick={() => move(1)} aria-label={`Siguiente: ${title}`}><ArrowRight size={18} /></button>
      </div>
    </div>
    <div className="store-carousel" ref={track}>{children}</div>
  </section>
}
