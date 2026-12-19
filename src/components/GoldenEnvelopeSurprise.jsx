import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Gift, Sparkles, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import { useApp } from '../context/AppContext.jsx'

export default function GoldenEnvelopeSurprise() {
  const { showToast } = useApp()
  const [open, setOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const seen = sessionStorage.getItem('nm-gift-seen')
    if (seen) return
    const timer = setTimeout(() => {
      setOpen(true)
      sessionStorage.setItem('nm-gift-seen', '1')
    }, 11000)
    return () => clearTimeout(timer)
  }, [])

  const handleOpenGift = () => {
    if (revealed) return
    setRevealed(true)
    confetti({
      particleCount: 70,
      spread: 65,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#F3D578', '#FFF4D2'],
    })
  }

  const copyCode = () => {
    navigator.clipboard?.writeText('NURI10')
    showToast('NURI10 promo-kodi nusxalandi! (-10% chegirma)', 'success')
  }

  return (
    <>
      {/* Floating Gift Trigger */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: -6 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(true)}
        className="no-print fixed bottom-24 left-5 z-[70] grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-gold to-gold-light text-obsidian shadow-[0_0_25px_rgba(212,175,55,0.5)]"
        title="Oltin Sovg‘ani Oching!"
      >
        <Gift size={20} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md grid place-items-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30, rotateX: 15 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="relative w-full max-w-md rounded-3xl glass border border-gold/50 p-7 text-center shadow-[0_25px_90px_rgba(212,175,55,0.3)]"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 text-gold/70 hover:text-gold"
              >
                <X size={20} />
              </button>

              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-gold/15 border border-gold/40 text-gold">
                <Sparkles size={28} />
              </div>

              <h3 className="font-display text-3xl gold-text">NuriMehmoncik Sovg‘asi</h3>
              <p className="mt-2 text-sm opacity-75">
                {revealed
                  ? 'Tabriklaymiz! Bron qilishda quyidagi maxsus promo-koddan foydalaning:'
                  : 'Oltin konvertni bosing va ilk broningiz uchun maxsus sovg‘ani oching!'}
              </p>

              <div className="mt-6">
                {!revealed ? (
                  <motion.button
                    whileHover={{ scale: 1.04, rotate: [0, -2, 2, 0] }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleOpenGift}
                    className="w-full rounded-2xl py-8 px-6 bg-gradient-to-br from-gold via-gold-light to-amber-500 text-obsidian font-bold text-lg shadow-xl cursor-pointer"
                  >
                    🎁 Oltin Konvertni Ochish
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ rotateY: 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="rounded-2xl border border-gold bg-gold/15 p-5"
                  >
                    <div className="text-xs uppercase tracking-widest text-gold">10% Chegirma Promo-kodi</div>
                    <div className="mt-2 font-mono text-3xl font-bold tracking-widest text-gold-light">NURI10</div>
                    <button
                      onClick={copyCode}
                      className="mt-4 btn-gold !py-2 !px-5 text-xs mx-auto"
                    >
                      <Copy size={14} /> Kodni Nusxalash
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
