import { Bot, InlineKeyboard, Keyboard } from 'grammy'
import { queryAll, queryOne, runSql } from './db.js'

let bot = null
let botStatus = {
  online: false,
  username: process.env.VITE_TELEGRAM_BOT_USERNAME || 'NuriMehmoncikBot',
  firstName: 'NuriMehmoncik',
  lastError: null,
}
let lastSeenChat = null
const userStates = new Map() // for #NM-... lookup

function getSettings() {
  return queryOne('SELECT * FROM telegram_settings WHERE id = 1') || {
    admin_chat_id: '',
    notify_new_booking: 1,
    notify_contact: 1,
    notify_checkin_checkout: 1,
    notify_payment: 1,
  }
}

function logTelegram(eventType, chatId, preview, status = 'sent') {
  try {
    runSql(
      'INSERT INTO telegram_logs (event_type, chat_id, message_preview, status) VALUES (?, ?, ?, ?)',
      [eventType, String(chatId || ''), String(preview).slice(0, 300), status]
    )
  } catch (e) {
    console.error('Telegram log error:', e.message)
  }
}

export function getTelegramStatus() {
  return {
    ...botStatus,
    hasToken: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    lastSeenChat,
  }
}

export async function detectAdminChatId() {
  if (lastSeenChat?.chatId) {
    runSql('UPDATE telegram_settings SET admin_chat_id = ?, updated_at = datetime("now") WHERE id = 1', [
      String(lastSeenChat.chatId),
    ])
    return { ok: true, chatId: String(lastSeenChat.chatId), user: lastSeenChat }
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) return { ok: false, error: 'TELEGRAM_BOT_TOKEN topilmadi' }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=20`)
    const data = await res.json()
    if (!data.ok) {
      return {
        ok: false,
        error: 'Botga Telegramda /start yuboring, so‘ngra qayta urinib ko‘ring.',
      }
    }
    const updates = data.result || []
    for (let i = updates.length - 1; i >= 0; i--) {
      const msg = updates[i].message || updates[i].callback_query?.message
      if (msg?.chat?.id) {
        const chatId = String(msg.chat.id)
        const user = {
          chatId,
          username: msg.from?.username || msg.chat.username || '',
          firstName: msg.from?.first_name || msg.chat.first_name || 'Admin',
        }
        lastSeenChat = user
        runSql('UPDATE telegram_settings SET admin_chat_id = ?, updated_at = datetime("now") WHERE id = 1', [chatId])
        return { ok: true, chatId, user }
      }
    }
    return { ok: false, error: 'Hali hech kim botga /start yozmagan. Avval botga /start yuboring.' }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

async function sendToAdmin(eventType, htmlText, replyMarkup = undefined) {
  const settings = getSettings()
  const chatId = settings.admin_chat_id
  if (!bot || !chatId) {
    logTelegram(eventType, chatId || 'NO_CHAT_ID', htmlText, 'skipped')
    return { ok: false, reason: 'Admin Chat ID ulanmagan' }
  }
  try {
    await bot.api.sendMessage(chatId, htmlText, {
      parse_mode: 'HTML',
      reply_markup: replyMarkup,
    })
    logTelegram(eventType, chatId, htmlText.replace(/<[^>]+>/g, ''), 'sent')
    return { ok: true }
  } catch (err) {
    logTelegram(eventType, chatId, err.message, 'failed')
    return { ok: false, error: err.message }
  }
}

export async function sendTestMessage(targetChatId) {
  const settings = getSettings()
  const chatId = targetChatId || settings.admin_chat_id
  if (!bot) return { ok: false, error: 'Telegram bot ishga tushmagan' }
  if (!chatId) return { ok: false, error: 'Admin Chat ID kiritilmagan' }
  const text =
    `✨ <b>NuriMehmoncik — Test Xabari</b>\n\n` +
    `✅ Telegram Bot va PMS tizimi muvaffaqiyatli bog‘landi!\n` +
    `🕒 Vaqt: <code>${new Date().toLocaleString('uz-UZ')}</code>`
  try {
    await bot.api.sendMessage(chatId, text, { parse_mode: 'HTML' })
    logTelegram('test_message', chatId, 'Test xabari yuborildi', 'sent')
    return { ok: true }
  } catch (err) {
    logTelegram('test_message', chatId, err.message, 'failed')
    return { ok: false, error: err.message }
  }
}

export async function notifyNewBooking(booking, room, guest) {
  const settings = getSettings()
  if (!settings.notify_new_booking) return
  const servicesList = (() => {
    try {
      const arr = JSON.parse(booking.services_json || '[]')
      return arr.length ? arr.join(', ') : 'Yo‘q'
    } catch {
      return 'Yo‘q'
    }
  })()

  const text =
    `🏨 <b>YANGI BRON — NuriMehmoncik</b>\n\n` +
    `🆔 <b>Bron ID:</b> <code>${booking.booking_code}</code>\n` +
    `👤 <b>Mehmon:</b> ${guest.full_name}\n` +
    `📞 <b>Telefon:</b> ${guest.phone}\n` +
    `🛏 <b>Xona:</b> #${room.room_number} — ${room.name} (${room.type})\n` +
    `📅 <b>Sanalar:</b> ${booking.check_in} → ${booking.check_out} (${booking.nights} kecha)\n` +
    `👥 <b>Mehmonlar:</b> ${booking.guests_count} kishi\n` +
    `✨ <b>Xizmatlar:</b> ${servicesList}\n` +
    `🎟 <b>Promo-kod:</b> ${booking.promo_code || '—'}\n` +
    `💰 <b>Umumiy summa:</b> <b>$${Number(booking.total_price).toFixed(2)}</b>\n` +
    `📝 <b>Izoh:</b> ${booking.notes || '—'}`

  const kb = new InlineKeyboard()
    .text('✅ Tasdiqlash', `confirm_booking:${booking.id}`)
    .text('❌ Bekor qilish', `cancel_booking:${booking.id}`)
    .row()
    .text('📞 Aloqaga chiqish', `call_guest:${booking.id}`)

  return sendToAdmin('new_booking', text, kb)
}

