import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { initDatabase, maskPassport, queryAll, queryOne, runSql } from './db.js'
import {
  buildStatsSummary,
  detectAdminChatId,
  getTelegramStatus,
  notifyCheckInOut,
  notifyContactMessage,
  notifyNewBooking,
  notifyPayment,
  sendDailyReport,
  sendTestMessage,
  startTelegramBot,
} from './telegram.js'

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'nurimehmoncik_ultra_secret_2026_key'

app.use(cors())
app.use(express.json({ limit: '5mb' }))

function logAudit(user, action, entityType, entityId = '', details = '') {
  try {
    runSql(
      'INSERT INTO audit_logs (user_id, username, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [user?.id || null, user?.username || 'system', action, entityType, String(entityId), details]
    )
  } catch (e) {
    console.error('Audit log error:', e.message)
  }
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Avtorizatsiya talab qilinadi' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Token yaroqsiz yoki muddati tugagan' })
  }
}

function requireSuperAdmin(req, res, next) {
  if (req.user?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Faqat Super Admin uchun ruxsat berilgan' })
  }
  next()
}

function hasDateOverlap(roomId, checkIn, checkOut) {
  const conflict = queryOne(
    `SELECT id, booking_code, check_in, check_out FROM bookings
     WHERE room_id = ?
       AND status NOT IN ('cancelled', 'checked_out')
       AND check_in < ?
       AND check_out > ?
     LIMIT 1`,
    [roomId, checkOut, checkIn]
  )
  return conflict
}

// ==================== PUBLIC ROUTES ====================

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'NuriMehmoncik PMS API', time: new Date().toISOString() })
})

app.get('/api/rooms', (req, res) => {
  const { type, floor, checkIn, checkOut, guests } = req.query
  let sql = 'SELECT * FROM rooms WHERE 1=1'
  const params = []
  if (type && type !== 'All') {
    sql += ' AND type = ?'
    params.push(type)
  }
  if (floor) {
    sql += ' AND floor = ?'
    params.push(Number(floor))
  }
  if (guests) {
    sql += ' AND capacity >= ?'
    params.push(Number(guests))
  }
  sql += ' ORDER BY floor ASC, room_number ASC'

  const rooms = queryAll(sql, params).map((r) => {
    let availableForDates = r.status === 'available'
    if (checkIn && checkOut) {
      availableForDates = r.status !== 'maintenance' && !hasDateOverlap(r.id, checkIn, checkOut)
    }
    return {
      ...r,
      amenities: JSON.parse(r.amenities_json || '[]'),
      images: JSON.parse(r.images_json || '[]'),
      availableForDates,
    }
  })
  res.json(rooms)
})

app.get('/api/rooms/:id', (req, res) => {
  const room = queryOne('SELECT * FROM rooms WHERE id = ? OR room_number = ?', [req.params.id, req.params.id])
  if (!room) return res.status(404).json({ error: 'Xona topilmadi' })
  const bookedRanges = queryAll(
    `SELECT check_in, check_out, status FROM bookings
     WHERE room_id = ? AND status NOT IN ('cancelled', 'checked_out')
     ORDER BY check_in ASC`,
    [room.id]
  )
  res.json({
    ...room,
    amenities: JSON.parse(room.amenities_json || '[]'),
    images: JSON.parse(room.images_json || '[]'),
    bookedRanges,
  })
})

app.get('/api/services', (req, res) => {
  res.json(queryAll('SELECT * FROM services WHERE is_active = 1 ORDER BY is_free DESC, id ASC'))
})

app.get('/api/reviews', (req, res) => {
  res.json(queryAll("SELECT * FROM reviews WHERE status = 'approved' ORDER BY id DESC"))
})

app.post('/api/reviews', (req, res) => {
  const { author_name, role_title, rating, comment } = req.body
  if (!author_name || !comment) return res.status(400).json({ error: 'Ism va fikr matni majburiy' })
  const r = runSql(
    "INSERT INTO reviews (author_name, role_title, rating, comment, status, is_demo) VALUES (?, ?, ?, ?, 'pending', 0)",
    [author_name, role_title || 'Mehmon', Number(rating || 5), comment]
  )
  res.status(201).json({ ok: true, id: r.lastInsertRowid, message: 'Fikringiz moderatsiyaga yuborildi!' })
})

