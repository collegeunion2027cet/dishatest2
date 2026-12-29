import { motion } from 'framer-motion'

export default function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 70, rotateX: -45, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      style={{ transformPerspective: 900 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay }}
    >
      {children}
    </motion.div>
  )
}
