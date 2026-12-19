import { useState } from 'react'
import { motion } from 'framer-motion'
import { Printer, Search, Sparkles } from 'lucide-react'
import VipKeycard3D from '../components/VipKeycard3D.jsx'
import { useApp } from '../context/AppContext.jsx'

export default function MyBooking() {
  const { formatPrice, showToast } = useApp()
  const [code, setCode] = useState('#NM-2026-D001')
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`/api/bookings/lookup/${encodeURIComponent(code.trim())}`)
      const data = await res.json()
      if (!res.ok) {
        setBooking(null)
        showToast(data.error || 'Bron topilmadi', 'warning')
      } else {
        setBooking(data)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 pt-28 pb-16 space-y-10">
      <div className="text-center max-w-xl mx-auto">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> Bronni Tekshirish
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">Shaxsiy Bron Holati</h1>
        <p className="mt-2 text-sm opacity-75">
          Bron kodingizni kiriting (masalan: <code className="text-gold">#NM-2026-D001</code>) va PDF chek hamda 3D VIP kartangizni oling.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="#NM-2026-..."
            className="w-full rounded-full glass border border-gold/35 pl-11 pr-4 py-3 text-sm outline-none focus:border-gold uppercase font-mono"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-gold !py-3 !px-6 text-xs">
          {loading ? 'Qidirilmoqda...' : 'Tekshirish'}
        </button>
      </form>

      {booking && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="print-only-card rounded-3xl glass border border-gold/35 p-6 md:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-4">
            <div>
              <div className="text-xs text-gold uppercase tracking-widest">Bron Kvitansiyasi</div>
              <h2 className="font-display text-3xl">{booking.booking_code}</h2>
            </div>
            <div className="flex items-center gap-2">
              {booking.is_demo === 1 && (
                <span className="px-2.5 py-1 rounded-full bg-gold/20 text-gold text-xs font-semibold">DEMO</span>
              )}
              <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase">
                {booking.status}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><span className="opacity-60">Mehmon:</span> <b>{booking.guest_name}</b></div>
            <div><span className="opacity-60">Telefon:</span> <b>{booking.guest_phone}</b></div>
            <div><span className="opacity-60">Xona:</span> <b>#{booking.room_number} — {booking.room_name}</b></div>
            <div><span className="opacity-60">Sanalar:</span> <b>{booking.check_in} → {booking.check_out} ({booking.nights} kecha)</b></div>
            <div><span className="opacity-60">Jami summa:</span> <b className="text-gold-light">{formatPrice(booking.total_price)}</b></div>
            <div><span className="opacity-60">To‘langan:</span> <b className="text-emerald-400">{formatPrice(booking.paid_amount)}</b></div>
          </div>

          <div className="py-2">
            <VipKeycard3D
              initialName={booking.guest_name}
              bookingCode={booking.booking_code}
              roomNumber={booking.room_number}
              editable={false}
            />
          </div>

          <div className="no-print text-center">
            <button onClick={() => window.print()} className="btn-gold !py-2.5 !px-6 text-xs">
              <Printer size={15} /> PDF Chekni Chop Etish
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