app.post('/api/promo/validate', (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase()
  const promo = queryOne('SELECT * FROM promo_codes WHERE UPPER(code) = ? AND is_active = 1', [code])
  if (!promo) return res.status(404).json({ valid: false, error: 'Promo-kod topilmadi yoki faol emas' })
  res.json({ valid: true, code: promo.code, discount_percent: promo.discount_percent })
})

app.post('/api/bookings', async (req, res) => {
  try {
    const {
      room_id,
      full_name,
      phone,
      nationality,
      passport,
      guests_count = 1,
      check_in,
      check_out,
      services = [],
      promo_code = '',
      notes = '',
    } = req.body

    if (!room_id || !full_name || !phone || !check_in || !check_out) {
      return res.status(400).json({ error: 'Barcha majburiy maydonlarni to‘ldiring' })
    }

    const d1 = new Date(check_in)
    const d2 = new Date(check_out)
    const nights = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24))
    if (!Number.isFinite(nights) || nights <= 0) {
      return res.status(400).json({ error: 'Ketish sanasi kelish sanasidan keyin bo‘lishi kerak' })
    }

    const room = queryOne('SELECT * FROM rooms WHERE id = ?', [room_id])
    if (!room) return res.status(404).json({ error: 'Tanlangan xona topilmadi' })
    if (room.status === 'maintenance') {
      return res.status(409).json({ error: 'Bu xona hozirda ta’mirda' })
    }

    // Strict double-booking check
    const conflict = hasDateOverlap(room.id, check_in, check_out)
    if (conflict) {
      const alternatives = queryAll(
        `SELECT id, room_number, name, type, price_per_night, day_image FROM rooms
         WHERE id != ? AND status != 'maintenance'
         AND id NOT IN (
           SELECT room_id FROM bookings WHERE status NOT IN ('cancelled', 'checked_out') AND check_in < ? AND check_out > ?
         ) LIMIT 3`,
        [room.id, check_out, check_in]
      )
      return res.status(409).json({
        error: `Kechirasiz, #${room.room_number} xonasi ${conflict.check_in} — ${conflict.check_out} sanalarida band!`,
        alternatives,
      })
    }

    // Calculate pricing
    let total = room.price_per_night * nights
    const activeServices = queryAll('SELECT slug, title_uz, price FROM services WHERE is_active = 1')
    const selectedServiceTitles = []
    for (const slug of services) {
      const svc = activeServices.find((s) => s.slug === slug)
      if (svc) {
        total += Number(svc.price || 0)
        selectedServiceTitles.push(svc.title_uz)
      }
    }

    let discountAmount = 0
    let appliedPromo = ''
    if (promo_code) {
      const promo = queryOne('SELECT * FROM promo_codes WHERE UPPER(code) = ? AND is_active = 1', [
        promo_code.trim().toUpperCase(),
      ])
      if (promo) {
        discountAmount = Math.round((total * promo.discount_percent) / 100)
        total = Math.max(0, total - discountAmount)
        appliedPromo = promo.code
        runSql('UPDATE promo_codes SET usage_count = usage_count + 1 WHERE id = ?', [promo.id])
      }
    }

    // Create guest
    const guestRes = runSql(
      'INSERT INTO guests (full_name, phone, nationality, passport_raw, passport_masked, is_demo) VALUES (?, ?, ?, ?, ?, 0)',
      [full_name, phone, nationality || 'O‘zbekiston', passport || '', maskPassport(passport || '')]
    )

    const randomCode = Math.floor(1000 + Math.random() * 9000)
    const bookingCode = `#NM-2026-${randomCode}`

    const bkRes = runSql(
      `INSERT INTO bookings (booking_code, room_id, guest_id, check_in, check_out, nights, guests_count, services_json, promo_code, discount_amount, total_price, paid_amount, status, notes, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending', ?, 0)`,
      [
        bookingCode,
        room.id,
        guestRes.lastInsertRowid,
        check_in,
        check_out,
        nights,
        Number(guests_count),
        JSON.stringify(selectedServiceTitles),
        appliedPromo,
        discountAmount,
        total,
        notes,
      ]
    )

    const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [bkRes.lastInsertRowid])
    const guest = queryOne('SELECT * FROM guests WHERE id = ?', [guestRes.lastInsertRowid])

    // Send real-time Telegram notification
    notifyNewBooking(booking, room, guest).catch(() => {})

    res.status(201).json({
      ok: true,
      booking: {
        ...booking,
        room_number: room.room_number,
        room_name: room.name,
        room_type: room.type,
        floor: room.floor,
        guest_name: guest.full_name,
        guest_phone: guest.phone,
      },
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/bookings/lookup/:code', (req, res) => {
  const raw = decodeURIComponent(req.params.code).trim().toUpperCase()
  const code = raw.startsWith('#') ? raw : `#${raw}`
  const booking = queryOne(
    `SELECT b.*, r.room_number, r.name AS room_name, r.type AS room_type, r.floor, r.day_image,
            g.full_name AS guest_name, g.phone AS guest_phone
     FROM bookings b
     JOIN rooms r ON b.room_id = r.id
     JOIN guests g ON b.guest_id = g.id
     WHERE UPPER(b.booking_code) = ?`,
    [code]
  )
  if (!booking) return res.status(404).json({ error: 'Bunday kodli bron topilmadi' })
  const payments = queryAll('SELECT id, amount, method, payment_date FROM payments WHERE booking_id = ?', [booking.id])
  res.json({ ...booking, payments })
})

