import { useEffect, useState } from 'react'
import { Download, PlusCircle, Printer } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminFinance() {
  const { adminFetch, adminToken, formatPrice, showToast } = useApp()
  const [data, setData] = useState({ payments: [], bookings: [] })
  const [selectedBooking, setSelectedBooking] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('card')

  const load = () => {
    adminFetch('/api/admin/finance')
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        if (!selectedBooking && d.bookings?.length) setSelectedBooking(String(d.bookings[0].id))
      })
  }

  useEffect(() => { load() }, [])

  const recordPayment = async (e) => {
    e.preventDefault()
    const res = await adminFetch('/api/admin/payments', {
      method: 'POST',
      body: JSON.stringify({ booking_id: Number(selectedBooking), amount: Number(amount), method }),
    })
    if (res.ok) {
      showToast('To‘lov qabul qilindi va Telegramga yuborildi!', 'success')
      setAmount('')
      load()
    } else {
      const d = await res.json()
      showToast(d.error || 'Xatolik', 'warning')
    }
  }

  const downloadCsv = async () => {
    const res = await fetch('/api/admin/finance/export', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nurimehmoncik-moliya.csv'
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-text">To‘lovlar va Moliya</h1>
          <p className="text-xs opacity-65 mt-1">Naqd / Karta to‘lovlari, qarzdorlik hisobi va CSV/PDF eksport</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="rounded-full border border-gold/35 px-4 py-2 text-xs inline-flex items-center gap-1.5 hover:bg-gold/10">
            <Printer size={14} /> PDF Chop Etish
          </button>
          <button onClick={downloadCsv} className="btn-gold !py-2 !px-4 text-xs">
            <Download size={14} /> CSV / Excel
          </button>
        </div>
      </div>

      {/* Record Payment */}
      <form onSubmit={recordPayment} className="rounded-3xl glass border border-gold/25 p-5 grid sm:grid-cols-4 gap-3 items-end">
        <label className="block space-y-1 text-xs sm:col-span-2">
          <span className="opacity-75">Bronni tanlang</span>
          <select value={selectedBooking} onChange={(e) => setSelectedBooking(e.target.value)} className="w-full rounded-xl bg-black/25 border border-gold/25 px-3 py-2.5 text-xs">
            {data.bookings.map((b) => {
              const debt = Math.max(0, Number(b.total_price) - Number(b.paid_amount))
              return (
                <option key={b.id} value={b.id} className="bg-obsidian">
                  {b.booking_code} — {b.guest_name} (Qarz: ${debt})
                </option>
              )
            })}
          </select>
        </label>
        <label className="block space-y-1 text-xs">
          <span className="opacity-75">Summa ($)</span>
          <input required type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" className="w-full rounded-xl bg-black/25 border border-gold/25 px-3 py-2.5 text-xs" />
        </label>
        <div className="flex gap-2">
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="rounded-xl bg-black/25 border border-gold/25 px-3 py-2.5 text-xs">
            <option value="card" className="bg-obsidian">Karta</option>
            <option value="cash" className="bg-obsidian">Naqd</option>
          </select>
          <button type="submit" className="btn-gold !py-2.5 !px-4 text-xs flex-1 justify-center">
            <PlusCircle size={14} /> Qo‘shish
          </button>
        </div>
      </form>

      {/* Payments Table */}
      <div className="rounded-3xl glass border border-gold/20 p-5 overflow-x-auto">
        <h3 className="font-display text-2xl mb-4">To‘lovlar Tarixi</h3>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead>
            <tr className="border-b border-gold/15 opacity-60">
              <th className="py-2.5 pr-3">Bron</th>
              <th className="py-2.5 pr-3">Mehmon</th>
              <th className="py-2.5 pr-3">Xona</th>
              <th className="py-2.5 pr-3">Summa</th>
              <th className="py-2.5 pr-3">Usul</th>
              <th className="py-2.5">Sana</th>
            </tr>
          </thead>
          <tbody>
            {data.payments.map((p) => (
              <tr key={p.id} className="border-b border-gold/10">
                <td className="py-2.5 pr-3 font-mono text-gold-light">
                  {p.booking_code}
                  {p.is_demo === 1 && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-gold/20 text-[9px] text-gold">DEMO</span>}
                </td>
                <td className="py-2.5 pr-3">{p.guest_name}</td>
                <td className="py-2.5 pr-3">#{p.room_number}</td>
                <td className="py-2.5 pr-3 font-bold text-emerald-400">+{formatPrice(p.amount)}</td>
                <td className="py-2.5 pr-3 uppercase">{p.method === 'cash' ? 'Naqd' : 'Karta'}</td>
                <td className="py-2.5 opacity-70">{p.payment_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
