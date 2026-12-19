import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Award, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react'

const MILESTONES = [
  { year: '2022', title: 'Arxitektura G‘oyasi', desc: 'Toshkent markazida sharqona mehmondo‘stlik va Obsidian hashamatini birlashtiruvchi loyiha boshlandi.' },
  { year: '2024', title: '5 Qavatli Rezidensiya', desc: '20 ta eksklyuziv xona, Grand Lobby va Nuri Fine Dining restorani qurib bitkazildi.' },
  { year: '2026', title: 'Smart PMS & VIP Ekotizim', desc: '3D VIP Keycard, real-time Telegram konsyerj va dunyo darajasidagi raqamli xizmatlar joriy etildi.' },
]

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-16 space-y-16">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
            <Sparkles size={13} /> Biz Haqimizda
          </span>
          <h1 className="font-display text-4xl md:text-6xl leading-tight">
            <span className="gold-text">NuriMehmoncik</span> — Hashamatning Yangi Ma'nosi
          </h1>
          <p className="text-sm md:text-base opacity-80 leading-relaxed">
            Har bir mehmon biz uchun alohida qadriyat. NuriMehmoncik mehmonxonasida siz nafaqat shinam xona, balki
            zamonaviy texnologiya, iliq munosabat va unutilmas muhitni his qilasiz.
          </p>
          <div className="flex gap-4 pt-2">
            <Link to="/rooms" className="btn-gold !py-2.5 !px-6 text-xs">
              Xonalarni Ko‘rish <ArrowRight size={14} />
            </Link>
            <Link to="/contact" className="rounded-full border border-gold/35 px-6 py-2.5 text-xs hover:bg-gold/10">
              Bog‘lanish
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-gold/30 h-80 md:h-[420px]">
          <img src="/images/hero-hotel.jpg" alt="NuriMehmoncik" className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Interactive Timeline */}
      <div className="space-y-8">
        <h2 className="font-display text-3xl md:text-4xl text-center">Bizning Yo‘limiz</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {MILESTONES.map((m, i) => (
            <motion.div
              key={m.year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              className="rounded-3xl glass border border-gold/25 p-6 space-y-3"
            >
              <div className="font-display text-4xl gold-text font-bold">{m.year}</div>
              <h3 className="font-display text-2xl">{m.title}</h3>
              <p className="text-xs opacity-75 leading-relaxed">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="rounded-3xl glass border border-gold/25 p-7 flex items-start gap-4">
          <Award className="text-gold shrink-0" size={28} />
          <div>
            <h3 className="font-display text-2xl">5 Yulduzli Standart</h3>
            <p className="mt-1 text-xs opacity-75 leading-relaxed">
              Xalqaro mehmondo‘stlik mezonlariga to‘liq javob beruvchi tozalik, xavfsizlik va shaxsiy yondashuv.
            </p>
          </div>
        </div>
        <div className="rounded-3xl glass border border-gold/25 p-7 flex items-start gap-4">
          <ShieldCheck className="text-gold shrink-0" size={28} />
          <div>
            <h3 className="font-display text-2xl">Shaffof va Tezkor Tizim</h3>
            <p className="mt-1 text-xs opacity-75 leading-relaxed">
              Bron qilishdan tortib to‘lov va chiqishgacha barcha jarayonlar real vaqtda Telegram va PMS orqali nazorat qilinadi.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