export async function notifyContactMessage({ name, phone, email, message }) {
  const settings = getSettings()
  if (!settings.notify_contact) return
  const text =
    `📩 <b>YANGI ALOQA XABARI — NuriMehmoncik</b>\n\n` +
    `👤 <b>Ism:</b> ${name}\n` +
    `📞 <b>Telefon:</b> ${phone}\n` +
    `📧 <b>Email:</b> ${email || '—'}\n` +
    `💬 <b>Xabar:</b>\n${message}`
  return sendToAdmin('contact_message', text)
}

export async function notifyCheckInOut(action, booking, room, guest) {
  const settings = getSettings()
  if (!settings.notify_checkin_checkout) return
  const emoji = action === 'check_in' ? '🛎️' : '🧳'
  const title = action === 'check_in' ? 'MEHMON JOYLASHDI (CHECK-IN)' : 'MEHMON CHIQIB KETDI (CHECK-OUT)'
  const text =
    `${emoji} <b>${title}</b>\n\n` +
    `🆔 <b>Bron:</b> <code>${booking.booking_code}</code>\n` +
    `👤 <b>Mehmon:</b> ${guest.full_name} (${guest.phone})\n` +
    `🛏 <b>Xona:</b> #${room.room_number} — ${room.name}\n` +
    `💵 <b>To‘langan:</b> $${Number(booking.paid_amount).toFixed(2)} / $${Number(booking.total_price).toFixed(2)}`
  return sendToAdmin(action, text)
}

export async function notifyPayment(payment, booking, guest) {
  const settings = getSettings()
  if (!settings.notify_payment) return
  const methodLabel = payment.method === 'cash' ? 'Naqd pul' : 'Plastik karta'
  const remaining = Math.max(0, Number(booking.total_price) - Number(booking.paid_amount))
  const text =
    `💳 <b>TO‘LOV QABUL QILINDI — NuriMehmoncik</b>\n\n` +
    `🆔 <b>Bron:</b> <code>${booking.booking_code}</code>\n` +
    `👤 <b>Mehmon:</b> ${guest.full_name}\n` +
    `💰 <b>Summa:</b> <b>+$${Number(payment.amount).toFixed(2)}</b> (${methodLabel})\n` +
    `📊 <b>Qolgan qarzdorlik:</b> $${remaining.toFixed(2)}`
  return sendToAdmin('payment', text)
}

