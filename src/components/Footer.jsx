import { Link } from 'react-router-dom'
import { MapPin, Phone, Send, Sparkles } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

export default function Footer() {
  const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'hostelmex_bot'

  return (
    <footer className="no-print border-t border-gold/20 bg-black/20 mt-20">
      <div className="mx-auto max-w-7xl px-5 py-14 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <BrandLogo size="lg" showSubtitle />
          <p className="text-sm opacity-70 max-w-md leading-relaxed">
            5 yulduzli hashamat, zamonaviy texnologiya va sharqona mehmondo‘stlik uyg‘unligi. Toshkent markazida unutilmas hordiq maskani.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`https://t.me/${botUsername}`}
              target="_blank"
              rel="noreferrer"
              className="btn-gold !py-2 !px-4 text-xs"
            >
              <Send size={13} /> @{botUsername}
            </a>
            <Link to="/admin/login" className="rounded-full border border-gold/30 px-4 py-2 text-xs hover:bg-gold/10">
              Admin PMS Kirish
            </Link>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="text-xs uppercase tracking-widest text-gold font-semibold mb-3">Sahifalar</div>
          {[
            ['/rooms', 'Xonalar katalogi'],
            ['/booking', 'Onlayn Bron qilish'],
            ['/my-booking', 'Bronni tekshirish'],
            ['/services', 'Xizmatlar'],
            ['/gallery', 'Galereya'],
            ['/faq', 'Ko‘p beriladigan savollar'],
          ].map(([to, label]) => (
            <Link key={to} to={to} className="block opacity-75 hover:opacity-100 hover:text-gold transition-colors">
              {label}
            </Link>
          ))}
        </div>

        <div className="space-y-3 text-sm">
          <div className="text-xs uppercase tracking-widest text-gold font-semibold mb-3">Aloqa</div>
          <p className="flex items-start gap-2 opacity-75">
            <MapPin size={16} className="text-gold shrink-0 mt-0.5" />
            Toshkent sh., Amir Temur shoh ko‘chasi, 108-uy
          </p>
          <p className="flex items-center gap-2 opacity-75">
            <Phone size={16} className="text-gold shrink-0" />
            +998 71 200 77 00
          </p>
          <p className="flex items-center gap-2 opacity-75">
            <Sparkles size={16} className="text-gold shrink-0" />
            24/7 Resepshn va Konsyerj
          </p>
        </div>
      </div>

      <div className="border-t border-gold/15 py-5 px-5 text-center text-xs opacity-55">
        © {new Date().getFullYear()} NuriMehmoncik Luxury Hotel & PMS. Barcha huquqlar himoyalangan.
      </div>
    </footer>
  )
}
