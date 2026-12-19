import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Globe, Heart, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import BrandLogo from './BrandLogo.jsx'

export default function Navbar({ theme, onToggleTheme }) {
  const { lang, setLang, t, currency, setCurrency, wishlist } = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  const LINKS = [
    ['/', t('home')],
    ['/rooms', t('rooms')],
    ['/services', t('services')],
    ['/gallery', t('gallery')],
    ['/about', t('about')],
    ['/my-booking', t('myBooking')],
    ['/contact', t('contact')],
  ]

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setHidden(y > last && y > 320)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const cycleLang = () => {
    const order = ['uz', 'ru', 'en']
    setLang(order[(order.indexOf(lang) + 1) % order.length])
  }

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-gold via-gold-light to-gold z-[90]"
        style={{ scaleX: progress }}
      />

      <motion.header
        className={`fixed top-0 inset-x-0 z-[80] transition-colors duration-500 ${scrolled ? 'glass shadow-lg' : ''}`}
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 md:px-6 py-3.5">
          <Link to="/" data-cursor="✦">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className="relative px-3.5 py-2 text-sm tracking-wide">
                {({ isActive }) => (
                  <>
                    <span className={isActive ? 'text-gold-light font-medium' : 'opacity-80 hover:opacity-100 transition-opacity'}>
                      {label}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-gold/40 bg-gold/10"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Currency toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrency(currency === 'USD' ? 'UZS' : 'USD')}
              className="hidden sm:inline-flex items-center rounded-full glass px-2.5 py-1.5 text-xs font-semibold text-gold hover:border-gold/60"
              title="Valyutani almashtirish"
            >
              {currency === 'USD' ? '$ USD' : 'UZS'}
            </motion.button>

            {/* Language switcher */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={cycleLang}
              className="inline-flex items-center gap-1 rounded-full glass px-2.5 py-1.5 text-xs font-semibold uppercase text-gold hover:border-gold/60"
              title="Tilni almashtirish"
            >
              <Globe size={13} />
              {lang}
            </motion.button>

            {/* Wishlist count */}
            <Link
              to="/rooms?wishlist=1"
              className="relative grid h-9 w-9 place-items-center rounded-full glass text-gold hover:scale-105 transition-transform"
              title="Sevimli xonalar"
            >
              <Heart size={16} className={wishlist.length ? 'fill-gold text-gold' : ''} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-gold text-[10px] font-bold text-obsidian">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Theme toggle */}
            <motion.button
              whileTap={{ scale: 0.85, rotate: 20 }}
              whileHover={{ scale: 1.08 }}
              onClick={onToggleTheme}
              className="grid h-9 w-9 place-items-center rounded-full glass text-gold"
              aria-label="Mavzuni almashtirish"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </motion.button>

            {/* Admin quick icon */}
            <Link
              to="/admin/dashboard"
              className="hidden md:grid h-9 w-9 place-items-center rounded-full glass text-gold/80 hover:text-gold"
              title="Admin PMS"
            >
              <ShieldCheck size={16} />
            </Link>

            <Link to="/booking" className="btn-gold hidden sm:inline-flex !py-2 !px-4 text-xs md:text-sm">
              {t('bookNow')}
            </Link>

            <button className="xl:hidden text-gold p-1" onClick={() => setOpen(true)} aria-label="Menyu">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[95] bg-obsidian/95 backdrop-blur-xl flex flex-col items-center justify-center gap-5"
            initial={{ clipPath: 'circle(0% at 90% 5%)' }}
            animate={{ clipPath: 'circle(150% at 90% 5%)' }}
            exit={{ clipPath: 'circle(0% at 90% 5%)' }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          >
            <button className="absolute top-5 right-5 text-gold" onClick={() => setOpen(false)}>
              <X size={28} />
            </button>
            {[...LINKS, ['/faq', 'FAQ'], ['/booking', t('bookNow')], ['/admin/dashboard', 'Admin PMS']].map(
              ([to, label], i) => (
                <motion.div
                  key={to}
                  initial={{ y: 35, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                >
                  <Link
                    to={to}
                    onClick={() => setOpen(false)}
                    className="font-display text-3xl text-cream hover:text-gold-light transition-colors"
                  >
                    {label}
                  </Link>
                </motion.div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
