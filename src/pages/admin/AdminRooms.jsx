import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

const STATUS_OPTS = [
  { val: 'available', label: 'Bo‘sh' },
  { val: 'occupied', label: 'Band' },
  { val: 'cleaning', label: 'Tozalanmoqda' },
  { val: 'maintenance', label: 'Ta’mirda' },
]

export default function AdminRooms() {
  const { adminFetch, adminUser, formatPrice, showToast } = useApp()
  const [rooms, setRooms] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    room_number: '',
    name: '',
    type: 'Deluxe',
    floor: 2,
    price_per_night: 200,
    capacity: 2,
    size_sqm: 45,
    description_uz: '',
  })

  const load = () => {
    adminFetch('/api/admin/rooms')
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setRooms(d))
  }

  useEffect(() => { load() }, [])

  const changeStatus = async (id, status) => {
    await adminFetch(`/api/admin/rooms/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    showToast('Xona holati yangilandi', 'success')
    load()
  }

  const updatePrice = async (rm) => {
    const newPrice = prompt(`#${rm.room_number} uchun yangi narx ($):`, rm.price_per_night)
    if (!newPrice || Number.isNaN(Number(newPrice))) return
    await adminFetch(`/api/admin/rooms/${rm.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...rm, price_per_night: Number(newPrice) }),
    })
    showToast('Narx yangilandi', 'success')
    load()
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    const res = await adminFetch('/api/admin/rooms', {
      method: 'POST',
      body: JSON.stringify(form),
    })
    if (res.ok) {
      showToast('Yangi xona qo‘shildi', 'success')
      setShowAdd(false)
      load()
    } else {
      const d = await res.json()
      showToast(d.error || 'Xatolik', 'warning')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xonani o‘chirishni tasdiqlaysizmi?')) return
    const res = await adminFetch(`/api/admin/rooms/${id}`, { method: 'DELETE' })
    if (res.ok) {
      showToast('Xona o‘chirildi', 'info')
      load()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-text">Xonalarni Boshqarish</h1>
          <p className="text-xs opacity-65 mt-1">1-klik holat almashtirish, narxlar va yangi xona qo‘shish</p>
        </div>
        {adminUser?.role === 'super_admin' && (
          <button onClick={() => setShowAdd((s) => !s)} className="btn-gold !py-2.5 !px-5 text-xs">
            <Plus size={15} /> Yangi Xona Qo‘shish
          </button>
        )}
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="rounded-3xl glass border border-gold/35 p-6 grid sm:grid-cols-3 gap-4">
          <input required placeholder="Raqam (mas: 505)" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs" />
          <input required placeholder="Xona nomi" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs">
            {['Standard', 'Deluxe', 'Family', 'VIP', 'Luxury'].map((t) => <option key={t} value={t} className="bg-obsidian">{t}</option>)}
          </select>
          <input type="number" placeholder="Qavat" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs" />
          <input type="number" placeholder="Narx ($)" value={form.price_per_night} onChange={(e) => setForm({ ...form, price_per_night: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs" />
          <input type="number" placeholder="Sig‘im" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="rounded-xl bg-black/25 border border-gold/25 px-3.5 py-2.5 text-xs" />
          <button type="submit" className="btn-gold !py-2.5 justify-center text-xs sm:col-span-3">Saqlash</button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {rooms.map((rm) => (
          <div key={rm.id} className="rounded-2xl glass border border-gold/20 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <img src={rm.day_image} alt="" className="h-16 w-20 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gold font-mono">#{rm.room_number} • {rm.type} • {rm.floor}-qavat</div>
                <div className="font-display text-xl truncate">{rm.name}</div>
                <button onClick={() => updatePrice(rm)} className="text-xs text-gold-light hover:underline">
                  {formatPrice(rm.price_per_night)} / kecha (o‘zgartirish)
                </button>
              </div>
              {adminUser?.role === 'super_admin' && (
                <button onClick={() => handleDelete(rm.id)} className="text-rose-400/70 hover:text-rose-400">
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {STATUS_OPTS.map((s) => (
                <button
                  key={s.val}
                  onClick={() => changeStatus(rm.id, s.val)}
                  className={`rounded-lg py-1.5 text-[10px] font-medium border transition-colors ${
                    rm.status === s.val
                      ? 'bg-gold text-obsidian border-gold font-bold'
                      : 'border-gold/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
