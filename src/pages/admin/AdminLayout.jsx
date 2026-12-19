import { useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BedDouble,
  Bot,
  CalendarDays,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  ExternalLink,
} from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'
import BrandLogo from '../../components/BrandLogo.jsx'

const NAV_ITEMS = [
  ['/admin/dashboard', 'Dashboard', LayoutDashboard],
  ['/admin/calendar', 'Bandlik Kalendari', CalendarDays],
  ['/admin/rooms', 'Xonalar', BedDouble],
  ['/admin/guests', 'Mehmonlar & Bronlar', Users],
  ['/admin/finance', 'Moliya & To‘lovlar', DollarSign],
  ['/admin/telegram', 'Telegram Bot', Bot],
  ['/admin/settings', 'Sozlamalar', Settings],
]

export default function AdminLayout() {
  const { adminToken, adminUser, logoutAdmin } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    if (!adminToken) navigate('/admin/login')
  }, [adminToken, navigate])

  if (!adminToken) return null

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg)]">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-gold/20 glass p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:block mb-6">
            <div>
              <BrandLogo size="sm" />
              <div className="text-[11px] uppercase tracking-widest text-gold/75 mt-1">
                {adminUser?.role === 'super_admin' ? 'Super Admin' : 'Resepshn'}
              </div>
            </div>
            <Link to="/" className="lg:hidden text-xs text-gold flex items-center gap-1">
              Sayt <ExternalLink size={12} />
            </Link>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {NAV_ITEMS.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-gold to-gold-light text-obsidian font-semibold'
                      : 'opacity-75 hover:opacity-100 hover:bg-gold/10'
                  }`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-gold/15">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-gold/30 py-2 text-xs hover:bg-gold/10"
          >
            <ExternalLink size={14} /> Mijozlar Sayti
          </Link>
          <button
            onClick={() => {
              logoutAdmin()
              navigate('/admin/login')
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-400/30 py-2 text-xs hover:bg-rose-500/25"
          >
            <LogOut size={14} /> Chiqish
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  )
}
