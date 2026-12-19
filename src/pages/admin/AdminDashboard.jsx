import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BedDouble, CheckCircle2, DollarSign, Users, CalendarCheck, Sparkles } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminDashboard() {
  const { adminFetch, formatPrice } = useApp()
  const [data, setData] = useState(null)

  useEffect(() => {
    adminFetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
  }, [])

  if (!data) {
    return <div className="p-10 text-center opacity-70">Dashboard yuklanmoqda...</div>
  }

  const { stats, revenueByDay, roomDistribution, recentBookings } = data

  const kpis = [
    { label: 'Jami Xonalar', value: stats.totalRooms, icon: BedDouble, color: 'text-gold' },
    { label: 'Bo‘sh Xonalar', value: stats.availableRooms, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Band Xonalar', value: `${stats.occupiedRooms} (${stats.occupancyRate}%)`, icon: Users, color: 'text-rose-400' },
    { label: 'Tozalanmoqda', value: stats.cleaningRooms, icon: Sparkles, color: 'text-amber-400' },
    { label: 'Bugun Keluvchilar', value: stats.todayArrivals, icon: CalendarCheck, color: 'text-sky-400' },
    { label: 'Jami Bronlar', value: stats.totalBookings, icon: CalendarCheck, color: 'text-gold-light' },
    { label: 'Bugungi Daromad', value: formatPrice(stats.todayRevenue), icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Oylik Daromad', value: formatPrice(stats.monthlyRevenue), icon: DollarSign, color: 'text-gold' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-text">Boshqaruv Markazi (Dashboard)</h1>
        <p className="text-xs opacity-65 mt-1">Real vaqtdagi mehmonxona holati va moliyaviy ko‘rsatkichlar</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-2xl glass border border-gold/20 p-5 flex items-start justify-between"
          >
            <div>
              <div className="text-xs opacity-65">{k.label}</div>
              <div className="text-2xl font-bold mt-1.5">{k.value}</div>
            </div>
            <k.icon className={k.color} size={22} />
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-3xl glass border border-gold/20 p-6">
          <h3 className="font-display text-2xl mb-4">Daromad Dinamikasi ($)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueByDay}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip contentStyle={{ background: '#141418', border: '1px solid #D4AF37', borderRadius: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} fill="url(#goldGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl glass border border-gold/20 p-6">
          <h3 className="font-display text-2xl mb-4">Xona Turlari Bo‘yicha Bandlik</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roomDistribution}>
                <XAxis dataKey="type" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip contentStyle={{ background: '#141418', border: '1px solid #D4AF37', borderRadius: 12 }} />
                <Bar dataKey="total" name="Jami" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                <Bar dataKey="occupied" name="Band" fill="#F43F5E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="rounded-3xl glass border border-gold/20 p-6 overflow-x-auto">
        <h3 className="font-display text-2xl mb-4">Oxirgi Bronlar</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gold/15 opacity-60">
              <th className="py-3 pr-4">Kod</th>
              <th className="py-3 pr-4">Mehmon</th>
              <th className="py-3 pr-4">Xona</th>
              <th className="py-3 pr-4">Sanalar</th>
              <th className="py-3 pr-4">Summa</th>
              <th className="py-3">Holat</th>
            </tr>
          </thead>
          <tbody>
            {recentBookings.map((b) => (
              <tr key={b.id} className="border-b border-gold/10">
                <td className="py-3 pr-4 font-mono text-gold-light">
                  {b.booking_code}
                  {b.is_demo === 1 && (
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-gold/20 text-[9px] text-gold">DEMO</span>
                  )}
                </td>
                <td className="py-3 pr-4 font-medium">{b.guest_name}</td>
                <td className="py-3 pr-4">#{b.room_number}</td>
                <td className="py-3 pr-4">{b.check_in} → {b.check_out}</td>
                <td className="py-3 pr-4 font-semibold">{formatPrice(b.total_price)}</td>
                <td className="py-3 uppercase font-semibold text-gold">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
