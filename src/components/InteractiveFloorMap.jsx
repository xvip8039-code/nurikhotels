import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, CheckCircle2, Sparkles, Users, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const FLOOR_LABELS = {
  1: '1-Qavat • Standard Wing',
  2: '2-Qavat • Deluxe Horizon',
  3: '3-Qavat • Royal Family',
  4: '4-Qavat • Obsidian VIP',
  5: '5-Qavat • Presidential Penthouse',
}

export default function InteractiveFloorMap({ rooms: externalRooms }) {
  const { formatPrice, t } = useApp()
  const [rooms, setRooms] = useState(externalRooms || [])
  const [activeFloor, setActiveFloor] = useState(5)
  const [selectedRoom, setSelectedRoom] = useState(null)

  useEffect(() => {
    if (externalRooms?.length) {
      setRooms(externalRooms)
      return
    }
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRooms(data)
      })
      .catch(() => {})
  }, [externalRooms])

  const floorRooms = rooms.filter((r) => r.floor === activeFloor)

  useEffect(() => {
    if (floorRooms.length && (!selectedRoom || selectedRoom.floor !== activeFloor)) {
      setSelectedRoom(floorRooms[0])
    }
  }, [activeFloor, floorRooms, selectedRoom])

  return (
    <div className="rounded-3xl glass p-6 md:p-8 border border-gold/25">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
            <Building2 size={14} /> Interaktiv Qavatlar Xaritasi
          </span>
          <h2 className="font-display text-3xl md:text-4xl mt-1">
            Mehmonxona Bo‘ylab Sayohat
          </h2>
        </div>

        {/* Floor selector pills */}
        <div className="flex flex-wrap gap-2">
          {[5, 4, 3, 2, 1].map((fl) => (
            <button
              key={fl}
              onClick={() => setActiveFloor(fl)}
              className="relative px-4 py-2 rounded-full text-xs font-semibold transition-colors"
            >
              {activeFloor === fl && (
                <motion.span
                  layoutId="floor-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-gold to-gold-light -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                />
              )}
              <span className={activeFloor === fl ? 'text-obsidian' : 'opacity-75 hover:opacity-100'}>
                {fl}-Qavat
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Architectural Floor Plan */}
        <div className="lg:col-span-7 rounded-2xl bg-black/25 border border-gold/20 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gold-light">{FLOOR_LABELS[activeFloor]}</span>
            <div className="flex items-center gap-3 text-[11px] opacity-75">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_8px_#D4AF37]" /> Bo‘sh
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" /> Band
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /> Tozalash/Ta'mir
              </span>
            </div>
          </div>

          {/* Corridor + 4 Room Blueprint */}
          <div className="grid grid-cols-2 gap-4 my-auto py-2">
            {floorRooms.map((rm) => {
              const isAvail = rm.status === 'available'
              const isSel = selectedRoom?.id === rm.id
              return (
                <motion.button
                  key={rm.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedRoom(rm)}
                  className={`relative text-left rounded-2xl p-4 border transition-all ${
                    isSel
                      ? 'border-gold bg-gold/15 shadow-[0_0_25px_rgba(212,175,55,0.28)]'
                      : isAvail
                      ? 'border-gold/40 bg-gold/5 hover:border-gold'
                      : 'border-white/10 bg-white/5 opacity-75'
                  }`}
                >
                  {isAvail && (
                    <span className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-gold animate-pulse shadow-[0_0_10px_#F3D578]" />
                  )}
                  <div className="text-xs uppercase tracking-widest text-gold font-semibold">
                    Xona #{rm.room_number}
                  </div>
                  <div className="font-display text-xl mt-1 truncate">{rm.name}</div>
                  <div className="mt-2 flex items-center justify-between text-xs opacity-80">
                    <span>{rm.type}</span>
                    <span className="font-bold text-gold-light">{formatPrice(rm.price_per_night)}</span>
                  </div>
                </motion.button>
              )
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-gold/15 text-center text-[11px] uppercase tracking-[0.25em] opacity-55">
            ─── Markaziy Lift va Marmar Yo‘lak ───
          </div>
        </div>

        {/* Right: Live Room Preview */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {selectedRoom && (
              <motion.div
                key={selectedRoom.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full rounded-2xl glass border border-gold/30 overflow-hidden flex flex-col"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={selectedRoom.day_image}
                    alt={selectedRoom.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <span className="text-xs text-gold-light uppercase tracking-widest">
                        #{selectedRoom.room_number} • {selectedRoom.type}
                      </span>
                      <h3 className="font-display text-2xl text-cream">{selectedRoom.name}</h3>
                    </div>
                    <span className="text-lg font-bold text-gold-light">
                      {formatPrice(selectedRoom.price_per_night)}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-4 text-xs opacity-80">
                      <span className="inline-flex items-center gap-1">
                        <Users size={14} className="text-gold" /> {selectedRoom.capacity} {t('guests')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Sparkles size={14} className="text-gold" /> {selectedRoom.size_sqm} m²
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 size={14} /> {t(selectedRoom.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedRoom.amenities || []).slice(0, 5).map((a) => (
                        <span key={a} className="px-2.5 py-1 rounded-full bg-gold/10 border border-gold/20 text-[11px]">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2.5">
                    <Link
                      to={`/booking?room=${selectedRoom.id}`}
                      className="btn-gold flex-1 justify-center !py-2.5 !px-4 text-xs"
                    >
                      {t('bookNow')} <ArrowRight size={14} />
                    </Link>
                    <Link
                      to={`/rooms/${selectedRoom.id}`}
                      className="rounded-full border border-gold/35 px-4 py-2.5 text-xs font-medium hover:bg-gold/10"
                    >
                      {t('details')}
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
