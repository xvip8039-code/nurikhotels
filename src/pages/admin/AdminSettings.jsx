import { useEffect, useState } from 'react'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminSettings() {
  const { adminFetch, adminUser, showToast } = useApp()
  const [data, setData] = useState({ promos: [], reviews: [], services: [], auditLogs: [] })
  const [code, setCode] = useState('')
  const [discount, setDiscount] = useState(10)

  const load = () => {
    adminFetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setData(d))
  }

  useEffect(() => { load() }, [])

  const addPromo = async (e) => {
    e.preventDefault()
    const res = await adminFetch('/api/admin/promos', {
      method: 'POST',
      body: JSON.stringify({ code, discount_percent: Number(discount) }),
    })
    if (res.ok) {
      showToast('Promo-kod qo‘shildi!', 'success')
      setCode('')
      load()
    }
  }

  const delPromo = async (id) => {
    await adminFetch(`/api/admin/promos/${id}`, { method: 'DELETE' })
    load()
  }

  const moderateReview = async (id, status) => {
    await adminFetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    showToast('Fikr holati yangilandi', 'info')
    load()
  }

  const clearDemo = async () => {
    if (!confirm('Barcha DEMO yorliqli namunaviy bronlar, mehmonlar va to‘lovlarni o‘chirishni tasdiqlaysizmi?')) return
    const res = await adminFetch('/api/admin/clear-demo', { method: 'POST' })
    if (res.ok) {
      showToast('Barcha DEMO ma’lumotlar tozalandi!', 'success')
      load()
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-text">Sozlamalar va Audit Log</h1>
          <p className="text-xs opacity-65 mt-1">Promo-kodlar, fikrlar moderatsiyasi, harakatlar tarixi va Demo tozalash</p>
        </div>
        {adminUser?.role === 'super_admin' && (
          <button
            onClick={clearDemo}
            className="rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40 px-5 py-2.5 text-xs font-semibold hover:bg-rose-500/30"
          >
            <Trash2 size={14} className="inline mr-1.5" /> DEMO Ma'lumotlarni Tozalash
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Promo Codes */}
        <div className="rounded-3xl glass border border-gold/25 p-6 space-y-4">
          <h3 className="font-display text-2xl">Promo-kodlar</h3>
          {adminUser?.role === 'super_admin' && (
            <form onSubmit={addPromo} className="flex gap-2">
              <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="KOD (mas: VIP25)" className="flex-1 rounded-xl bg-black/25 border border-gold/25 px-3 py-2 text-xs uppercase" />
              <input required type="number" min="1" max="90" value={discount} onChange={(e) => setDiscount(e.target.value)} className="w-20 rounded-xl bg-black/25 border border-gold/25 px-3 py-2 text-xs" />
              <button type="submit" className="btn-gold !py-2 !px-4 text-xs"><Plus size={14} /></button>
            </form>
          )}
          <div className="space-y-2 text-xs">
            {data.promos.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-black/20 px-4 py-2.5 border border-gold/15">
                <div>
                  <span className="font-mono font-bold text-gold-light">{p.code}</span>
                  <span className="ml-3 opacity-75">-{p.discount_percent}% ({p.usage_count} marta ishlatilgan)</span>
                </div>
                {adminUser?.role === 'super_admin' && (
                  <button onClick={() => delPromo(p.id)} className="text-rose-400 hover:text-rose-300"><Trash2 size={14} /></button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Reviews Moderation */}
        <div className="rounded-3xl glass border border-gold/25 p-6 space-y-4">
          <h3 className="font-display text-2xl">Fikrlar Moderatsiyasi</h3>
          <div className="space-y-2.5 max-h-64 overflow-y-auto text-xs">
            {data.reviews.map((rv) => (
              <div key={rv.id} className="rounded-xl bg-black/20 p-3 border border-gold/15 flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {rv.author_name}
                    {rv.is_demo === 1 && <span className="ml-2 px-1.5 py-0.5 rounded bg-gold/20 text-[9px] text-gold">DEMO</span>}
                  </div>
                  <p className="opacity-75 mt-1">{rv.comment}</p>
                  <span className="text-[10px] uppercase text-gold">{rv.status}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => moderateReview(rv.id, 'approved')} className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300"><Check size={13} /></button>
                  <button onClick={() => moderateReview(rv.id, 'rejected')} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300"><X size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-3xl glass border border-gold/25 p-6 space-y-4">
        <h3 className="font-display text-2xl">Harakatlar Tarixi (Audit Log)</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
          {data.auditLogs.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/20 px-4 py-2 border border-gold/10">
              <div>
                <span className="text-gold font-semibold">{a.username}</span> • <span className="uppercase">{a.action}</span> — <span className="opacity-80">{a.details}</span>
              </div>
              <span className="opacity-50 text-[11px]">{a.created_at}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
