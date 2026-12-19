import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, Send, Sparkles, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function Contact() {
  const { showToast } = useApp()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+998 ')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'hostelmex_bot'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, message }),
      })
      const data = await res.json()
      if (res.ok) {
        showToast(data.message || 'Xabar Telegramga yuborildi!', 'success')
        setName('')
        setMessage('')
        setEmail('')
      } else {
        showToast(data.error || 'Xatolik yuz berdi', 'warning')
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16 space-y-12">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> 24/7 Aloqa
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">Biz Bilan Bog‘laning</h1>
        <p className="mt-2 text-sm opacity-75">
          Yuborgan xabaringiz darhol NuriMehmoncik menejerining Telegramiga yetib boradi.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-6 rounded-3xl glass border border-gold/25 p-6 md:p-8 space-y-4">
          <h2 className="font-display text-2xl text-gold-light">Tezkor Xabar Yuborish</h2>
          <label className="block space-y-1 text-xs">
            <span className="opacity-75">Ismingiz *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ism-familiya"
              className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1 text-xs">
              <span className="opacity-75">Telefon *</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="opacity-75">Email (ixtiyoriy)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="opacity-75">Xabar *</span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Savol yoki taklifingiz..."
              className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
            />
          </label>
          <motion.button whileTap={{ scale: 0.96 }} type="submit" disabled={sending} className="btn-gold w-full justify-center text-sm">
            <Send size={15} /> {sending ? 'Yuborilmoqda...' : 'Telegramga Yuborish'}
          </motion.button>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-3xl glass border border-gold/25 p-6 md:p-8 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="text-gold shrink-0 mt-1" size={20} />
              <div>
                <div className="font-semibold">Manzil</div>
                <div className="text-sm opacity-75">Toshkent sh., Amir Temur shoh ko‘chasi, 108-uy</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="text-gold shrink-0 mt-1" size={20} />
              <div>
                <div className="font-semibold">Telefon</div>
                <div className="text-sm opacity-75">+998 71 200 77 00</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="text-gold shrink-0 mt-1" size={20} />
              <div>
                <div className="font-semibold">Ish vaqti</div>
                <div className="text-sm opacity-75">24/7 Resepshn va Konsyerj xizmati</div>
              </div>
            </div>
            <a
              href={`https://t.me/${botUsername}`}
              target="_blank"
              rel="noreferrer"
              className="btn-gold !py-2.5 !px-5 text-xs inline-flex"
            >
              <Send size={14} /> @{botUsername} bilan bog‘lanish
            </a>
          </div>

          <div className="rounded-3xl overflow-hidden border border-gold/30 h-64 glass">
            <iframe
              title="NuriMehmoncik Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=69.2305%2C41.3050%2C69.2555%2C41.3180&layer=mapnik&marker=41.311081%2C69.240562"
              className="w-full h-full border-0 grayscale contrast-125 invert-[0.9] hue-rotate-180"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
