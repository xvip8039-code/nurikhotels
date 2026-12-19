import { useEffect, useState } from 'react'
import { LogIn, LogOut, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminGuests() {
  const { adminFetch, formatPrice, showToast } = useApp()
  const [rows, setRows] = useState([])

  const load = () => {
    adminFetch('/api/admin/guests')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setRows(d))
  }

  useEffect(() => { load() }, [])

  const doCheckIn = async (id) => {
    await adminFetch(`/api/admin/bookings/${id}/checkin`, { method: 'POST' })
    showToast('Mehmon joylashtirildi (Check-in) va Telegramga xabar ketdi!', 'success')
    load()
  }

  const doCheckOut = async (id) => {
    await adminFetch(`/api/admin/bookings/${id}/checkout`, { method: 'POST' })
    showToast('Check-out bajarildi! Xona avtomatik Tozalanmoqda holatiga o‘tdi.', 'info')
    load()
  }

  const doCancel = async (id) => {
    await adminFetch(`/api/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    })
    showToast('Bron bekor qilindi', 'warning')
    load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-text">Mehmonlar va Bronlar</h1>
        <p className="text-xs opacity-65 mt-1">Pasport ma’lumotlari himoyalangan va maskalangan (AA ****123) holda ko‘rsatiladi</p>
      </div>

      <div className="rounded-3xl glass border border-gold/25 p-5 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[820px]">
          <thead>
            <tr className="border-b border-gold/15 opacity-60">
              <th className="py-3 pr-3">Bron</th>
              <th className="py-3 pr-3">Mehmon & Pasport</th>
              <th className="py-3 pr-3">Telefon</th>
              <th className="py-3 pr-3">Xona</th>
              <th className="py-3 pr-3">Sanalar</th>
              <th className="py-3 pr-3">To‘lov</th>
              <th className="py-3 pr-3">Holat</th>
              <th className="py-3">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-b border-gold/10">
                <td className="py-3 pr-3 font-mono text-gold-light">
                  {b.booking_code}
                  {b.is_demo === 1 && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-gold/20 text-[9px] text-gold">DEMO</span>}
                </td>
                <td className="py-3 pr-3">
                  <div className="font-semibold">{b.full_name}</div>
                  <div className="text-[11px] opacity-60">{b.nationality} • {b.passport_masked || '—'}</div>
                </td>
                <td className="py-3 pr-3">{b.phone}</td>
                <td className="py-3 pr-3 font-mono">#{b.room_number}</td>
                <td className="py-3 pr-3">{b.check_in} → {b.check_out}</td>
                <td className="py-3 pr-3">
                  <span className="text-emerald-400">{formatPrice(b.paid_amount)}</span> / {formatPrice(b.total_price)}
                </td>
                <td className="py-3 pr-3 uppercase font-semibold text-gold">{b.status}</td>
                <td className="py-3 flex items-center gap-1.5">
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <button
                      onClick={() => doCheckIn(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-1.5 hover:bg-emerald-500/30"
                    >
                      <LogIn size={12} /> Check-in
                    </button>
                  )}
                  {b.status === 'checked_in' && (
                    <button
                      onClick={() => doCheckOut(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2.5 py-1.5 hover:bg-amber-500/30"
                    >
                      <LogOut size={12} /> Check-out
                    </button>
                  )}
                  {b.status !== 'cancelled' && b.status !== 'checked_out' && (
                    <button
                      onClick={() => doCancel(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-400/30 px-2 py-1.5 hover:bg-rose-500/25"
                      title="Bekor qilish"
                    >
                      <XCircle size={12} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
