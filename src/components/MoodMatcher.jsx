import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, RotateCcw, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const QUESTIONS = [
  {
    q: 'Qanday maqsadda tashrif buyuryapsiz?',
    options: [
      { label: '✨ Romantik dam olish', type: 'VIP' },
      { label: '👨‍👩‍👧‍👦 Oilaviy sayohat', type: 'Family' },
      { label: '💼 Biznes va uchrashuvlar', type: 'Deluxe' },
      { label: '👑 Qirollik darajasidagi hashamat', type: 'Luxury' },
    ],
  },
  {
    q: 'Qaysi muhit sizga ko‘proq yoqadi?',
    options: [
      { label: '🌅 Tonggi quyosh va sokinlik', weight: 'calm' },
      { label: '🌃 Tungi shahar chiroqlari', weight: 'night' },
      { label: '🥂 Keng mehmonxona va terassa', weight: 'spacious' },
    ],
  },
  {
    q: 'Qaysi qulaylik siz uchun eng muhim?',
    options: [
      { label: '🛁 Shaxsiy jakuzi va sauna', boost: 'Luxury' },
      { label: '☕ Kofe bar va Smart TV', boost: 'Standard' },
      { label: '🛎️ 24/7 shaxsiy konsyerj', boost: 'VIP' },
    ],
  },
]

export default function MoodMatcher({ rooms = [] }) {
  const { formatPrice } = useApp()
  const [step, setStep] = useState(0)
  const [picks, setPicks] = useState([])

  const handlePick = (opt) => {
    setPicks((prev) => [...prev, opt])
    setStep((s) => s + 1)
  }

  const reset = () => {
    setStep(0)
    setPicks([])
  }

  const preferredType = picks[0]?.type || 'Deluxe'
  const matchedRoom =
    rooms.find((r) => r.type === preferredType && r.status === 'available') ||
    rooms.find((r) => r.type === preferredType) ||
    rooms[0]

  return (
    <div className="rounded-3xl glass border border-gold/25 p-6 md:p-10 relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
            <Sparkles size={14} /> 3-Qadamli Mood Matcher
          </span>
          <h2 className="font-display text-3xl md:text-4xl mt-1">Ideal Xonangizni Toping</h2>
        </div>
        {step > 0 && (
          <button onClick={reset} className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline">
            <RotateCcw size={13} /> Qayta boshlash
          </button>
        )}
      </div>

      {/* Progress dots */}
      <div className="flex gap-2 mb-6">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
              i < step ? 'bg-gold' : i === step ? 'bg-gold/50' : 'bg-white/10'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step < QUESTIONS.length ? (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-xl md:text-2xl font-display mb-5">{QUESTIONS[step].q}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {QUESTIONS[step].options.map((opt) => (
                <motion.button
                  key={opt.label}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handlePick(opt)}
                  className="text-left rounded-2xl border border-gold/25 bg-gold/5 hover:bg-gold/15 hover:border-gold px-5 py-4 text-sm font-medium transition-colors"
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid md:grid-cols-12 gap-6 items-center"
          >
            {matchedRoom ? (
              <>
                <div className="md:col-span-5 h-52 rounded-2xl overflow-hidden border border-gold/30">
                  <img src={matchedRoom.day_image} alt={matchedRoom.name} className="h-full w-full object-cover" />
                </div>
                <div className="md:col-span-7 space-y-3">
                  <span className="px-3 py-1 rounded-full bg-gold/20 text-gold text-xs font-semibold">
                    ✨ Siz uchun eng mos tanlov
                  </span>
                  <h3 className="font-display text-3xl">
                    #{matchedRoom.room_number} — {matchedRoom.name}
                  </h3>
                  <p className="text-sm opacity-75">{matchedRoom.description_uz}</p>
                  <div className="text-xl font-bold text-gold-light">
                    {formatPrice(matchedRoom.price_per_night)} <span className="text-xs font-normal opacity-60">/ kecha</span>
                  </div>
                  <div className="pt-2 flex gap-3">
                    <Link to={`/booking?room=${matchedRoom.id}`} className="btn-gold !py-2.5 !px-5 text-xs">
                      Hozir Bron Qilish <ArrowRight size={14} />
                    </Link>
                    <Link to={`/rooms/${matchedRoom.id}`} className="rounded-full border border-gold/35 px-5 py-2.5 text-xs">
                      Batafsil
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm opacity-75">Xonalar yuklanmoqda...</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
