import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Lenis from 'lenis'
import { AppProvider } from './context/AppContext.jsx'
import Preloader from './components/Preloader.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import CustomCursor from './components/CustomCursor.jsx'
import PageTransition from './components/PageTransition.jsx'
import GoldenEnvelopeSurprise from './components/GoldenEnvelopeSurprise.jsx'
import AmbientAudioWidget from './components/AmbientAudioWidget.jsx'
import FloatingConcierge from './components/FloatingConcierge.jsx'

import Home from './pages/Home.jsx'
import Rooms from './pages/Rooms.jsx'
import RoomDetail from './pages/RoomDetail.jsx'
import Booking from './pages/Booking.jsx'
import Services from './pages/Services.jsx'
import Gallery from './pages/Gallery.jsx'
import About from './pages/About.jsx'
import MyBooking from './pages/MyBooking.jsx'
import Faq from './pages/Faq.jsx'
import Contact from './pages/Contact.jsx'

import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminCalendar from './pages/admin/AdminCalendar.jsx'
import AdminRooms from './pages/admin/AdminRooms.jsx'
import AdminGuests from './pages/admin/AdminGuests.jsx'
import AdminFinance from './pages/admin/AdminFinance.jsx'
import AdminTelegram from './pages/admin/AdminTelegram.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'

export default function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState(() => localStorage.getItem('nm-theme') || 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('nm-theme', theme)
  }, [theme])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09 })
    let raf
    const loop = (t) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const toggleTheme = useCallback(
    (e) => {
      const next = theme === 'dark' ? 'light' : 'dark'
      if (!document.startViewTransition) return setTheme(next)
      const r = e?.currentTarget?.getBoundingClientRect()
      const x = r ? r.left + r.width / 2 : innerWidth - 40
      const y = r ? r.top + r.height / 2 : 40
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      document.startViewTransition(() => setTheme(next)).ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
        )
      })
    },
    [theme]
  )

  return (
    <AppProvider>
      <AnimatePresence>{loading && <Preloader onDone={() => setLoading(false)} />}</AnimatePresence>
      <CustomCursor />

      {!isAdminRoute && <Navbar theme={theme} onToggleTheme={toggleTheme} />}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/rooms" element={<PageTransition><Rooms /></PageTransition>} />
          <Route path="/rooms/:id" element={<PageTransition><RoomDetail /></PageTransition>} />
          <Route path="/booking" element={<PageTransition><Booking /></PageTransition>} />
          <Route path="/services" element={<PageTransition><Services /></PageTransition>} />
          <Route path="/gallery" element={<PageTransition><Gallery /></PageTransition>} />
          <Route path="/about" element={<PageTransition><About /></PageTransition>} />
          <Route path="/my-booking" element={<PageTransition><MyBooking /></PageTransition>} />
          <Route path="/faq" element={<PageTransition><Faq /></PageTransition>} />
          <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />

          {/* Admin PMS Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="calendar" element={<AdminCalendar />} />
            <Route path="rooms" element={<AdminRooms />} />
            <Route path="guests" element={<AdminGuests />} />
            <Route path="finance" element={<AdminFinance />} />
            <Route path="telegram" element={<AdminTelegram />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </AnimatePresence>

      {!isAdminRoute && (
        <>
          <Footer />
          <GoldenEnvelopeSurprise />
          <AmbientAudioWidget />
          <FloatingConcierge />
        </>
      )}
    </AppProvider>
  )
}
