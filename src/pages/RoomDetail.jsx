import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Calendar, Check, Maximize2, Moon, Sun, Users, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function RoomDetail() {
  const { id } = useParams()
  const { formatPrice, lang, t } = useApp()
  const [room, setRoom] = useState(null)
  const [mood, setMood] = useState('day') // 'day' | 'night'
  const [lightboxImg, setLightboxImg] = useState(null)

  useEffect(() => {
    fetch(`/api/rooms/${id}`)
      .then((r) => r.json())
      .then((d) => setRoom(d))
      .catch(() => {})
  }, [id])

  if (!room || room.error) {
    return (
      <div className="min-h-screen grid place-items-center pt-24">
        <div className="text-center space-y-4">
          <h1 className="font-display text-4xl">Xona yuklanmoqda...</h1>
          <Link to="/rooms" className="text-gold underline text-sm">
            Xonalarga qaytish
          </Link>
        </div>
      </div>
    )
  }

  const activePhoto = mood === 'day' ? room.day_image : room.night_image
  const desc = lang === 'ru' ? room.description_ru : lang === 'en' ? room.description_en : room.description_uz

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16">
      <Link to="/rooms" className="inline-flex items-center gap-2 text-xs text-gold hover:underline mb-6">
        <ArrowLeft size={14} /> Barcha xonalarga qaytish
      </Link>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Day / Night Mood Switcher + Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-gold/30 h-[360px] md:h-[480px] group">
            <AnimatePresence mode="wait">
              <motion.img
                key={activePhoto}
                src={activePhoto}
                alt={room.name}
                initial={{ opacity: 0.3, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.3 }}
                transition={{ duration: 0.55 }}
                onClick={() => setLightboxImg(activePhoto)}
                className="h-full w-full object-cover cursor-pointer"
                data-cursor="Kattalashtirish ✦"
              />
            </AnimatePresence>

            {/* Day / Night Switcher Pill */}
            <div className="absolute top-4 right-4 flex items-center gap-1 rounded-full glass p-1 border border-gold/40">
              <button
                onClick={() => setMood('day')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  mood === 'day' ? 'bg-gold text-obsidian' : 'text-cream/80 hover:text-cream'
                }`}
              >
                <Sun size={13} /> Tonggi Quyosh
              </button>
              <button
                onClick={() => setMood('night')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  mood === 'night' ? 'bg-gold text-obsidian' : 'text-cream/80 hover:text-cream'
                }`}
              >
                <Moon size={13} /> Kechki Chiroqlar
              </button>
            </div>
          </div>

          {/* Thumbnail strip */}
          <div className="grid grid-cols-3 gap-3">
            {(room.images || []).map((img, i) => (
              <button
                key={i}
                onClick={() => setLightboxImg(img)}
                className="h-24 rounded-2xl overflow-hidden border border-gold/25 hover:border-gold transition-colors"
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info & Availability */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl glass border border-gold/25 p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                #{room.room_number} • {room.type} • {room.floor}-Qavat
              </span>
              <span className="px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-medium">
                {t(room.status)}
              </span>
            </div>

            <h1 className="font-display text-4xl md:text-5xl">{room.name}</h1>

            <div className="text-3xl font-bold text-gold-light">
              {formatPrice(room.price_per_night)}{' '}
              <span className="text-sm font-normal opacity-60">{t('perNight')}</span>
            </div>

            <p className="text-sm opacity-80 leading-relaxed">{desc}</p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-gold/10 border border-gold/20 p-3 flex items-center gap-2">
                <Users size={16} className="text-gold" /> Sig‘imi: {room.capacity} kishi
              </div>
              <div className="rounded-2xl bg-gold/10 border border-gold/20 p-3 flex items-center gap-2">
                <Maximize2 size={16} className="text-gold" /> Maydoni: {room.size_sqm} m²
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-widest text-gold mb-2.5">Xona Qulayliklari</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(room.amenities || []).map((am) => (
                  <div key={am} className="flex items-center gap-1.5 opacity-85">
                    <Check size={14} className="text-gold shrink-0" /> {am}
                  </div>
                ))}
              </div>
            </div>

            {/* Booked ranges */}
            <div className="rounded-2xl bg-black/20 border border-gold/15 p-4">
              <div className="text-xs font-semibold text-gold flex items-center gap-1.5 mb-2">
                <Calendar size={14} /> Bandlik Kalendari
              </div>
              {room.bookedRanges?.length ? (
                <div className="space-y-1 text-xs opacity-80">
                  {room.bookedRanges.map((b, i) => (
                    <div key={i} className="flex justify-between">
                      <span>Band sanalar:</span>
                      <span className="text-rose-300 font-mono">
                        {b.check_in} → {b.check_out}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-400">Hozirda barcha yaqin sanalar bo‘sh!</p>
              )}
            </div>

            <Link to={`/booking?room=${room.id}`} className="btn-gold w-full justify-center text-sm">
              Ushbu Xonani Bron Qilish <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md grid place-items-center p-4"
          >
            <button className="absolute top-6 right-6 text-gold">
              <X size={28} />
            </button>
            <img src={lightboxImg} alt="" className="max-h-[88vh] max-w-[92vw] rounded-3xl object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