app.post('/api/contact', async (req, res) => {
  const { name, phone, email, message } = req.body
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Ism, telefon va xabar matni majburiy' })
  }
  await notifyContactMessage({ name, phone, email, message })
  res.json({ ok: true, message: 'Xabaringiz qabul qilindi va Telegram orqali menejerga yuborildi!' })
})

// ==================== ADMIN AUTH & PMS ROUTES ====================

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body
  const user = queryOne('SELECT * FROM users WHERE username = ?', [username])
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Login yoki parol noto‘g‘ri' })
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
    JWT_SECRET,
    { expiresIn: '12h' }
  )
  logAudit(user, 'login', 'user', user.id, 'Admin panelga kirdi')
  res.json({
    token,
    user: { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
  })
})

app.get('/api/admin/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

app.get('/api/admin/dashboard', requireAuth, (req, res) => {
  const stats = buildStatsSummary()
  const revenueByDay = queryAll(`
    SELECT substr(payment_date, 1, 10) AS date, SUM(amount) AS revenue
    FROM payments
    GROUP BY substr(payment_date, 1, 10)
    ORDER BY date ASC
    LIMIT 14
  `)
  const roomDistribution = queryAll(`
    SELECT type, COUNT(*) AS total,
           SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) AS occupied
    FROM rooms
    GROUP BY type
  `)
  const recentBookings = queryAll(`
    SELECT b.*, r.room_number, r.name AS room_name, g.full_name AS guest_name, g.phone AS guest_phone
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY b.id DESC LIMIT 6
  `)
  res.json({ stats, revenueByDay, roomDistribution, recentBookings })
})

app.get('/api/admin/calendar', requireAuth, (req, res) => {
  const rooms = queryAll('SELECT id, room_number, name, type, floor, status FROM rooms ORDER BY floor ASC, room_number ASC')
  const bookings = queryAll(`
    SELECT b.id, b.booking_code, b.room_id, b.check_in, b.check_out, b.status, b.is_demo, g.full_name AS guest_name
    FROM bookings b
    JOIN guests g ON b.guest_id = g.id
    WHERE b.status != 'cancelled'
    ORDER BY b.check_in ASC
  `)
  res.json({ rooms, bookings })
})

app.get('/api/admin/rooms', requireAuth, (req, res) => {
  const rooms = queryAll('SELECT * FROM rooms ORDER BY floor ASC, room_number ASC').map((r) => ({
    ...r,
    amenities: JSON.parse(r.amenities_json || '[]'),
    images: JSON.parse(r.images_json || '[]'),
  }))
  res.json(rooms)
})

app.post('/api/admin/rooms', requireAuth, requireSuperAdmin, (req, res) => {
  const { room_number, name, type, floor, price_per_night, capacity, size_sqm, day_image, night_image, description_uz } = req.body
  const r = runSql(
    `INSERT INTO rooms (room_number, name, type, floor, price_per_night, capacity, size_sqm, status, amenities_json, images_json, day_image, night_image, description_uz, description_ru, description_en)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?, ?, ?, ?, ?)`,
    [
      room_number,
      name,
      type,
      Number(floor),
      Number(price_per_night),
      Number(capacity),
      Number(size_sqm || 35),
      JSON.stringify(['Bepul Wi-Fi', 'Konditsioner', 'Smart TV 4K']),
      JSON.stringify([day_image || '/images/room-deluxe.jpg', night_image || '/images/room-night.jpg']),
      day_image || '/images/room-deluxe.jpg',
      night_image || '/images/room-night.jpg',
      description_uz || '',
      description_uz || '',
      description_uz || '',
    ]
  )
  logAudit(req.user, 'create_room', 'room', r.lastInsertRowid, `Xona #${room_number} qo‘shildi`)
  res.status(201).json({ ok: true, id: r.lastInsertRowid })
})

app.put('/api/admin/rooms/:id', requireAuth, (req, res) => {
  const { name, type, floor, price_per_night, capacity, status, description_uz } = req.body
  runSql(
    `UPDATE rooms SET name = ?, type = ?, floor = ?, price_per_night = ?, capacity = ?, status = ?, description_uz = ? WHERE id = ?`,
    [name, type, Number(floor), Number(price_per_night), Number(capacity), status, description_uz, req.params.id]
  )
  logAudit(req.user, 'update_room', 'room', req.params.id, `Xona yangilandi (${name})`)
  res.json({ ok: true })
})

app.patch('/api/admin/rooms/:id/status', requireAuth, (req, res) => {
  const { status } = req.body
  runSql('UPDATE rooms SET status = ? WHERE id = ?', [status, req.params.id])
  logAudit(req.user, 'change_room_status', 'room', req.params.id, `Holat: ${status}`)
  res.json({ ok: true })
})

app.delete('/api/admin/rooms/:id', requireAuth, requireSuperAdmin, (req, res) => {
  runSql('DELETE FROM rooms WHERE id = ?', [req.params.id])
  logAudit(req.user, 'delete_room', 'room', req.params.id, 'Xona o‘chirildi')
  res.json({ ok: true })
})

app.get('/api/admin/guests', requireAuth, (req, res) => {
  const rows = queryAll(`
    SELECT b.*, r.room_number, r.name AS room_name,
           g.full_name, g.phone, g.nationality, g.passport_masked
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY b.id DESC
  `)
  res.json(rows)
})

app.post('/api/admin/bookings/:id/checkin', requireAuth, async (req, res) => {
  const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [req.params.id])
  if (!booking) return res.status(404).json({ error: 'Bron topilmadi' })
  runSql("UPDATE bookings SET status = 'checked_in' WHERE id = ?", [booking.id])
  runSql("UPDATE rooms SET status = 'occupied' WHERE id = ?", [booking.room_id])
  const room = queryOne('SELECT * FROM rooms WHERE id = ?', [booking.room_id])
  const guest = queryOne('SELECT * FROM guests WHERE id = ?', [booking.guest_id])
  logAudit(req.user, 'check_in', 'booking', booking.id, `Check-in: ${booking.booking_code}`)
  notifyCheckInOut('check_in', booking, room, guest).catch(() => {})
  res.json({ ok: true })
})

