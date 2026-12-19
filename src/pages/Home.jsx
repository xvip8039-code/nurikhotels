import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Calendar, Search, Sparkles, Star, Users, ShieldCheck, Wifi, Coffee, Car } from 'lucide-react'
import GoldParticles from '../components/GoldParticles.jsx'
import Magnetic from '../components/Magnetic.jsx'
import RoomCard3D from '../components/RoomCard3D.jsx'
import InteractiveFloorMap from '../components/InteractiveFloorMap.jsx'
import MoodMatcher from '../components/MoodMatcher.jsx'
import VipKeycard3D from '../components/VipKeycard3D.jsx'
import { useApp } from '../context/AppContext.jsx'

function AnimatedCounter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [val, setVal] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 1200
    const stepTime = 20
    const steps = duration / stepTime
    const inc = to / steps
    const id = setInterval(() => {
      start += inc
      if (start >= to) {
        setVal(to)
        clearInterval(id)
      } else {
        setVal(Math.floor(start))
      }
    }, stepTime)
    return () => clearInterval(id)
  }, [inView, to])

  return (
    <span ref={ref} className="font-display text-4xl md:text-5xl gold-text font-semibold">
      {val}
      {suffix}
    </span>
  )
}

export default function Home() {
  const { t } = useApp()
  const navigate = useNavigate()
  const [rooms, setRooms] = useState([])
  const [reviews, setReviews] = useState([])
  const [checkIn, setCheckIn] = useState(() => new Date().toISOString().slice(0, 10))
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    return d.toISOString().slice(0, 10)
  })
  const [guests, setGuests] = useState(2)

  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])

  useEffect(() => {
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setRooms(d))
      .catch(() => {})
    fetch('/api/reviews')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setReviews(d))
      .catch(() => {})
  }, [])

  const featuredRooms = rooms.filter((r) => r.is_featured).slice(0, 3)
  const displayRooms = featuredRooms.length ? featuredRooms : rooms.slice(0, 3)

  const handleQuickSearch = (e) => {
    e.preventDefault()
    navigate(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)
  }

  return (
    <div className="overflow-hidden">
      {/* 1. PARALLAX HERO */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col justify-center items-center px-5 pt-28 pb-16">
        <motion.div
          style={{ y: bgY }}
          className="absolute inset-0 -z-20 bg-cover bg-center scale-105"
          initial={{ scale: 1.15 }}
          animate={{ scale: 1.05 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
        >
          <img src="/images/hero-hotel.jpg" alt="NuriMehmoncik" className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-obsidian/80 via-obsidian/55 to-[var(--bg)]" />
        <GoldParticles />

        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.28em] text-gold-light border border-gold/40"
          >
            <Sparkles size={13} /> {t('heroTag')}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.8 }}
            className="font-display text-5xl sm:text-7xl md:text-8xl mt-6 leading-[1.03] text-cream drop-shadow-2xl"
          >
            {t('heroTitle')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mt-5 max-w-2xl mx-auto text-base md:text-lg text-cream/80 leading-relaxed"
          >
            {t('heroSub')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mt-8 flex flex-wrap justify-center gap-4"
          >
            <Magnetic>
              <Link to="/booking" className="btn-gold text-sm md:text-base">
                {t('bookNow')} <ArrowRight size={17} />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                to="/rooms"
                className="rounded-full glass border border-gold/45 px-7 py-3.5 text-sm md:text-base font-medium text-cream hover:bg-gold/15 transition-colors"
              >
                {t('exploreRooms')}
              </Link>
            </Magnetic>
          </motion.div>
        </div>

        {/* Quick Search Bar */}
        <motion.form
          onSubmit={handleQuickSearch}
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 220, damping: 24 }}
          className="mt-14 w-full max-w-4xl rounded-3xl glass border border-gold/35 p-3 md:p-4 grid sm:grid-cols-4 gap-3 shadow-2xl"
        >
          <label className="flex flex-col px-3 py-1.5 rounded-2xl bg-black/20">
            <span className="text-[10px] uppercase tracking-widest text-gold flex items-center gap-1">
              <Calendar size={11} /> {t('checkIn')}
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none mt-1"
            />
          </label>
          <label className="flex flex-col px-3 py-1.5 rounded-2xl bg-black/20">
            <span className="text-[10px] uppercase tracking-widest text-gold flex items-center gap-1">
              <Calendar size={11} /> {t('checkOut')}
            </span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none mt-1"
            />
          </label>
          <label className="flex flex-col px-3 py-1.5 rounded-2xl bg-black/20">
            <span className="text-[10px] uppercase tracking-widest text-gold flex items-center gap-1">
              <Users size={11} /> {t('guestCount')}
            </span>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="bg-transparent text-sm font-medium outline-none mt-1"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n} className="bg-obsidian text-cream">
                  {n} {t('guests')}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn-gold justify-center text-sm">
            <Search size={16} /> {t('searchRooms')}
          </button>
        </motion.form>
      </section>

      {/* 2. LUXURY MARQUEE */}
      <div className="border-y border-gold/20 bg-gold/5 py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 text-xs uppercase tracking-[0.3em] text-gold-light">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10 shrink-0">
              <span>✦ NURIMEHMONCIK LUXURY</span>
              <span>✦ 5 QAVAT • 20 SHOHONA XONA</span>
              <span>✦ 3D VIP KALIT KARTA</span>
              <span>✦ TEZKOR TELEGRAM BRON</span>
              <span>✦ KUN VA TUN REJIMI</span>
              <span>✦ 24/7 KONSYERJ</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. STATS & ABOUT INTRO */}
      <section className="mx-auto max-w-7xl px-5 py-20 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs uppercase tracking-[0.25em] text-gold">NuriMehmoncik Falsafasi</span>
          <h2 className="font-display text-4xl md:text-5xl leading-tight">
            Har bir detalda <span className="gold-text">san’at va qulaylik</span>
          </h2>
          <p className="text-sm md:text-base opacity-75 leading-relaxed">
            Biz shunchaki tunash joyini emas, balki hayotingizdagi eng yorqin xotiralarni taqdim etamiz.
            Qora marmar lobbidan tortib 5-qavatdagi Presidential Penthouse gacha — barchasi sizning rohat-farog‘atingiz uchun yaratilgan.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="rounded-2xl glass p-4 border border-gold/20">
              <AnimatedCounter to={20} />
              <div className="text-xs opacity-65 mt-1">Hashamatli Xona</div>
            </div>
            <div className="rounded-2xl glass p-4 border border-gold/20">
              <AnimatedCounter to={5} suffix="★" />
              <div className="text-xs opacity-65 mt-1">Xizmat Darajasi</div>
            </div>
            <div className="rounded-2xl glass p-4 border border-gold/20">
              <AnimatedCounter to={99} suffix="%" />
              <div className="text-xs opacity-65 mt-1">Mamnun Mehmonlar</div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-gold/30 shadow-2xl h-80 md:h-[420px]"
        >
          <img src="/images/lobby.jpg" alt="NuriMehmoncik Lobby" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/75 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-cream">
            <div>
              <div className="text-xs uppercase tracking-widest text-gold-light">Grand Lobby</div>
              <div className="font-display text-2xl">24/7 Shaxsiy Kutib Olish</div>
            </div>
            <Link to="/about" className="rounded-full glass px-4 py-2 text-xs border border-gold/40 hover:bg-gold/20">
              Tariximiz →
            </Link>
          </div>
        </motion.div>
      </section>

      {/* 4. FEATURED ROOMS */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold">Eng Sara Tanlovlar</span>
            <h2 className="font-display text-4xl md:text-5xl mt-1">Mashhur Xonalarimiz</h2>
          </div>
          <Link to="/rooms" className="text-sm text-gold hover:underline inline-flex items-center gap-1.5">
            Barcha 20 ta xonani ko‘rish <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {displayRooms.map((rm, idx) => (
            <RoomCard3D key={rm.id} room={rm} index={idx} />
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE FLOOR EXPLORER */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <InteractiveFloorMap rooms={rooms} />
      </section>

      {/* 6. MOOD MATCHER */}
      <section className="mx-auto max-w-7xl px-5 py-10">
        <MoodMatcher rooms={rooms} />
      </section>

      {/* 7. 3D VIP KEYCARD STUDIO */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="rounded-3xl glass border border-gold/25 p-6 md:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs uppercase tracking-[0.25em] text-gold">Playful Luxury</span>
            <h2 className="font-display text-4xl md:text-5xl">
              Shaxsiy <span className="gold-text">3D VIP Karta</span>
            </h2>
            <p className="text-sm opacity-75 leading-relaxed">
              Ismingizni kiriting va real vaqtda o‘zingizning metallik NuriMehmoncik VIP kalit kartangizni yarating.
              Uni sichqoncha bilan har tomonga burab ko‘ring va PNG sifatida yuklab oling!
            </p>
            <Link to="/booking" className="btn-gold !py-2.5 !px-6 text-xs inline-flex">
              Haqiqiy Bron Qilish <ArrowRight size={14} />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <VipKeycard3D />
          </div>
        </div>
      </section>

      {/* 8. SERVICES QUICK GRID */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-[0.25em] text-gold">Qulayliklar</span>
          <h2 className="font-display text-4xl md:text-5xl mt-1">5 Yulduzli Xizmatlar</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Wifi, title: 'Gigabit Wi-Fi', desc: 'Barcha hududda cheksiz tezkor internet' },
            { icon: Coffee, title: 'Shohona Nonushta', desc: 'Har tong yangi milliy va yevropa taomlari' },
            { icon: Car, title: 'Valet Parking & Transfer', desc: 'Yerosti parking va aeroportdan kutib olish' },
            { icon: ShieldCheck, title: '24/7 Xavfsizlik', desc: 'Elektron kalit tizimi va shaxsiy konsyerj' },
          ].map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -5 }}
              className="rounded-3xl glass p-6 border border-gold/20 hover:border-gold/50 transition-all"
            >
              <div className="h-12 w-12 rounded-2xl bg-gold/15 border border-gold/30 grid place-items-center text-gold mb-4">
                <s.icon size={22} />
              </div>
              <h3 className="font-display text-2xl">{s.title}</h3>
              <p className="mt-2 text-xs opacity-70 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 9. GUEST REVIEWS */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-14">
          <div className="text-center mb-10">
            <span className="text-xs uppercase tracking-[0.25em] text-gold">Mehmonlar Fikri</span>
            <h2 className="font-display text-4xl md:text-5xl mt-1">Unutilmas Taassurotlar</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.slice(0, 4).map((rv) => (
              <div key={rv.id} className="rounded-3xl glass p-6 border border-gold/20 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-gold mb-3">
                    {Array.from({ length: rv.rating }).map((_, i) => (
                      <Star key={i} size={14} className="fill-gold" />
                    ))}
                  </div>
                  <p className="text-xs leading-relaxed opacity-85 italic">“{rv.comment}”</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gold/15 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{rv.author_name}</div>
                    <div className="text-[11px] opacity-60">{rv.role_title}</div>
                  </div>
                  {rv.is_demo === 1 && (
                    <span className="px-2 py-0.5 rounded bg-gold/15 text-[10px] text-gold">DEMO</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
