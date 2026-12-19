import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState('')
  const [big, setBig] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 250, damping: 25, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 250, damping: 25, mass: 0.5 })

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    setEnabled(true)
    document.body.classList.add('has-cursor')

    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const t = e.target.closest?.('[data-cursor], a, button')
      if (!t) { setLabel(''); setBig(false); return }
      setLabel(t.dataset?.cursor || '')
      setBig(true)
    }
    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('mousemove', move)
      document.body.classList.remove('has-cursor')
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 z-[200] pointer-events-none rounded-full border border-gold flex items-center justify-center text-[11px] font-semibold text-gold-light"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: label ? 92 : big ? 64 : 34, height: label ? 92 : big ? 64 : 34, backgroundColor: label ? 'rgba(212,175,55,0.16)' : 'rgba(212,175,55,0)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        {label}
      </motion.div>
      <motion.div
        className="fixed top-0 left-0 z-[200] pointer-events-none h-1.5 w-1.5 rounded-full bg-gold"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      />
    </>
  )
}
