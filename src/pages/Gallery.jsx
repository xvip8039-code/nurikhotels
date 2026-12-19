import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Sparkles, X } from 'lucide-react'

const PHOTOS = [
  { src: '/images/hero-hotel.jpg', title: 'NuriMehmoncik Tashqi Ko‘rinishi', tag: 'Eksteryer' },
  { src: '/images/lobby.jpg', title: 'Qora Marmar Grand Lobby', tag: 'Interyer' },
  { src: '/images/room-luxury.jpg', title: 'Presidential Penthouse Suite', tag: '5-Qavat' },
  { src: '/images/room-vip.jpg', title: 'Obsidian VIP Suite', tag: '4-Qavat' },
  { src: '/images/restaurant.jpg', title: 'Nuri Fine Dining Restorani', tag: 'Restoran' },
  { src: '/images/room-night.jpg', title: 'Kechki Romantik Muhit', tag: 'Tun' },
  { src: '/images/room-deluxe.jpg', title: 'Deluxe Horizon Suite', tag: '2-Qavat' },
  { src: '/images/room-family.jpg', title: 'Royal Family Residence', tag: '3-Qavat' },
  { src: '/images/room-standard.jpg', title: 'Nuri Standard Classic', tag: '1-Qavat' },
]

export default function Gallery() {
  const [deck, setDeck] = useState(PHOTOS)
  const [lightbox, setLightbox] = useState(null)

  const popTop = () => {
    setDeck((prev) => {
      if (prev.length <= 1) return PHOTOS
      return prev.slice(1)
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16 space-y-16">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> O‘ynoqi Galereya
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">NuriMehmoncik Muhiti</h1>
        <p className="mt-2 text-sm opacity-75">
          Yuqoridagi karta kolodasini sichqoncha bilan surib tashlang yoki pastdagi Bento galereyadan katta ko‘rinishda oching!
        </p>
      </div>

      {/* Draggable Photo Deck */}
      <div className="flex flex-col items-center gap-6">
        <div className="relative h-[360px] w-full max-w-lg" data-cursor="Suring ↔">
          <AnimatePresence>
            {deck.slice(0, 4).reverse().map((item, idx, arr) => {
              const isTop = idx === arr.length - 1
              const offset = (arr.length - 1 - idx) * 10
              return (
                <motion.div
                  key={item.src}
                  style={{ zIndex: idx + 1 }}
                  initial={{ scale: 0.9, y: 20, opacity: 0 }}
                  animate={{ scale: 1 - (arr.length - 1 - idx) * 0.04, y: offset, opacity: 1, rotate: (idx % 2 === 0 ? -1 : 1) * (arr.length - 1 - idx) * 1.8 }}
                  exit={{ x: 320, opacity: 0, rotate: 18 }}
                  drag={isTop ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (Math.abs(info.offset.x) > 90) popTop()
                  }}
                  onClick={() => isTop && setLightbox(item)}
                  className="absolute inset-0 rounded-3xl overflow-hidden border border-gold/40 shadow-2xl cursor-grab active:cursor-grabbing"
                >
                  <img src={item.src} alt={item.title} className="h-full w-full object-cover pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-cream">
                    <span className="text-[11px] uppercase tracking-widest text-gold-light">{item.tag}</span>
                    <h3 className="font-display text-2xl">{item.title}</h3>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <button onClick={() => setDeck(PHOTOS)} className="inline-flex items-center gap-2 text-xs text-gold hover:underline">
          <RotateCcw size={14} /> Kolodani qayta yig‘ish
        </button>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PHOTOS.map((p, i) => (
          <motion.div
            key={p.src}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -4 }}
            onClick={() => setLightbox(p)}
            data-cursor="Ko‘rish ✦"
            className={`relative rounded-3xl overflow-hidden border border-gold/25 cursor-pointer group ${
              i === 0 || i === 4 ? 'sm:col-span-2 h-72' : 'h-72'
            }`}
          >
            <img src={p.src} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 text-cream">
              <div className="text-[11px] uppercase tracking-widest text-gold-light">{p.tag}</div>
              <div className="font-display text-xl">{p.title}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md grid place-items-center p-4"
          >
            <button className="absolute top-6 right-6 text-gold">
              <X size={28} />
            </button>
            <div className="text-center space-y-3" onClick={(e) => e.stopPropagation()}>
              <img src={lightbox.src} alt={lightbox.title} className="max-h-[82vh] max-w-[92vw] rounded-3xl object-contain" />
              <div className="font-display text-2xl text-gold-light">{lightbox.title}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