app.post('/api/admin/bookings/:id/checkout', requireAuth, async (req, res) => {
  const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [req.params.id])
  if (!booking) return res.status(404).json({ error: 'Bron topilmadi' })
  runSql("UPDATE bookings SET status = 'checked_out' WHERE id = ?", [booking.id])
  // Auto-transition room to 'cleaning' after check-out
  runSql("UPDATE rooms SET status = 'cleaning' WHERE id = ?", [booking.room_id])
  const room = queryOne('SELECT * FROM rooms WHERE id = ?', [booking.room_id])
  const guest = queryOne('SELECT * FROM guests WHERE id = ?', [booking.guest_id])
  logAudit(req.user, 'check_out', 'booking', booking.id, `Check-out: ${booking.booking_code} -> Xona Tozalanmoqda`)
  notifyCheckInOut('check_out', booking, room, guest).catch(() => {})
  res.json({ ok: true })
})

app.patch('/api/admin/bookings/:id/status', requireAuth, (req, res) => {
  const { status } = req.body
  const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [req.params.id])
  if (!booking) return res.status(404).json({ error: 'Bron topilmadi' })
  runSql('UPDATE bookings SET status = ? WHERE id = ?', [status, booking.id])
  if (status === 'cancelled') {
    runSql("UPDATE rooms SET status = 'available' WHERE id = ?", [booking.room_id])
  }
  logAudit(req.user, 'update_booking_status', 'booking', booking.id, `Holat: ${status}`)
  res.json({ ok: true })
})

