import { useEffect, useRef } from 'react'

// Yengil canvas zarralar: mobilda soni kamayadi, reduced-motion'da o'chadi
export default function GoldParticles() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w, h, raf
    const count = window.innerWidth < 768 ? 25 : 60
    const dots = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.8 + 0.4,
      vy: Math.random() * 0.0004 + 0.0001,
      a: Math.random() * 0.6 + 0.2,
      p: Math.random() * Math.PI * 2,
    }))

    const resize = () => {
      w = canvas.width = canvas.offsetWidth
      h = canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const tick = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        d.y -= d.vy
        if (d.y < -0.02) { d.y = 1.02; d.x = Math.random() }
        const tw = 0.5 + 0.5 * Math.sin(t / 700 + d.p)
        ctx.beginPath()
        ctx.fillStyle = `rgba(243,213,120,${d.a * tw})`
        ctx.shadowColor = '#D4AF37'
        ctx.shadowBlur = 8
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full pointer-events-none" />
}
