import { createContext, useContext, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react'

const AppContext = createContext(null)

const TRANSLATIONS = {
  uz: {
    home: 'Bosh sahifa',
    rooms: 'Xonalar',
    services: 'Xizmatlar',
    gallery: 'Galereya',
    about: 'Biz haqimizda',
    contact: 'Aloqa',
    myBooking: 'Bronni tekshirish',
    faq: 'FAQ',
    bookNow: 'Bron qilish',
    heroTag: 'TOSHKENT • 5 YULDUZLI HASHAMAT',
    heroTitle: 'Tungi Hashamat va Shohona Hordiq',
    heroSub: 'NuriMehmoncik — har bir lahzasi san’at darajasida bezatilgan, zamonaviy va o‘ynoqi hashamat maskani.',
    exploreRooms: 'Xonalarni ko‘rish',
    available: 'Bo‘sh',
    occupied: 'Band',
    cleaning: 'Tozalanmoqda',
    maintenance: 'Ta’mirda',
    perNight: '/ kecha',
    guests: 'mehmon',
    floor: 'qavat',
    compare: 'Taqqoslash',
    details: 'Batafsil',
    searchRooms: 'Xona qidirish',
    checkIn: 'Kelish sanasi',
    checkOut: 'Ketish sanasi',
    guestCount: 'Mehmonlar',
    adminPanel: 'Admin PMS',
  },
  ru: {
    home: 'Главная',
    rooms: 'Номера',
    services: 'Услуги',
    gallery: 'Галерея',
    about: 'О нас',
    contact: 'Контакты',
    myBooking: 'Проверить бронь',
    faq: 'FAQ',
    bookNow: 'Забронировать',
    heroTag: 'ТАШКЕНТ • 5 ЗВЕЗД РОСКОШИ',
    heroTitle: 'Ночная Роскошь и Королевский Отдых',
    heroSub: 'NuriMehmoncik — пространство, где каждая деталь превращена в искусство и живой интерактивный комфорт.',
    exploreRooms: 'Смотреть номера',
    available: 'Свободен',
    occupied: 'Занят',
    cleaning: 'Уборка',
    maintenance: 'Ремонт',
    perNight: '/ ночь',
    guests: 'гостя',
    floor: 'этаж',
    compare: 'Сравнить',
    details: 'Подробнее',
    searchRooms: 'Найти номер',
    checkIn: 'Заезд',
    checkOut: 'Выезд',
    guestCount: 'Гости',
    adminPanel: 'Admin PMS',
  },
  en: {
    home: 'Home',
    rooms: 'Rooms',
    services: 'Services',
    gallery: 'Gallery',
    about: 'About',
    contact: 'Contact',
    myBooking: 'My Booking',
    faq: 'FAQ',
    bookNow: 'Book Now',
    heroTag: 'TASHKENT • 5-STAR LUXURY',
    heroTitle: 'Nocturnal Elegance & Royal Serenity',
    heroSub: 'NuriMehmoncik — an extraordinary sanctuary where timeless hospitality meets playful interactive luxury.',
    exploreRooms: 'Explore Suites',
    available: 'Available',
    occupied: 'Occupied',
    cleaning: 'Cleaning',
    maintenance: 'Maintenance',
    perNight: '/ night',
    guests: 'guests',
    floor: 'floor',
    compare: 'Compare',
    details: 'Details',
    searchRooms: 'Search Rooms',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    guestCount: 'Guests',
    adminPanel: 'Admin PMS',
  },
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('nm-lang') || 'uz')
  const [currency, setCurrency] = useState(() => localStorage.getItem('nm-currency') || 'USD')
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nm-wishlist') || '[]') } catch { return [] }
  })
  const [compareList, setCompareList] = useState([])
  const [toasts, setToasts] = useState([])
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('nm-admin-token') || '')
  const [adminUser, setAdminUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nm-admin-user') || 'null') } catch { return null }
  })

  useEffect(() => { localStorage.setItem('nm-lang', lang) }, [lang])
  useEffect(() => { localStorage.setItem('nm-currency', currency) }, [currency])
  useEffect(() => { localStorage.setItem('nm-wishlist', JSON.stringify(wishlist)) }, [wishlist])

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.uz[key] || key

  const formatPrice = (usd) => {
    const val = Number(usd || 0)
    if (currency === 'UZS') {
      return `${Math.round(val * 12850).toLocaleString('uz-UZ')} so‘m`
    }
    return `$${val.toLocaleString('en-US')}`
  }

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id))
    }, 3800)
  }

  const toggleWishlist = (roomId) => {
    setWishlist((prev) => {
      const exists = prev.includes(roomId)
      const next = exists ? prev.filter((id) => id !== roomId) : [...prev, roomId]
      showToast(exists ? 'Sevimlilardan olib tashlandi' : 'Sevimlilarga qo‘shildi ♥', 'info')
      return next
    })
  }

  const toggleCompare = (room) => {
    setCompareList((prev) => {
      const exists = prev.some((r) => r.id === room.id)
      if (exists) return prev.filter((r) => r.id !== room.id)
      if (prev.length >= 3) {
        showToast('Maksimum 3 ta xonani taqqoslash mumkin', 'warning')
        return prev
      }
      showToast(`#${room.room_number} taqqoslashga qo‘shildi`, 'info')
      return [...prev, room]
    })
  }

  const clearCompare = () => setCompareList([])

  const loginAdmin = (token, user) => {
    setAdminToken(token)
    setAdminUser(user)
    localStorage.setItem('nm-admin-token', token)
    localStorage.setItem('nm-admin-user', JSON.stringify(user))
  }

  const logoutAdmin = () => {
    setAdminToken('')
    setAdminUser(null)
    localStorage.removeItem('nm-admin-token')
    localStorage.removeItem('nm-admin-user')
  }

  const adminFetch = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        ...(options.headers || {}),
      },
    })
    if (res.status === 401) {
      logoutAdmin()
    }
    return res
  }

  return (
    <AppContext.Provider
      value={{
        lang, setLang, t,
        currency, setCurrency, formatPrice,
        wishlist, toggleWishlist,
        compareList, toggleCompare, clearCompare,
        showToast,
        adminToken, adminUser, loginAdmin, logoutAdmin, adminFetch,
      }}
    >
      {children}

      {/* Floating Toasts */}
      <div className="fixed top-24 right-4 z-[120] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="pointer-events-auto glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-gold/40"
            >
              {item.type === 'warning' ? (
                <AlertTriangle className="text-amber-400 shrink-0" size={18} />
              ) : item.type === 'info' ? (
                <Info className="text-gold shrink-0" size={18} />
              ) : (
                <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />
              )}
              <span className="text-sm font-medium">{item.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