app.get('/api/admin/finance', requireAuth, (req, res) => {
  const payments = queryAll(`
    SELECT p.*, b.booking_code, b.total_price, b.paid_amount, g.full_name AS guest_name, r.room_number
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    JOIN guests g ON b.guest_id = g.id
    JOIN rooms r ON b.room_id = r.id
    ORDER BY p.id DESC
  `)
  const bookingsWithDebt = queryAll(`
    SELECT b.id, b.booking_code, b.total_price, b.paid_amount, b.discount_amount, b.status, b.is_demo,
           g.full_name AS guest_name, r.room_number
    FROM bookings b
    JOIN guests g ON b.guest_id = g.id
    JOIN rooms r ON b.room_id = r.id
    WHERE b.status != 'cancelled'
    ORDER BY b.id DESC
  `)
  res.json({ payments, bookings: bookingsWithDebt })
})

app.post('/api/admin/payments', requireAuth, async (req, res) => {
  const { booking_id, amount, method = 'card', note = '' } = req.body
  const numAmount = Number(amount)
  if (!booking_id || !numAmount || numAmount <= 0) {
    return res.status(400).json({ error: 'To‘lov summasi noto‘g‘ri' })
  }
  const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [booking_id])
  if (!booking) return res.status(404).json({ error: 'Bron topilmadi' })

  const pRes = runSql(
    'INSERT INTO payments (booking_id, amount, method, recorded_by, note, is_demo) VALUES (?, ?, ?, ?, ?, 0)',
    [booking.id, numAmount, method, req.user.id, note]
  )
  runSql('UPDATE bookings SET paid_amount = paid_amount + ? WHERE id = ?', [numAmount, booking.id])

  const updatedBooking = queryOne('SELECT * FROM bookings WHERE id = ?', [booking.id])
  const payment = queryOne('SELECT * FROM payments WHERE id = ?', [pRes.lastInsertRowid])
  const guest = queryOne('SELECT * FROM guests WHERE id = ?', [booking.guest_id])

  logAudit(req.user, 'record_payment', 'payment', payment.id, `+$${numAmount} (${method}) — ${booking.booking_code}`)
  notifyPayment(payment, updatedBooking, guest).catch(() => {})
  res.status(201).json({ ok: true, payment })
})

app.get('/api/admin/finance/export', requireAuth, (req, res) => {
  const rows = queryAll(`
    SELECT p.id, b.booking_code, g.full_name, r.room_number, p.amount, p.method, p.payment_date, p.is_demo
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    JOIN guests g ON b.guest_id = g.id
    JOIN rooms r ON b.room_id = r.id
    ORDER BY p.id DESC
  `)
  const header = 'ID,Bron Kodi,Mehmon,Xona,Summa ($),Usul,Sana,Demo\n'
  const csv = header + rows.map((r) => `${r.id},"${r.booking_code}","${r.full_name}",${r.room_number},${r.amount},${r.method},"${r.payment_date}",${r.is_demo}`).join('\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="nurimehmoncik-moliya.csv"')
  res.send('\uFEFF' + csv)
})

// ==================== TELEGRAM ADMIN ROUTES ====================

app.get('/api/admin/telegram', requireAuth, (req, res) => {
  const status = getTelegramStatus()
  const settings = queryOne('SELECT * FROM telegram_settings WHERE id = 1')
  const logs = queryAll('SELECT * FROM telegram_logs ORDER BY id DESC LIMIT 30')
  res.json({ status, settings, logs })
})

