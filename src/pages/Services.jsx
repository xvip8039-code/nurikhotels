import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Wifi, Wind, Tv, Car, Bell, Coffee, Utensils, Shirt, Plane, Sparkles, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const ICONS = { wifi: Wifi, ac: Wind, tv: Tv, parking: Car, reception: Bell, breakfast: Coffee, restaurant: Utensils, laundry: Shirt, transfer: Plane }

export default function Services() {
  const { lang, formatPrice } = useApp()
  const [services, setServices] = useState([])

  useEffect(() => {
    fetch('/api/services')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setServices(d))
      .catch(() => {})
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16 space-y-12">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <Sparkles size={13} /> Qulayliklar va Servis
        </span>
        <h1 className="font-display text-4xl md:text-6xl mt-1">Mehmonxona Xizmatlari</h1>
        <p className="mt-3 text-sm opacity-75 leading-relaxed">
          NuriMehmoncik mehmonxonasida faqat haqiqiy, yuqori sifatli va 24/7 nazorat qilinadigan qulayliklar taqdim etiladi.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s, idx) => {
          const Icon = ICONS[s.slug] || Sparkles
          const title = lang === 'ru' ? s.title_ru : lang === 'en' ? s.title_en : s.title_uz
          const desc = lang === 'ru' ? s.description_ru : lang === 'en' ? s.description_en : s.description_uz
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -5 }}
              className="rounded-3xl glass border border-gold/20 hover:border-gold/55 p-6 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-gold/15 border border-gold/30 grid place-items-center text-gold">
                    <Icon size={22} />
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      s.is_free ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gold/15 text-gold-light'
                    }`}
                  >
                    {s.is_free ? 'Bepul' : formatPrice(s.price)}
                  </span>
                </div>
                <h3 className="font-display text-2xl">{title}</h3>
                <p className="mt-2 text-xs opacity-75 leading-relaxed">{desc}</p>
              </div>
              <Link to="/booking" className="mt-6 inline-flex items-center gap-1.5 text-xs text-gold hover:underline">
                Bron bilan tanlash <ArrowRight size={13} />
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Fine Dining Banner */}
      <div className="rounded-3xl glass border border-gold/30 overflow-hidden grid lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 h-72 lg:h-96">
          <img src="/images/restaurant.jpg" alt="Nuri Fine Dining" className="h-full w-full object-cover" />
        </div>
        <div className="lg:col-span-6 p-8 md:p-12 space-y-4">
          <span className="text-xs uppercase tracking-[0.25em] text-gold">Nuri Fine Dining</span>
          <h2 className="font-display text-4xl">Shohona Restoran va Kechki Muhit</h2>
          <p className="text-sm opacity-75 leading-relaxed">
            Milliy va jahon oshxonasining sara taomlari, sham yorug‘idagi kechki ovqatlar va shaxsiy somelye xizmati.
          </p>
          <Link to="/booking" className="btn-gold !py-2.5 !px-6 text-xs inline-flex">
            Xona va Nonushta Bron Qilish
          </Link>
        </div>
      </div>
    </div>
  )
}
