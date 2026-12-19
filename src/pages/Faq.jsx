import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Search, Sparkles } from 'lucide-react'

const FAQS = [
  { q: 'Check-in va Check-out vaqtlari qanday?', a: 'Standart kirish (Check-in) soat 14:00 dan, chiqish (Check-out) esa 12:00 gacha. Oldindan kelishilgan holda erta kirish yoki kech chiqish imkoniyati mavjud.' },
  { q: 'Bronni bepul bekor qilish mumkinmi?', a: 'Ha, kelish sanasidan kamida 24 soat oldin Telegram bot yoki telefon orqali bepul bekor qilish yoki sanani o‘zgartirish mumkin.' },
  { q: 'Promo-kodlarni qayerdan olish mumkin?', a: 'Saytda sayohat qilganingizda chiqadigan Oltin Konvertdan (NURI10 — 10% chegirma) yoki VIP aksiyalarimizdan foydalanishingiz mumkin.' },
  { q: 'Aeroportdan kutib olish (transfer) xizmati bormi?', a: 'Albatta! Bron qilish jarayonida "VIP Aeroport Transferi" xizmatini belgilasangiz, haydovchimiz sizni kutib oladi.' },
  { q: 'To‘lov usullari qanday?', a: 'Naqd pul, Uzcard, Humo, Visa va Mastercard orqali to‘lovlarni qabul qilamiz.' },
  { q: 'Telegram bot orqali nimalar qilish mumkin?', a: 'Botimiz orqali xonalar narxini ko‘rish, tezkor bron qilish, bron holatini tekshirish va mehmonxona lokatsiyasini olish mumkin.' },
]

export default function Faq() {
  const [query, setQuery] = useState('')
  const [openIdx, setOpenIdx] = useState(0)

  const filtered = FAQS.filter(
    (f) => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-4xl px-5 pt-28 pb-16 space-y-10">
      <div className="text-center max-w-xl mx-auto">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> Yordam Markazi
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">Ko‘p Beriladigan Savollar</h1>
      </div>

      <div className="relative max-w-md mx-auto">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Savollardan qidirish..."
          className="w-full rounded-full glass border border-gold/30 pl-11 pr-4 py-3 text-sm outline-none focus:border-gold"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const isOpen = openIdx === idx
          return (
            <div key={item.q} className="rounded-2xl glass border border-gold/25 overflow-hidden">
              <button
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-medium"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`text-gold transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-5 text-sm opacity-75 leading-relaxed"
                  >
                    {item.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