export async function sendDailyReport(targetChatId) {
  const stats = buildStatsSummary()
  const text =
    `📊 <b>KUNLIK MOLIYAVIY HISOBOT — NuriMehmoncik</b>\n` +
    `📅 <i>${new Date().toLocaleDateString('uz-UZ')}</i>\n\n` +
    `🏨 <b>Jami xonalar:</b> ${stats.totalRooms}\n` +
    `🟢 <b>Bo‘sh:</b> ${stats.availableRooms} | 🔴 <b>Band:</b> ${stats.occupiedRooms} | 🟡 <b>Tozalanmoqda:</b> ${stats.cleaningRooms}\n` +
    `📈 <b>Bandlik darajasi:</b> ${stats.occupancyRate}%\n` +
    `🛬 <b>Bugun keluvchilar:</b> ${stats.todayArrivals}\n` +
    `🛫 <b>Bugun ketuvchilar:</b> ${stats.todayDepartures}\n` +
    `💵 <b>Bugungi tushum:</b> <b>$${stats.todayRevenue.toFixed(2)}</b>\n` +
    `💎 <b>Oylik tushum:</b> <b>$${stats.monthlyRevenue.toFixed(2)}</b>`

  if (targetChatId && bot) {
    await bot.api.sendMessage(targetChatId, text, { parse_mode: 'HTML' })
    logTelegram('daily_report', targetChatId, 'Kunlik hisobot yuborildi', 'sent')
    return { ok: true }
  }
  return sendToAdmin('daily_report', text)
}

export function buildStatsSummary() {
  const totalRooms = queryOne('SELECT COUNT(*) AS c FROM rooms').c
  const availableRooms = queryOne("SELECT COUNT(*) AS c FROM rooms WHERE status = 'available'").c
  const occupiedRooms = queryOne("SELECT COUNT(*) AS c FROM rooms WHERE status = 'occupied'").c
  const cleaningRooms = queryOne("SELECT COUNT(*) AS c FROM rooms WHERE status = 'cleaning'").c
  const today = new Date().toISOString().slice(0, 10)
  const monthPrefix = today.slice(0, 7)

  const todayArrivals = queryOne(
    "SELECT COUNT(*) AS c FROM bookings WHERE check_in = ? AND status != 'cancelled'",
    [today]
  ).c
  const todayDepartures = queryOne(
    "SELECT COUNT(*) AS c FROM bookings WHERE check_out = ? AND status != 'cancelled'",
    [today]
  ).c
  const todayRevenue =
    queryOne("SELECT COALESCE(SUM(amount), 0) AS s FROM payments WHERE substr(payment_date, 1, 10) = ?", [today]).s || 0
  const monthlyRevenue =
    queryOne("SELECT COALESCE(SUM(amount), 0) AS s FROM payments WHERE substr(payment_date, 1, 7) = ?", [monthPrefix]).s || 0
  const totalBookings = queryOne("SELECT COUNT(*) AS c FROM bookings WHERE status != 'cancelled'").c
  const occupancyRate = totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0

  return {
    totalRooms,
    availableRooms,
    occupiedRooms,
    cleaningRooms,
    todayArrivals,
    todayDepartures,
    todayRevenue,
    monthlyRevenue,
    totalBookings,
    occupancyRate,
  }
}

