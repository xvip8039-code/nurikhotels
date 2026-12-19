import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, ShieldCheck, User, ArrowLeft } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminLogin() {
  const { loginAdmin, showToast } = useApp()
  const navigate = useNavigate()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Kirish xatosi', 'warning')
      } else {
        loginAdmin(data.token, data.user)
        showToast(`Xush kelibsiz, ${data.user.full_name}!`, 'success')
        navigate('/admin/dashboard')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-5 py-20">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md rounded-3xl glass border border-gold/40 p-8 space-y-6 shadow-2xl"
      >
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline">
          <ArrowLeft size={13} /> Saytga qaytish
        </Link>

        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gold/15 border border-gold/40 grid place-items-center text-gold">
            <ShieldCheck size={28} />
          </div>
          <h1 className="font-display text-3xl gold-text">NuriMehmoncik PMS</h1>
          <p className="text-xs opacity-70">Boshqaruv paneliga xavfsiz kirish (Super Admin / Resepshn)</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1 text-xs">
            <span className="opacity-75">Foydalanuvchi nomi</span>
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gold" />
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-2xl bg-black/25 border border-gold/25 pl-10 pr-4 py-3 text-sm outline-none focus:border-gold"
              />
            </div>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="opacity-75">Parol</span>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gold" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-black/25 border border-gold/25 pl-10 pr-4 py-3 text-sm outline-none focus:border-gold"
              />
            </div>
          </label>
          <button type="submit" disabled={loading} className="btn-gold w-full justify-center text-sm">
            {loading ? 'Tekshirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <div className="rounded-2xl bg-gold/10 border border-gold/20 p-3.5 text-[11px] opacity-80 space-y-1">
          <div><b>Super Admin:</b> <code>admin</code> / <code>NuriAdmin2026!</code></div>
          <div><b>Resepshn:</b> <code>reception</code> / <code>NuriReception2026!</code></div>
        </div>
      </motion.div>
    </div>
  )
}
