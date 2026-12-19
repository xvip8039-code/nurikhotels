import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Sparkles, Wifi } from 'lucide-react'

export default function VipKeycard3D({
  initialName = 'Aziz Mehmon',
  bookingCode = '#NM-2026-VIP',
  roomNumber = '501',
  editable = true,
}) {
  const [guestName, setGuestName] = useState(initialName)
  const [rot, setRot] = useState({ x: 8, y: -12 })
  const cardRef = useRef(null)

  const handleMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    setRot({ x: (0.5 - py) * 28, y: (px - 0.5) * 34 })
  }

  const downloadCardPng = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 580
    const ctx = canvas.getContext('2d')

    const grad = ctx.createLinearGradient(0, 0, 960, 580)
    grad.addColorStop(0, '#0a0a0c')
    grad.addColorStop(0.55, '#191610')
    grad.addColorStop(1, '#0a0a0c')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 580)

    // Gold border
    ctx.strokeStyle = '#d4af37'
    ctx.lineWidth = 6
    ctx.strokeRect(20, 20, 920, 540)

    // Gold chip
    ctx.fillStyle = '#f3d578'
    ctx.fillRect(72, 220, 100, 74)

    ctx.fillStyle = '#d4af37'
    ctx.font = 'bold 42px Georgia, serif'
    ctx.fillText('NuriMehmoncik', 72, 105)

    ctx.fillStyle = '#f3d578'
    ctx.font = '20px Arial, sans-serif'
    ctx.fillText('LUXURY VIP KEYCARD • 5★ TASHKENT', 72, 142)

    ctx.fillStyle = '#f5f0e6'
    ctx.font = 'bold 38px Georgia, serif'
    ctx.fillText((guestName || 'VIP GUEST').toUpperCase(), 72, 430)

    ctx.fillStyle = '#d4af37'
    ctx.font = '24px monospace'
    ctx.fillText(`ROOM #${roomNumber}   |   ${bookingCode}`, 72, 488)

    const link = document.createElement('a')
    link.download = `NuriMehmoncik-VIP-${roomNumber}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="flex flex-col items-center gap-5">
      {editable && (
        <div className="w-full max-w-md flex gap-2">
          <input
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Ismingizni kiriting..."
            className="flex-1 rounded-full glass px-5 py-2.5 text-sm outline-none border border-gold/35 focus:border-gold"
          />
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={downloadCardPng}
            className="btn-gold !py-2.5 !px-4 text-xs"
            title="PNG sifatida yuklab olish"
          >
            <Download size={15} /> Yuklab olish
          </motion.button>
        </div>
      )}

      <div className="perspective-1200 w-full max-w-[420px]">
        <div
          ref={cardRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setRot({ x: 8, y: -12 })}
          style={{
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            transition: 'transform 0.18s ease-out',
          }}
          className="relative aspect-[1.65/1] w-full rounded-3xl p-6 overflow-hidden border border-gold/60 shadow-[0_25px_70px_rgba(212,175,55,0.25)] select-none"
        >
          {/* Metallic obsidian background */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(212,175,55,0.25), transparent 55%), linear-gradient(135deg, #0b0b0e 0%, #1d1810 50%, #09090b 100%)',
            }}
          />

          {/* Dynamic sheen */}
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background: `linear-gradient(${110 + rot.y * 2}deg, transparent 35%, rgba(243,213,120,0.45) 50%, transparent 65%)`,
            }}
          />

          <div className="relative z-10 h-full flex flex-col justify-between text-cream">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display text-2xl gold-text font-semibold tracking-wide">NuriMehmoncik</div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-gold/80">VIP Keycard • 5★</div>
              </div>
              <div className="flex items-center gap-1.5 text-gold">
                <Wifi size={18} className="rotate-90" />
                <Sparkles size={16} />
              </div>
            </div>

            {/* Gold EMV Chip */}
            <div className="flex items-center gap-4">
              <div className="h-10 w-14 rounded-lg bg-gradient-to-br from-gold-light via-gold to-amber-700 border border-yellow-200/50 grid grid-cols-3 gap-0.5 p-1.5 opacity-90">
                <div className="border border-obsidian/30 rounded-sm" />
                <div className="border border-obsidian/30 rounded-sm" />
                <div className="border border-obsidian/30 rounded-sm" />
              </div>
              <div className="text-xs font-mono text-gold/75 tracking-widest">{bookingCode}</div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-widest opacity-60">Guest Name</div>
                <div className="font-display text-xl tracking-wider text-gold-light uppercase truncate max-w-[230px]">
                  {guestName || 'VIP GUEST'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest opacity-60">Suite</div>
                <div className="font-mono text-lg font-bold text-gold">#{roomNumber}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!editable && (
        <motion.button whileTap={{ scale: 0.94 }} onClick={downloadCardPng} className="btn-gold !py-2 !px-5 text-xs">
          <Download size={14} /> 3D VIP Kartani Yuklab Olish
        </motion.button>
      )}
    </div>
  )
}