export async function startTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) {
    botStatus.lastError = 'TELEGRAM_BOT_TOKEN .env faylida topilmadi'
    console.warn('⚠️ TELEGRAM_BOT_TOKEN topilmadi, bot ishga tushirilmadi.')
    return
  }

  bot = new Bot(token)

  bot.use(async (ctx, next) => {
    if (ctx.chat?.id) {
      lastSeenChat = {
        chatId: String(ctx.chat.id),
        username: ctx.from?.username || '',
        firstName: ctx.from?.first_name || 'Foydalanuvchi',
      }
    }
    await next()
  })

  const mainMenu = new Keyboard()
    .text('🛏 Xonalar va Narxlar')
    .text('📅 Tezkor Bron Qilish')
    .row()
    .text('🔎 Bronimni Tekshirish')
    .text('📍 Manzil va Aloqa')
    .resized()

  bot.command('start', async (ctx) => {
    await ctx.reply(
      `✨ <b>NuriMehmoncik</b> — 5 Yulduzli Hashamatli Mehmonxonaga xush kelibsiz!\n\n` +
        `Sizning shaxsiy konsyerjingiz xizmatingizda. Quyidagi menyudan kerakli bo‘limni tanlang:`,
      { parse_mode: 'HTML', reply_markup: mainMenu }
    )
  })

  bot.hears('🛏 Xonalar va Narxlar', async (ctx) => {
    const types = ['Standard', 'Deluxe', 'Family', 'VIP', 'Luxury']
    const lines = types.map((t) => {
      const stats = queryOne(
        `SELECT MIN(price_per_night) AS minPrice, MAX(price_per_night) AS maxPrice,
         SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS freeCount,
         COUNT(*) AS totalCount
         FROM rooms WHERE type = ?`,
        [t]
      )
      return `• <b>${t}</b>: $${stats.minPrice}–$${stats.maxPrice}/kecha (${stats.freeCount}/${stats.totalCount} bo‘sh)`
    })

    await ctx.reply(
      `🏨 <b>NuriMehmoncik Xonalar Katalogi</b>\n\n` +
        lines.join('\n') +
        `\n\n✨ Har bir xonada tezkor Wi-Fi, 4K Smart TV, iqlim nazorati va 24/7 konsyerj xizmati mavjud.`,
      { parse_mode: 'HTML' }
    )
  })

  bot.hears('📅 Tezkor Bron Qilish', async (ctx) => {
    const freeRooms = queryAll(
      "SELECT room_number, name, type, price_per_night FROM rooms WHERE status = 'available' ORDER BY floor ASC LIMIT 5"
    )
    const list = freeRooms
      .map((r) => `• #${r.room_number} <b>${r.name}</b> (${r.type}) — <b>$${r.price_per_night}</b>`)
      .join('\n')

    await ctx.reply(
      `📅 <b>Tezkor Bron Qilish</b>\n\n` +
        `Hozirda bo‘sh eng sara xonalar:\n${list || 'Barcha xonalar band'}\n\n` +
        `🌐 Sayt orqali 3D VIP Karta va <code>NURI10</code> (-10%) promo-kodi bilan bron qilish uchun:\n` +
        `👉 http://localhost:5173/booking`,
      { parse_mode: 'HTML' }
    )
  })

  bot.hears('🔎 Bronimni Tekshirish', async (ctx) => {
    userStates.set(ctx.chat.id, 'awaiting_booking_code')
    await ctx.reply(
      `🔎 Iltimos, bron kodingizni yuboring (masalan: <code>#NM-2026-D001</code>):`,
      { parse_mode: 'HTML' }
    )
  })

  bot.hears('📍 Manzil va Aloqa', async (ctx) => {
    await ctx.reply(
      `📍 <b>NuriMehmoncik Luxury Hotel</b>\n\n` +
        `🏛 Manzil: Toshkent sh., Amir Temur shoh ko‘chasi, 108-uy\n` +
        `📞 Telefon: +998 71 200 77 00\n` +
        `🕒 Ish vaqti: 24/7 Resepshn va Konsyerj\n` +
        `🌐 Sayt: http://localhost:5173`,
      { parse_mode: 'HTML' }
    )
    await ctx.replyWithLocation(41.311081, 69.240562)
  })

  bot.command('stats', async (ctx) => {
    const settings = getSettings()
    if (settings.admin_chat_id && String(ctx.chat.id) !== String(settings.admin_chat_id)) {
      return ctx.reply('⛔ Bu buyruq faqat Admin uchun.')
    }
    await sendDailyReport(ctx.chat.id)
  })

  bot.command('bookings', async (ctx) => {
    const settings = getSettings()
    if (settings.admin_chat_id && String(ctx.chat.id) !== String(settings.admin_chat_id)) {
      return ctx.reply('⛔ Bu buyruq faqat Admin uchun.')
    }
    const rows = queryAll(`
      SELECT b.booking_code, b.check_in, b.check_out, b.total_price, b.status, r.room_number, g.full_name
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN guests g ON b.guest_id = g.id
      ORDER BY b.id DESC LIMIT 6
    `)
    if (!rows.length) return ctx.reply('Hozircha bronlar yo‘q.')
    const text = rows
      .map(
        (b) =>
          `• <code>${b.booking_code}</code> | #${b.room_number} | ${b.full_name}\n  📅 ${b.check_in} → ${b.check_out} | $${b.total_price} | <b>${b.status}</b>`
      )
      .join('\n\n')
    await ctx.reply(`📋 <b>Oxirgi Bronlar:</b>\n\n${text}`, { parse_mode: 'HTML' })
  })

  bot.on('callback_query:data', async (ctx) => {
    const data = ctx.callbackQuery.data || ''
    const [action, idStr] = data.split(':')
    const bookingId = Number(idStr)
    const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [bookingId])

    if (!booking) {
      return ctx.answerCallbackQuery({ text: 'Bron topilmadi', show_alert: true })
    }

    if (action === 'confirm_booking') {
      runSql("UPDATE bookings SET status = 'confirmed' WHERE id = ?", [bookingId])
      runSql(
        'INSERT INTO audit_logs (username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        ['telegram_admin', 'confirm_booking', 'booking', String(bookingId), `Telegramdan tasdiqlandi: ${booking.booking_code}`]
      )
      await ctx.answerCallbackQuery({ text: '✅ Bron tasdiqlandi!' })
      await ctx.editMessageReplyMarkup({ reply_markup: undefined })
      await ctx.reply(`✅ Bron <code>${booking.booking_code}</code> Telegram orqali tasdiqlandi.`, { parse_mode: 'HTML' })
    } else if (action === 'cancel_booking') {
      runSql("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [bookingId])
      runSql("UPDATE rooms SET status = 'available' WHERE id = ?", [booking.room_id])
      runSql(
        'INSERT INTO audit_logs (username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        ['telegram_admin', 'cancel_booking', 'booking', String(bookingId), `Telegramdan bekor qilindi: ${booking.booking_code}`]
      )
      await ctx.answerCallbackQuery({ text: '❌ Bron bekor qilindi!' })
      await ctx.editMessageReplyMarkup({ reply_markup: undefined })
      await ctx.reply(`❌ Bron <code>${booking.booking_code}</code> bekor qilindi.`, { parse_mode: 'HTML' })
    } else if (action === 'call_guest') {
      const guest = queryOne('SELECT full_name, phone FROM guests WHERE id = ?', [booking.guest_id])
      await ctx.answerCallbackQuery({ text: `📞 ${guest?.phone || 'Telefon topilmadi'}` })
      await ctx.reply(`📞 Mehmon: <b>${guest?.full_name}</b>\nTelefon: <code>${guest?.phone}</code>`, { parse_mode: 'HTML' })
    }
  })

  bot.on('message:text', async (ctx) => {
    const text = ctx.message.text.trim()
    if (userStates.get(ctx.chat.id) === 'awaiting_booking_code' || text.toUpperCase().startsWith('#NM-') || text.toUpperCase().startsWith('NM-')) {
      userStates.delete(ctx.chat.id)
      const normalized = text.startsWith('#') ? text.toUpperCase() : `#${text.toUpperCase()}`
      const b = queryOne(
        `SELECT b.*, r.room_number, r.name AS room_name, g.full_name
         FROM bookings b
         JOIN rooms r ON b.room_id = r.id
         JOIN guests g ON b.guest_id = g.id
         WHERE UPPER(b.booking_code) = ?`,
        [normalized]
      )
      if (!b) {
        return ctx.reply(`❌ <code>${normalized}</code> kodli bron topilmadi. Kodni tekshirib qayta yuboring.`, { parse_mode: 'HTML' })
      }
      const debt = Math.max(0, Number(b.total_price) - Number(b.paid_amount))
      return ctx.reply(
        `🔎 <b>Bron Ma'lumoti:</b>\n\n` +
          `🆔 Kod: <code>${b.booking_code}</code>\n` +
          `👤 Mehmon: ${b.full_name}\n` +
          `🛏 Xona: #${b.room_number} — ${b.room_name}\n` +
          `📅 Sanalar: ${b.check_in} → ${b.check_out} (${b.nights} kecha)\n` +
          `📌 Holati: <b>${b.status.toUpperCase()}</b>\n` +
          `💰 Jami: $${Number(b.total_price).toFixed(2)} | Qolgan to‘lov: <b>$${debt.toFixed(2)}</b>`,
        { parse_mode: 'HTML' }
      )
    }
  })

  bot.catch((err) => {
    console.error('Telegram bot error:', err.message)
    botStatus.lastError = err.message
  })

  try {
    const me = await bot.api.getMe()
    botStatus.online = true
    botStatus.username = me.username
    botStatus.firstName = me.first_name
    botStatus.lastError = null
    bot.start({ drop_pending_updates: false })
    console.log(`🤖 Telegram Bot @${me.username} muvaffaqiyatli ishga tushdi!`)
  } catch (err) {
    botStatus.online = false
    botStatus.lastError = err.message
    console.error('⚠️ Telegram Bot ulanish xatosi:', err.message)
  }
}
