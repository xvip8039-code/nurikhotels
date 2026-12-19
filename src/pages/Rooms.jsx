import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Scale, X, Search, Sparkles } from 'lucide-react'
import RoomCard3D from '../components/RoomCard3D.jsx'
import InteractiveFloorMap from '../components/InteractiveFloorMap.jsx'
import { useApp } from '../context/AppContext.jsx'

const TYPES = ['All', 'Standard', 'Deluxe', 'Family', 'VIP', 'Luxury']

export default function Rooms() {
  const { wishlist, compareList, toggleCompare, clearCompare, formatPrice } = useApp()
  const [searchParams] = useSearchParams()
  const [rooms, setRooms] = useState([])
  const [activeType, setActiveType] = useState('All')
  const [search, setSearch] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [showCompareModal, setShowCompareModal] = useState(false)

  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''
  const guestsParam = searchParams.get('guests') || ''
  const onlyWishlist = searchParams.get('wishlist') === '1'

  useEffect(() => {
    const q = new URLSearchParams()
    if (checkIn) q.set('checkIn', checkIn)
    if (checkOut) q.set('checkOut', checkOut)
    if (guestsParam) q.set('guests', guestsParam)
    fetch(`/api/rooms?${q.toString()}`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setRooms(d))
      .catch(() => {})
  }, [checkIn, checkOut, guestsParam])

  const filtered = rooms.filter((r) => {
    if (activeType !== 'All' && r.type !== activeType) return false
    if (onlyAvailable && !r.availableForDates) return false
    if (onlyWishlist && !wishlist.includes(r.id)) return false
    if (search.trim()) {
      const s = search.toLowerCase()
      return (
        r.name.toLowerCase().includes(s) ||
        r.room_number.toLowerCase().includes(s) ||
        r.type.toLowerCase().includes(s)
      )
    }
    return true
  })

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
            <Sparkles size={13} /> NuriMehmoncik Katalogi
          </span>
          <h1 className="font-display text-4xl md:text-6xl mt-1">
            {onlyWishlist ? 'Sevimli Xonalaringiz' : 'Hashamatli Xonalar'}
          </h1>
          {checkIn && checkOut && (
            <p className="mt-2 text-xs text-gold-light">
              📅 Tanlangan sanalar: {checkIn} → {checkOut} ({guestsParam || 1}+ mehmon)
            </p>
          )}
        </div>

        {/* Search & Available toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gold" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Xona nomi yoki raqami..."
              className="rounded-full glass border border-gold/30 pl-9 pr-4 py-2 text-xs outline-none focus:border-gold"
            />
          </div>
          <label className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs cursor-pointer border border-gold/25">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="accent-amber-500"
            />
            Faqat bo‘sh xonalar
          </label>
        </div>
      </div>

      {/* Playful layoutId Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TYPES.map((tp) => (
          <button
            key={tp}
            onClick={() => setActiveType(tp)}
            className="relative px-5 py-2 rounded-full text-xs font-semibold transition-colors"
          >
            {activeType === tp && (
              <motion.span
                layoutId="room-filter-pill"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-gold to-gold-light -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              />
            )}
            <span className={activeType === tp ? 'text-obsidian' : 'opacity-75 hover:opacity-100'}>
              {tp === 'All' ? 'Barchasi (20)' : tp}
            </span>
          </button>
        ))}
      </div>

      {/* Rooms Grid */}
      <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((rm, idx) => (
          <RoomCard3D key={rm.id} room={rm} index={idx} />
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <div className="text-center py-16 rounded-3xl glass border border-gold/20">
          <p className="font-display text-2xl">Mos xonalar topilmadi</p>
          <button
            onClick={() => {
              setActiveType('All')
              setSearch('')
              setOnlyAvailable(false)
            }}
            className="mt-4 btn-gold !py-2 !px-5 text-xs"
          >
            Filtrlarni tozalash
          </button>
        </div>
      )}

      {/* Interactive Floor Map */}
      <InteractiveFloorMap rooms={rooms} />

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[85] rounded-full glass border border-gold/50 px-5 py-2.5 flex items-center gap-4 shadow-2xl"
          >
            <span className="text-xs font-medium flex items-center gap-1.5">
              <Scale size={14} className="text-gold" /> {compareList.length} ta xona tanlandi
            </span>
            <button onClick={() => setShowCompareModal(true)} className="btn-gold !py-1.5 !px-4 text-xs">
              Taqqoslash
            </button>
            <button onClick={clearCompare} className="text-xs opacity-70 hover:text-gold">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compare Modal */}
      <AnimatePresence>
        {showCompareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md grid place-items-center p-4"
          >
            <div className="w-full max-w-4xl rounded-3xl glass border border-gold/40 p-6 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-3xl gold-text">Xonalarni Taqqoslash</h3>
                <button onClick={() => setShowCompareModal(false)} className="text-gold">
                  <X size={22} />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {compareList.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-gold/25 p-4 space-y-3">
                    <img src={r.day_image} alt={r.name} className="h-36 w-full object-cover rounded-xl" />
                    <div className="font-display text-xl">#{r.room_number} {r.name}</div>
                    <div className="text-gold-light font-bold">{formatPrice(r.price_per_night)} / kecha</div>
                    <div className="text-xs space-y-1 opacity-80">
                      <div>Turi: <b>{r.type}</b></div>
                      <div>Maydon: <b>{r.size_sqm} m²</b></div>
                      <div>Sig‘im: <b>{r.capacity} kishi</b></div>
                      <div>Qavat: <b>{r.floor}-qavat</b></div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Link to={`/booking?room=${r.id}`} className="btn-gold flex-1 justify-center !py-2 text-xs">
                        Bron qilish
                      </Link>
                      <button
                        onClick={() => toggleCompare(r)}
                        className="rounded-full border border-gold/30 px-3 text-xs"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