app.put('/api/admin/telegram/settings', requireAuth, (req, res) => {
  const { admin_chat_id, notify_new_booking, notify_contact, notify_checkin_checkout, notify_payment } = req.body
  runSql(
    `UPDATE telegram_settings SET admin_chat_id = ?, notify_new_booking = ?, notify_contact = ?, notify_checkin_checkout = ?, notify_payment = ?, updated_at = datetime('now') WHERE id = 1`,
    [
      admin_chat_id || '',
      notify_new_booking ? 1 : 0,
      notify_contact ? 1 : 0,
      notify_checkin_checkout ? 1 : 0,
      notify_payment ? 1 : 0,
    ]
  )
  logAudit(req.user, 'update_telegram_settings', 'telegram', '1', `Chat ID: ${admin_chat_id}`)
  res.json({ ok: true })
})

app.post('/api/admin/telegram/detect-chat-id', requireAuth, async (req, res) => {
  const result = await detectAdminChatId()
  if (!result.ok) return res.status(400).json(result)
  logAudit(req.user, 'detect_chat_id', 'telegram', '1', `Topildi: ${result.chatId}`)
  res.json(result)
})

app.post('/api/admin/telegram/test', requireAuth, async (req, res) => {
  const result = await sendTestMessage(req.body.chat_id)
  if (!result.ok) return res.status(400).json(result)
  res.json(result)
})

app.post('/api/admin/telegram/report', requireAuth, async (req, res) => {
  const result = await sendDailyReport()
  res.json(result)
})

// ==================== SETTINGS, PROMOS, REVIEWS, AUDIT, DEMO ====================

app.get('/api/admin/settings', requireAuth, (req, res) => {
  const promos = queryAll('SELECT * FROM promo_codes ORDER BY id DESC')
  const reviews = queryAll('SELECT * FROM reviews ORDER BY id DESC')
  const services = queryAll('SELECT * FROM services ORDER BY id ASC')
  const auditLogs = queryAll('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 40')
  res.json({ promos, reviews, services, auditLogs })
})

app.post('/api/admin/promos', requireAuth, requireSuperAdmin, (req, res) => {
  const { code, discount_percent } = req.body
  runSql('INSERT INTO promo_codes (code, discount_percent, is_active) VALUES (?, ?, 1)', [
    String(code).trim().toUpperCase(),
    Number(discount_percent),
  ])
  logAudit(req.user, 'create_promo', 'promo', code, `${discount_percent}%`)
  res.status(201).json({ ok: true })
})

app.delete('/api/admin/promos/:id', requireAuth, requireSuperAdmin, (req, res) => {
  runSql('DELETE FROM promo_codes WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

app.patch('/api/admin/reviews/:id', requireAuth, (req, res) => {
  const { status } = req.body
  runSql('UPDATE reviews SET status = ? WHERE id = ?', [status, req.params.id])
  res.json({ ok: true })
})

app.patch('/api/admin/services/:id', requireAuth, requireSuperAdmin, (req, res) => {
  const { is_active, price } = req.body
  runSql('UPDATE services SET is_active = ?, price = ? WHERE id = ?', [is_active ? 1 : 0, Number(price || 0), req.params.id])
  res.json({ ok: true })
})

app.post('/api/admin/clear-demo', requireAuth, requireSuperAdmin, (req, res) => {
  runSql('DELETE FROM payments WHERE is_demo = 1')
  runSql('DELETE FROM bookings WHERE is_demo = 1')
  runSql('DELETE FROM guests WHERE is_demo = 1')
  runSql('DELETE FROM reviews WHERE is_demo = 1')
  runSql("UPDATE rooms SET status = 'available' WHERE status = 'occupied'")
  logAudit(req.user, 'clear_demo', 'system', 'all', 'Barcha DEMO ma’lumotlar tozalandi')
  res.json({ ok: true })
})

// ==================== BOOTSTRAP ====================

async function start() {
  await initDatabase()
  await startTelegramBot()
  app.listen(PORT, () => {
    console.log(`🚀 NuriMehmoncik PMS API http://localhost:${PORT} da ishga tushdi!`)
  })
}

start()
