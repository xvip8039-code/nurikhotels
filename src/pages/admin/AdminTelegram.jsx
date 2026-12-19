import { useEffect, useState } from 'react'
import { Bot, CheckCircle2, RefreshCw, Send, Sparkles, Wifi, WifiOff } from 'lucide-react'
import { useApp } from '../../context/AppContext.jsx'

export default function AdminTelegram() {
  const { adminFetch, showToast } = useApp()
  const [info, setInfo] = useState(null)
  const [chatId, setChatId] = useState('')
  const [toggles, setToggles] = useState({
    notify_new_booking: true,
    notify_contact: true,
    notify_checkin_checkout: true,
    notify_payment: true,
  })

  const load = () => {
    adminFetch('/api/admin/telegram')
      .then((r) => r.json())
      .then((d) => {
        setInfo(d)
        if (d.settings) {
          setChatId(d.settings.admin_chat_id || '')
          setToggles({
            notify_new_booking: Boolean(d.settings.notify_new_booking),
            notify_contact: Boolean(d.settings.notify_contact),
            notify_checkin_checkout: Boolean(d.settings.notify_checkin_checkout),
            notify_payment: Boolean(d.settings.notify_payment),
          })
        }
      })
  }

  useEffect(() => { load() }, [])

  const saveSettings = async (e) => {
    e.preventDefault()
    await adminFetch('/api/admin/telegram/settings', {
      method: 'PUT',
      body: JSON.stringify({ admin_chat_id: chatId, ...toggles }),
    })
    showToast('Telegram sozlamalari saqlandi!', 'success')
    load()
  }

  const detectChatId = async () => {
    const res = await adminFetch('/api/admin/telegram/detect-chat-id', { method: 'POST' })
    const d = await res.json()
    if (res.ok && d.chatId) {
      setChatId(d.chatId)
      showToast(`Chat ID avtomatik topildi: ${d.chatId} (@${d.user?.username || d.user?.firstName})`, 'success')
      load()
    } else {
      showToast(d.error || 'Topilmadi. Avval Telegramda botga /start yuboring!', 'warning')
    }
  }

  const sendTest = async () => {
    const res = await adminFetch('/api/admin/telegram/test', {
      method: 'POST',
      body: JSON.stringify({ chat_id: chatId }),
    })
    const d = await res.json()
    if (res.ok) {
      showToast('Test xabari Telegramga yuborildi!', 'success')
      load()
    } else {
      showToast(d.error || 'Yuborib bo‘lmadi', 'warning')
    }
  }

  const sendReport = async () => {
    await adminFetch('/api/admin/telegram/report', { method: 'POST' })
    showToast('Kunlik moliyaviy hisobot Telegramga yuborildi!', 'success')
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-text">Telegram Bot Boshqaruv Markazi</h1>
          <p className="text-xs opacity-65 mt-1">Real-time bildirishnomalar, avtomatik Chat ID va xabarlar jurnali</p>
        </div>

        <div className="flex items-center gap-2 rounded-full glass px-4 py-2 border border-gold/30 text-xs">
          {info?.status?.online ? (
            <>
              <Wifi size={14} className="text-emerald-400" />
              <span className="text-emerald-300 font-semibold">Online • @{info.status.username}</span>
            </>
          ) : (
            <>
              <WifiOff size={14} className="text-rose-400" />
              <span className="text-rose-300">Offline</span>
            </>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={saveSettings} className="lg:col-span-6 rounded-3xl glass border border-gold/25 p-6 space-y-5">
          <div className="flex items-center gap-2 text-gold font-semibold text-sm">
            <Bot size={18} /> Admin Chat ID va Bildirishnomalar
          </div>

          <div className="space-y-2">
            <label className="text-xs opacity-75 block">Admin Chat ID</label>
            <div className="flex gap-2">
              <input
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
                placeholder="Masalan: 123456789"
                className="flex-1 rounded-xl bg-black/25 border border-gold/25 px-4 py-2.5 text-sm font-mono outline-none focus:border-gold"
              />
              <button
                type="button"
                onClick={detectChatId}
                className="rounded-xl border border-gold/40 px-3.5 py-2 text-xs text-gold hover:bg-gold/15 inline-flex items-center gap-1.5"
              >
                <RefreshCw size={13} /> Avtomatik Topish
              </button>
            </div>
            <p className="text-[11px] opacity-60">
              Telegramda <b>@{info?.status?.username || 'hostelmex_bot'}</b> ga <code>/start</code> yuboring va «Avtomatik Topish» tugmasini bosing.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              ['notify_new_booking', 'Yangi bron tushganda darhol yuborish'],
              ['notify_contact', 'Aloqa formasidan xabar kelganda yuborish'],
              ['notify_checkin_checkout', 'Check-in va Check-out amallarida yuborish'],
              ['notify_payment', 'To‘lov qabul qilinganda moliya xabari yuborish'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={toggles[key]}
                  onChange={(e) => setToggles({ ...toggles, [key]: e.target.checked })}
                  className="accent-amber-500"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button type="submit" className="btn-gold !py-2.5 !px-5 text-xs">
              <CheckCircle2 size={14} /> Saqlash
            </button>
            <button type="button" onClick={sendTest} className="rounded-full border border-gold/35 px-4 py-2.5 text-xs inline-flex items-center gap-1.5 hover:bg-gold/10">
              <Send size={13} /> Test Xabar
            </button>
            <button type="button" onClick={sendReport} className="rounded-full border border-gold/35 px-4 py-2.5 text-xs inline-flex items-center gap-1.5 hover:bg-gold/10">
              <Sparkles size={13} /> Kunlik Hisobot
            </button>
          </div>
        </form>

        {/* Logs */}
        <div className="lg:col-span-6 rounded-3xl glass border border-gold/25 p-6 space-y-4">
          <h3 className="font-display text-2xl">Yuborilgan Xabarlar Jurnali</h3>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 text-xs">
            {(info?.logs || []).length === 0 && (
              <p className="opacity-60">Hozircha xabarlar jurnali bo‘sh.</p>
            )}
            {(info?.logs || []).map((lg) => (
              <div key={lg.id} className="rounded-2xl bg-black/20 border border-gold/15 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gold uppercase">{lg.event_type}</span>
                  <span className={lg.status === 'sent' ? 'text-emerald-400' : 'text-amber-300'}>{lg.status}</span>
                </div>
                <p className="opacity-80 line-clamp-2">{lg.message_preview}</p>
                <div className="text-[10px] opacity-50">{lg.created_at}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
