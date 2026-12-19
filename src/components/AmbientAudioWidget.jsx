import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, CloudSun } from 'lucide-react'

export default function AmbientAudioWidget() {
  const [playing, setPlaying] = useState(false)
  const [timeStr, setTimeStr] = useState('')
  const ctxRef = useRef(null)
  const nodesRef = useRef([])

  useEffect(() => {
    const updateClock = () => {
      try {
        const str = new Intl.DateTimeFormat('uz-UZ', {
          timeZone: 'Asia/Tashkent',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date())
        setTimeStr(str)
      } catch {
        setTimeStr('18:00')
      }
    }
    updateClock()
    const id = setInterval(updateClock, 15000)
    return () => clearInterval(id)
  }, [])

  const toggleAudio = () => {
    if (playing) {
      nodesRef.current.forEach((n) => {
        try { n.stop() } catch {}
      })
      nodesRef.current = []
      ctxRef.current?.close().catch(() => {})
      ctxRef.current = null
      setPlaying(false)
      return
    }

    // Gentle luxury warm pad chord using Web Audio API
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    ctxRef.current = ctx
    const master = ctx.createGain()
    master.gain.value = 0.035
    master.connect(ctx.destination)

    const freqs = [174.61, 220.0, 261.63, 329.63] // Fmaj7 warm ambient
    nodesRef.current = freqs.map((f) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f
      osc.connect(master)
      osc.start()
      return osc
    })
    setPlaying(true)
  }

  return (
    <div className="no-print fixed bottom-5 left-5 z-[70] flex items-center gap-2 rounded-full glass px-3.5 py-2 border border-gold/30 shadow-xl text-xs">
      <button
        onClick={toggleAudio}
        className="flex items-center gap-2 text-gold hover:text-gold-light transition-colors"
        title="Lobby Atmosfera Musiqasi"
      >
        {playing ? <Volume2 size={15} /> : <VolumeX size={15} />}
        <div className="flex items-end gap-0.5 h-3.5">
          {[1, 2, 3, 4].map((bar) => (
            <motion.span
              key={bar}
              className="w-0.5 rounded-full bg-gold"
              animate={playing ? { height: ['4px', '14px', '6px', '12px'] } : { height: '4px' }}
              transition={
                playing
                  ? { repeat: Infinity, duration: 0.7 + bar * 0.15, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>
        <span className="hidden sm:inline font-medium">{playing ? 'Lobby Ambient' : 'Musiqa'}</span>
      </button>

      <span className="h-3.5 w-px bg-gold/25" />

      <div className="flex items-center gap-1.5 opacity-85">
        <CloudSun size={14} className="text-gold" />
        <span>Toshkent {timeStr} • 18°C</span>
      </div>
    </div>
  )
}
