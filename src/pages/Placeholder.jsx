import { motion } from 'framer-motion'

// Keyingi bosqichlarda real sahifalar bilan almashtiriladi
export default function Placeholder({ title }) {
  return (
    <section className="grid min-h-screen place-items-center px-5 pt-24 text-center">
      <div>
        <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="font-display text-5xl gold-text">
          {title}
        </motion.h1>
        <p className="mt-4 text-[var(--muted)]">Bu sahifa keyingi bosqichda quriladi.</p>
      </div>
    </section>
  )
}
