import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { AlertTriangle, CheckCircle2, Printer, Sparkles, Tag, ArrowRight } from 'lucide-react'
import VipKeycard3D from '../components/VipKeycard3D.jsx'
import { useApp } from '../context/AppContext.jsx'

export default function Booking() {
  const [searchParams] = useSearchParams()
  const { formatPrice, showToast } = useApp()

  const [rooms, setRooms] = useState([])
  const [services, setServices] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState(searchParams.get('room') || '')

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('+998 ')
  const [nationality, setNationality] = useState('O‘zbekiston')
  const [passport, setPassport] = useState('')
  const [guestsCount, setGuestsCount] = useState(2)
  const [checkIn, setCheckIn] = useState(() => new Date().toISOString().slice(0, 10))
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    return d.toISOString().slice(0, 10)
  })
  const [selectedServices, setSelectedServices] = useState([])
  const [promoCode, setPromoCode] = useState('')
  const [promoDiscount, setPromoDiscount] = useState(0)
  const [notes, setNotes] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [conflict, setConflict] = useState(null)
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  useEffect(() => {
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) {
          setRooms(d)
          if (!selectedRoomId && d.length) {
            const firstAvail = d.find((x) => x.status === 'available') || d[0]
            setSelectedRoomId(String(firstAvail.id))
          }
        }
      })
    fetch('/api/services')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setServices(d.filter((s) => !s.is_free)))
  }, [selectedRoomId])

  const selectedRoom = rooms.find((r) => String(r.id) === String(selectedRoomId))
  const nights = Math.max(
    1,
    Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) || 1
  )

  const roomSubtotal = (selectedRoom?.price_per_night || 0) * nights
  const servicesSubtotal = selectedServices.reduce((sum, slug) => {
    const svc = services.find((s) => s.slug === slug)
    return sum + Number(svc?.price || 0)
  }, 0)
  const rawTotal = roomSubtotal + servicesSubtotal
  const discountAmount = Math.round((rawTotal * promoDiscount) / 100)
  const finalTotal = Math.max(0, rawTotal - discountAmount)

  const toggleService = (slug) => {
    setSelectedServices((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const checkPromo = async () => {
    if (!promoCode.trim()) return
    const res = await fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoCode }),
    })
    const data = await res.json()
    if (res.ok && data.valid) {
      setPromoDiscount(data.discount_percent)
      showToast(`${data.code} qo‘llandi: -${data.discount_percent}% chegirma!`, 'success')
    } else {
      setPromoDiscount(0)
      showToast(data.error || 'Promo-kod yaroqsiz', 'warning')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setConflict(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: Number(selectedRoomId),
          full_name: fullName,
          phone,
          nationality,
          passport,
          guests_count: guestsCount,
          check_in: checkIn,
          check_out: checkOut,
          services: selectedServices,
          promo_code: promoDiscount > 0 ? promoCode : '',
          notes,
        }),
      })
      const data = await res.json()
      if (res.status === 409) {
        setConflict(data)
        showToast('Tanlangan xona bu sanalarda band!', 'warning')
      } else if (!res.ok) {
        showToast(data.error || 'Xatolik yuz berdi', 'warning')
      } else {
        setConfirmedBooking(data.booking)
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#D4AF37', '#F3D578', '#FFFFFF'],
        })
        showToast('Bron muvaffaqiyatli tasdiqlandi va Telegramga yuborildi!', 'success')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-4xl px-5 pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="print-only-card rounded-3xl glass border border-gold/45 p-6 md:p-10 text-center space-y-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto h-16 w-16 rounded-full bg-emerald-500/20 border border-emerald-400/50 grid place-items-center text-emerald-400"
          >
            <CheckCircle2 size={34} />
          </motion.div>

          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold">NuriMehmoncik Kvitansiyasi</span>
            <h1 className="font-display text-4xl md:text-5xl mt-1 gold-text">Broningiz Qabul Qilindi!</h1>
            <p className="mt-2 text-sm opacity-75">
              Bron kodi: <span className="font-mono font-bold text-gold-light">{confirmedBooking.booking_code}</span>
            </p>
          </div>

          {/* 3D VIP Keycard */}
          <div className="py-4">
            <VipKeycard3D
              initialName={confirmedBooking.guest_name}
              bookingCode={confirmedBooking.booking_code}
              roomNumber={confirmedBooking.room_number}
              editable={false}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-left rounded-2xl bg-black/20 border border-gold/20 p-5 text-sm">
            <div><span className="opacity-60">Mehmon:</span> <b>{confirmedBooking.guest_name}</b></div>
            <div><span className="opacity-60">Telefon:</span> <b>{confirmedBooking.guest_phone}</b></div>
            <div><span className="opacity-60">Xona:</span> <b>#{confirmedBooking.room_number} — {confirmedBooking.room_name}</b></div>
            <div><span className="opacity-60">Sanalar:</span> <b>{confirmedBooking.check_in} → {confirmedBooking.check_out} ({confirmedBooking.nights} kecha)</b></div>
            <div><span className="opacity-60">Umumiy summa:</span> <b className="text-gold-light">{formatPrice(confirmedBooking.total_price)}</b></div>
            <div><span className="opacity-60">Holati:</span> <b className="text-amber-300 uppercase">{confirmedBooking.status}</b></div>
          </div>

          <div className="no-print flex flex-wrap justify-center gap-3 pt-2">
            <button onClick={() => window.print()} className="btn-gold !py-2.5 !px-6 text-xs">
              <Printer size={15} /> PDF / Chop Etish
            </button>
            <Link to="/my-booking" className="rounded-full border border-gold/35 px-6 py-2.5 text-xs hover:bg-gold/10">
              Bronni Tekshirish Sahifasi
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16">
      <div className="mb-10">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> Tezkor va Xavfsiz
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">Aqlli Bron Qilish</h1>
      </div>

      {conflict && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl border border-rose-400/50 bg-rose-500/10 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-rose-300 font-semibold">
            <AlertTriangle size={18} /> {conflict.error}
          </div>
          {conflict.alternatives?.length > 0 && (
            <div>
              <div className="text-xs opacity-80 mb-3">Muqobil bo‘sh xonalardan birini tanlang:</div>
              <div className="grid sm:grid-cols-3 gap-3">
                {conflict.alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    onClick={() => {
                      setSelectedRoomId(String(alt.id))
                      setConflict(null)
                    }}
                    className="flex items-center gap-3 rounded-2xl glass border border-gold/30 p-3 text-left hover:border-gold"
                  >
                    <img src={alt.day_image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    <div>
                      <div className="text-sm font-semibold">#{alt.room_number} {alt.name}</div>
                      <div className="text-xs text-gold-light">{formatPrice(alt.price_per_night)} / kecha</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Form Inputs */}
        <div className="lg:col-span-7 rounded-3xl glass border border-gold/25 p-6 md:p-8 space-y-5">
          <h2 className="font-display text-2xl text-gold-light">Mehmon Ma'lumotlari</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Ism-familiya *</span>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Azizbek Karimov"
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Telefon raqam *</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Fuqaroligi</span>
              <input
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Pasport / ID (ixtiyoriy, himoyalangan)</span>
              <input
                value={passport}
                onChange={(e) => setPassport(e.target.value)}
                placeholder="AA 1234567"
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
          </div>

          <h2 className="font-display text-2xl text-gold-light pt-2">Sana va Xona Tanlovi</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Kelish sanasi *</span>
              <input
                type="date"
                required
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Ketish sanasi *</span>
              <input
                type="date"
                required
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="opacity-75">Mehmonlar soni</span>
              <select
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n} className="bg-obsidian text-cream">
                    {n} kishi
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="opacity-75">Xona tanlash *</span>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id} className="bg-obsidian text-cream">
                  #{r.room_number} — {r.name} ({r.type}) — {formatPrice(r.price_per_night)}/kecha
                </option>
              ))}
            </select>
          </label>

          {/* Extra Services */}
          {services.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs opacity-75">Qo‘shimcha Xizmatlar</div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {services.map((svc) => {
                  const active = selectedServices.includes(svc.slug)
                  return (
                    <button
                      type="button"
                      key={svc.slug}
                      onClick={() => toggleService(svc.slug)}
                      className={`text-left rounded-2xl px-4 py-3 border text-xs flex items-center justify-between transition-all ${
                        active ? 'border-gold bg-gold/15' : 'border-gold/20 bg-black/15'
                      }`}
                    >
                      <span>{svc.title_uz}</span>
                      <span className="font-bold text-gold-light">+{formatPrice(svc.price)}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <label className="block space-y-1.5 text-xs">
            <span className="opacity-75">Maxsus istaklaringiz (izoh)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Masalan: kechki check-in, gullar bezagi..."
              className="w-full rounded-2xl bg-black/25 border border-gold/25 px-4 py-3 text-sm outline-none focus:border-gold"
            />
          </label>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-5 rounded-3xl glass border border-gold/30 p-6 md:p-8 space-y-5 sticky top-28">
          <h2 className="font-display text-2xl text-gold-light">Bron Hisob-kitobi</h2>

          {selectedRoom && (
            <div className="flex items-center gap-4 pb-4 border-b border-gold/15">
              <img src={selectedRoom.day_image} alt="" className="h-20 w-24 rounded-2xl object-cover" />
              <div>
                <div className="text-xs text-gold uppercase">#{selectedRoom.room_number} • {selectedRoom.type}</div>
                <div className="font-display text-xl">{selectedRoom.name}</div>
                <div className="text-xs opacity-70">{formatPrice(selectedRoom.price_per_night)} × {nights} kecha</div>
              </div>
            </div>
          )}

          {/* Promo code */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gold" />
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo-kod (masalan: NURI10)"
                className="w-full rounded-full bg-black/25 border border-gold/25 pl-9 pr-4 py-2.5 text-xs outline-none focus:border-gold uppercase"
              />
            </div>
            <button type="button" onClick={checkPromo} className="rounded-full border border-gold/40 px-4 text-xs hover:bg-gold/15">
              Qo‘llash
            </button>
          </div>

          <div className="space-y-2 text-sm pt-2">
            <div className="flex justify-between opacity-80">
              <span>Xona ({nights} kecha)</span>
              <span>{formatPrice(roomSubtotal)}</span>
            </div>
            {servicesSubtotal > 0 && (
              <div className="flex justify-between opacity-80">
                <span>Qo‘shimcha xizmatlar</span>
                <span>{formatPrice(servicesSubtotal)}</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Chegirma ({promoDiscount}%)</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="border-t border-gold/20 pt-3 flex justify-between text-lg font-bold">
              <span>Jami summa:</span>
              <span className="gold-text text-2xl">{formatPrice(finalTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full justify-center text-sm"
          >
            {submitting ? 'Saqlanmoqda...' : 'Bronni Tasdiqlash'} <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  )
}
