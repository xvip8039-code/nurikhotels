import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Scale, Users, Maximize2, Sparkles, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function RoomCard3D({ room, index = 0 }) {
  const { formatPrice, wishlist, toggleWishlist, compareList, toggleCompare, lang, t } = useApp()
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 })
  const [imgIdx, setImgIdx] = useState(0)

  const images = room.images?.length ? room.images : [room.day_image, room.night_image]
  const isWished = wishlist.includes(room.id)
  const isCompared = compareList.some((r) => r.id === room.id)

  const desc =
    lang === 'ru'
      ? room.description_ru
      : lang === 'en'
      ? room.description_en
      : room.description_uz

  const statusConfig = {
    available: { label: t('available'), cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
    occupied: { label: t('occupied'), cls: 'bg-rose-500/20 text-rose-300 border-rose-400/40' },
    cleaning: { label: t('cleaning'), cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
    maintenance: { label: t('maintenance'), cls: 'bg-zinc-500/20 text-zinc-300 border-zinc-400/40' },
  }
  const st = statusConfig[room.status] || statusConfig.available

  const handleMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    })
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="perspective-1200"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.22s ease-out',
        }}
        className="group relative rounded-3xl glass overflow-hidden border border-gold/20 hover:border-gold/55 transition-colors duration-300"
      >
        {/* Holographic spotlight glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{
            background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(212,175,55,0.16), transparent 60%)`,
          }}
        />

        {/* Image + Mini Slider */}
        <div className="relative h-60 overflow-hidden" data-cursor="Ko‘rish ✦">
          <Link to={`/rooms/${room.id}`}>
            <img
              src={images[imgIdx % images.length]}
              alt={room.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          </Link>
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/30 pointer-events-none" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-md ${st.cls}`}>
              {st.label}
            </span>
            <div className="flex items-center gap-1.5">
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => toggleWishlist(room.id)}
                className="grid h-8 w-8 place-items-center rounded-full bg-obsidian/65 backdrop-blur-md border border-gold/30 text-gold hover:border-gold"
                title="Sevimlilarga qo‘shish"
              >
                <Heart size={15} className={isWished ? 'fill-gold text-gold' : ''} />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => toggleCompare(room)}
                className={`grid h-8 w-8 place-items-center rounded-full backdrop-blur-md border transition-colors ${
                  isCompared ? 'bg-gold text-obsidian border-gold' : 'bg-obsidian/65 text-gold border-gold/30 hover:border-gold'
                }`}
                title={t('compare')}
              >
                <Scale size={15} />
              </motion.button>
            </div>
          </div>

          {/* Mini image dots */}
          {images.length > 1 && (
            <div className="absolute bottom-3 right-3 flex gap-1.5 z-20">
              {images.slice(0, 3).map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.preventDefault()
                    setImgIdx(i)
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    imgIdx === i ? 'w-5 bg-gold' : 'w-1.5 bg-white/50 hover:bg-white'
                  }`}
                  aria-label={`Rasm ${i + 1}`}
                />
              ))}
            </div>
          )}

          <div className="absolute bottom-3 left-4 z-20 pointer-events-none">
            <span className="text-xs uppercase tracking-widest text-gold-light font-semibold">
              #{room.room_number} • {room.type}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 relative z-20">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/rooms/${room.id}`}>
              <h3 className="font-display text-2xl font-semibold hover:text-gold transition-colors">
                {room.name}
              </h3>
            </Link>
            <div className="text-right shrink-0">
              <div className="text-lg font-bold text-gold-light">{formatPrice(room.price_per_night)}</div>
              <div className="text-[11px] opacity-60">{t('perNight')}</div>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed opacity-75 line-clamp-2">{desc}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs opacity-80">
            <span className="inline-flex items-center gap-1">
              <Users size={13} className="text-gold" /> {room.capacity} {t('guests')}
            </span>
            <span className="inline-flex items-center gap-1">
              <Maximize2 size={13} className="text-gold" /> {room.size_sqm} m²
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles size={13} className="text-gold" /> {room.floor}-{t('floor')}
            </span>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <Link
              to={`/booking?room=${room.id}`}
              className="btn-gold flex-1 justify-center !py-2.5 !px-4 text-xs"
            >
              {t('bookNow')} <ArrowRight size={14} />
            </Link>
            <Link
              to={`/rooms/${room.id}`}
              className="rounded-full border border-gold/35 px-4 py-2.5 text-xs font-medium hover:bg-gold/10 transition-colors"
            >
              {t('details')}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
