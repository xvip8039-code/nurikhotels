import { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminCalendar() {
  const { adminFetch } = useApp()
  const [rooms, setRooms] = useState([])
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    adminFetch('/api/admin/calendar')
      .then((r) => r.json())
      .then((d) => {
        setRooms(d.rooms || [])
        setBookings(d.bookings || [])
      })
      .catch(() => {})
  }, [])

  // Generate 14 days starting from 2 days ago
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 2 + i)
    return d.toISOString().slice(0, 10)
  })

  const getBookingForCell = (roomId, dateStr) => {
    return bookings.find((b) => b.room_id === roomId && b.check_in <= dateStr && b.check_out > dateStr)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-text">Vizual Bandlik Kalendari</h1>
        <p className="text-xs opacity-65 mt-1">14 kunlik xonalar kesimidagi bandlik jadvali (Timeline)</p>
      </div>

      <div className="rounded-3xl glass border border-gold/25 p-5 overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b border-gold/20">
              <th className="py-3 px-3 text-left sticky left-0 bg-[var(--bg-soft)] z-10">Xona</th>
              {days.map((d) => (
                <th key={d} className="py-3 px-2 text-center font-mono opacity-75">
                  {d.slice(5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rooms.map((rm) => (
              <tr key={rm.id} className="border-b border-gold/10">
                <td className="py-2.5 px-3 font-medium sticky left-0 bg-[var(--bg-soft)] z-10 whitespace-nowrap">
                  <span className="text-gold font-mono">#{rm.room_number}</span> {rm.type}
                </td>
                {days.map((day) => {
                  const bk = getBookingForCell(rm.id, day)
                  const color =
                    bk?.status === 'checked_in'
                      ? 'bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                      : bk?.status === 'confirmed'
                      ? 'bg-gold/30 border-gold/60 text-gold-light'
                      : bk
                      ? 'bg-amber-500/30 border-amber-400/50 text-amber-200'
                      : ''
                  return (
                    <td key={day} className="p-1 text-center">
                      {bk ? (
                        <div
                          title={`${bk.booking_code} — ${bk.guest_name} (${bk.status})`}
                          className={`rounded-lg border px-1.5 py-1 text-[10px] truncate max-w-[76px] ${color}`}
                        >
                          {bk.guest_name.split(' ')[0]}
                        </div>
                      ) : (
                        <div className="h-6 rounded-lg bg-white/[0.03]" />
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
