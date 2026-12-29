import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { useFx } from '../../../shared/hooks.js'

export default function Odometer({ value, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.6 })
  const fx = useFx()
  return (
    <span ref={ref} className="odo" role="img" aria-label={`${value}${suffix}`}>
      {[...String(value)].map((d, i) => (
        <span key={i} className="odo-col" aria-hidden="true">
          <span
            style={{
              transform: `translateY(-${!fx || inView ? 10 + Number(d) : 0}em)`,
              transition: inView
                ? `transform ${1.4 + i * 0.45}s cubic-bezier(.2,.8,.2,1)`
                : 'none',
            }}
          >
            {Array.from({ length: 20 }, (_, n) => (
              <i key={n}>{n % 10}</i>
            ))}
          </span>
        </span>
      ))}
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  )
}
