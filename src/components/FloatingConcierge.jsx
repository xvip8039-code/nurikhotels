import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquare, Send, X, Phone, Sparkles } from 'lucide-react'

const QUICK_ANSWERS = [
  {
    q: 'Check-in / Check-out vaqti?',
    a: 'Check-in 14:00 dan boshlanadi, Check-out esa 12:00 gacha. Erta kirish yoki kech chiqish imkoniyati mavjud.',
  },
  {
    q: 'Nonushta va Wi-Fi bormi?',
    a: 'Barcha xonalarda gigabit Wi-Fi bepul. Shohona Buffet Nonushta har kuni 07:00–10:30 oralig‘ida xizmatda.',
  },
  {
    q: 'Chegirma promo-kodi bormi?',
    a: 'Ha! Bron qilishda NURI10 kodini kiriting va 10% chegirmaga ega bo‘ling.',
  },
]

export default function FloatingConcierge() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Assalomu alaykum! Men NuriMehmoncik 24/7 Konsyerjiman. Sizga qanday yordam bera olaman?' },
  ])
  const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'hostelmex_bot'

  const askQuick = (item) => {
    setMessages((prev) => [...prev, { from: 'user', text: item.q }, { from: 'bot', text: item.a }])
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-[75]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="mb-3 w-80 sm:w-96 rounded-3xl glass border border-gold/40 shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-gold to-gold-light text-obsidian px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Sparkles size={16} /> NuriMehmoncik Konsyerj 24/7
              </div>
              <button onClick={() => setOpen(false)} className="hover:opacity-70">
                <X size={18} />
              </button>
            </div>

            <div className="p-4 max-h-64 overflow-y-auto space-y-2.5 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[85%] leading-relaxed ${
                    m.from === 'user'
                      ? 'ml-auto bg-gold text-obsidian font-medium'
                      : 'bg-white/10 border border-gold/20'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="px-4 pb-3 flex flex-wrap gap-1.5">
              {QUICK_ANSWERS.map((qa) => (
                <button
                  key={qa.q}
                  onClick={() => askQuick(qa)}
                  className="rounded-full border border-gold/30 bg-gold/10 hover:bg-gold/20 px-3 py-1 text-[11px] transition-colors"
                >
                  {qa.q}
                </button>
              ))}
            </div>

            <div className="p-3 border-t border-gold/20 flex gap-2">
              <a
                href={`https://t.me/${botUsername}`}
                target="_blank"
                rel="noreferrer"
                className="btn-gold flex-1 justify-center !py-2 !px-3 text-xs"
              >
                <Send size={13} /> Telegram Bot
              </a>
              <a
                href="tel:+998712007700"
                className="rounded-full border border-gold/35 px-3 py-2 text-xs inline-flex items-center gap-1 hover:bg-gold/10"
              >
                <Phone size={13} /> Qo‘ng‘iroq
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold to-gold-light text-obsidian shadow-[0_10px_35px_rgba(212,175,55,0.45)]"
        aria-label="Konsyerj"
      >
        <span className="absolute inset-0 rounded-full border border-gold animate-ping opacity-35" />
        {open ? <X size={22} /> : <MessageSquare size={22} />}
      </motion.button>
    </div>
  )
}
