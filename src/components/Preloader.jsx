import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const NAME = 'NuriMehmoncik'

export default function Preloader({ onDone }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let p = 0
    const id = setInterval(() => {
      p += Math.random() * 9 + 3
      if (p >= 100) {
        p = 100
        clearInterval(id)
        setTimeout(onDone, 500)
      }
      setPct(Math.floor(p))
    }, 90)
    return () => clearInterval(id)
  }, [onDone])

  return (
    <>
      {/* Ikki parda: ochilganda chapga va o'ngga ketadi */}
      {['left', 'right'].map((side) => (
        <motion.div
          key={side}
          className="fixed top-0 bottom-0 z-[100] bg-obsidian"
          style={{ [side]: 0, width: '50%' }}
          initial={{ x: 0 }}
          animate={{ x: 0 }}
          exit={{ x: side === 'left' ? '-100%' : '100%' }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
        />
      ))}
      <motion.div
        className="fixed inset-0 z-[101] flex flex-col items-center justify-center pointer-events-none"
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 0.5 }}
      >
        <svg viewBox="0 0 60 60" width="84" height="84" fill="none" stroke="#D4AF37" strokeWidth="1.5">
          <motion.path
            d="M12 50 V12 L48 50 V12"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
          />
          <motion.circle cx="30" cy="30" r="27" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8 }} />
        </svg>

        <div className="mt-6 flex font-display text-4xl md:text-6xl gold-text">
          {NAME.split('').map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.06, type: 'spring', stiffness: 200, damping: 14 }}
            >
              {ch}
            </motion.span>
          ))}
        </div>

        <div className="mt-8 h-[2px] w-56 bg-white/10 overflow-hidden rounded">
          <motion.div className="h-full bg-gold" animate={{ width: `${pct}%` }} transition={{ ease: 'linear', duration: 0.1 }} />
        </div>
        <div className="mt-3 text-sm tracking-[0.3em] text-gold-light/80">{pct}%</div>
      </motion.div>
    </>
  )
}
