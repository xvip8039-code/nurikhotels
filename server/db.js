import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import initSqlJs from 'sql.js'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_PATH = path.join(DATA_DIR, 'nurimehmoncik.db')

let db = null

export function saveDb() {
  if (!db) return
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params)
  return rows[0] || null
}

export function runSql(sql, params = []) {
  db.run(sql, params)
  const lastIdRow = queryOne('SELECT last_insert_rowid() AS id')
  saveDb()
  return { lastInsertRowid: lastIdRow ? lastIdRow.id : null }
}

export function maskPassport(passport = '') {
  const clean = String(passport).trim()
  if (!clean) return ''
  if (clean.length <= 4) return '****'
  const prefix = clean.slice(0, 2)
  const suffix = clean.slice(-3)
  return `${prefix} ****${suffix}`
}

export async function initDatabase() {
  const SQL = await initSqlJs()
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'reception',
      full_name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_number TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      floor INTEGER NOT NULL,
      price_per_night REAL NOT NULL,
      capacity INTEGER NOT NULL,
      size_sqm INTEGER DEFAULT 35,
      status TEXT NOT NULL DEFAULT 'available',
      amenities_json TEXT DEFAULT '[]',
      images_json TEXT DEFAULT '[]',
      day_image TEXT NOT NULL,
      night_image TEXT NOT NULL,
      description_uz TEXT,
      description_ru TEXT,
      description_en TEXT,
      is_featured INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS guests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      nationality TEXT DEFAULT 'O''zbekiston',
      passport_raw TEXT DEFAULT '',
      passport_masked TEXT DEFAULT '',
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      room_id INTEGER NOT NULL,
      guest_id INTEGER NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      nights INTEGER NOT NULL,
      guests_count INTEGER NOT NULL DEFAULT 1,
      services_json TEXT DEFAULT '[]',
      promo_code TEXT DEFAULT '',
      discount_amount REAL DEFAULT 0,
      total_price REAL NOT NULL,
      paid_amount REAL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT DEFAULT '',
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (room_id) REFERENCES rooms(id),
      FOREIGN KEY (guest_id) REFERENCES guests(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      method TEXT NOT NULL DEFAULT 'card',
      payment_date TEXT DEFAULT (datetime('now')),
      recorded_by INTEGER,
      note TEXT DEFAULT '',
      is_demo INTEGER DEFAULT 0,
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_uz TEXT NOT NULL,
      title_ru TEXT NOT NULL,
      title_en TEXT NOT NULL,
      description_uz TEXT NOT NULL,
      description_ru TEXT NOT NULL,
      description_en TEXT NOT NULL,
      price REAL DEFAULT 0,
      is_free INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      icon TEXT DEFAULT 'sparkles'
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_percent INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      usage_count INTEGER DEFAULT 0,
      expires_at TEXT DEFAULT '2027-12-31'
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      role_title TEXT DEFAULT 'Mehmon',
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'approved',
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS telegram_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      admin_chat_id TEXT DEFAULT '',
      notify_new_booking INTEGER DEFAULT 1,
      notify_contact INTEGER DEFAULT 1,
      notify_checkin_checkout INTEGER DEFAULT 1,
      notify_payment INTEGER DEFAULT 1,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS telegram_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      chat_id TEXT DEFAULT '',
      message_preview TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'sent',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT DEFAULT 'system',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `)

  seedInitialData()
  saveDb()
  return db
}

function seedInitialData() {
  // 1. Users
  const userCount = queryOne('SELECT COUNT(*) AS c FROM users').c
  if (userCount === 0) {
    const adminPass = process.env.ADMIN_PASS || 'NuriAdmin2026!'
    const recPass = process.env.RECEPTION_PASS || 'NuriReception2026!'
    db.run(
      'INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      [process.env.ADMIN_USER || 'admin', bcrypt.hashSync(adminPass, 10), 'super_admin', 'NuriMehmoncik Super Admin']
    )
    db.run(
      'INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      [process.env.RECEPTION_USER || 'reception', bcrypt.hashSync(recPass, 10), 'reception', 'Resepshn Menejeri']
    )
  }

  // 2. Telegram Settings
  const tgCount = queryOne('SELECT COUNT(*) AS c FROM telegram_settings').c
  if (tgCount === 0) {
    db.run('INSERT INTO telegram_settings (id, admin_chat_id) VALUES (1, ?)', [''])
  }

  // 3. Rooms (20 rooms across 5 floors)
  const roomCount = queryOne('SELECT COUNT(*) AS c FROM rooms').c
  if (roomCount === 0) {
    const roomTemplates = [
      // Floor 1 - Standard
      { num: '101', name: 'Nuri Standard Classic', type: 'Standard', floor: 1, price: 120, cap: 2, sqm: 30, status: 'available', feat: 1, day: '/images/room-standard.jpg', night: '/images/room-night.jpg',
        uz: 'Qulay king-size karavot, italyan choyshablari, tezkor Wi-Fi va sokin bog‘ manzarali klassik hashamatli xona.',
        ru: 'Уютная кровать king-size, итальянское белье, быстрый Wi-Fi и тихий вид на сад.',
        en: 'Cozy king-size bed, Italian linens, high-speed Wi-Fi, and serene courtyard views.' },
      { num: '102', name: 'Nuri Standard Serenity', type: 'Standard', floor: 1, price: 125, cap: 2, sqm: 32, status: 'occupied', feat: 0, day: '/images/room-standard.jpg', night: '/images/room-night.jpg',
        uz: 'Yumshoq yoritish, ergonomik ish stoli va marmar dush xonasiga ega nafis xona.',
        ru: 'Изысканный номер с мягким освещением, рабочим столом и мраморной душевой.',
        en: 'Refined room with ambient lighting, ergonomic desk, and marble rain shower.' },
      { num: '103', name: 'Nuri Standard Garden', type: 'Standard', floor: 1, price: 130, cap: 2, sqm: 32, status: 'available', feat: 0, day: '/images/room-standard.jpg', night: '/images/room-night.jpg',
        uz: 'Tonggi quyosh nuri tushadigan shinam xona, kofe mashinasi va Smart TV bilan.',
        ru: 'Уютный солнечный номер с кофемашиной и Smart TV.',
        en: 'Sunlit sanctuary equipped with espresso bar and 55-inch Smart TV.' },
      { num: '104', name: 'Nuri Standard Twin', type: 'Standard', floor: 1, price: 135, cap: 2, sqm: 34, status: 'cleaning', feat: 0, day: '/images/room-standard.jpg', night: '/images/room-night.jpg',
        uz: 'Ikki alohida ortopedik karavotli, ishbilarmon mehmonlar uchun ideal tanlov.',
        ru: 'Две отдельные ортопедические кровати — идеальный выбор для деловых поездок.',
        en: 'Two signature twin beds tailored for executive comfort and productivity.' },

      // Floor 2 - Deluxe
      { num: '201', name: 'Deluxe Horizon Suite', type: 'Deluxe', floor: 2, price: 195, cap: 2, sqm: 45, status: 'available', feat: 1, day: '/images/room-deluxe.jpg', night: '/images/room-night.jpg',
        uz: 'Panoramali shahar manzarasi, baxmal divan va shampan-oltin aksentli keng Deluxe xona.',
        ru: 'Панорамный вид на город, бархатный диван и просторный интерьер с золотыми акцентами.',
        en: 'Panoramic city views, velvet lounge seating, and champagne-gold accents.' },
      { num: '202', name: 'Deluxe Velvet Corner', type: 'Deluxe', floor: 2, price: 210, cap: 3, sqm: 48, status: 'available', feat: 0, day: '/images/room-deluxe.jpg', night: '/images/room-night.jpg',
        uz: 'Burchak panoramali oynalar, alohida dam olish hududi va hashamatli vanna.',
        ru: 'Угловые панорамные окна, отдельная лаунж-зона и роскошная ванна.',
        en: 'Corner panoramic glazing, private lounge alcove, and deep soaking tub.' },
      { num: '203', name: 'Deluxe Amber Studio', type: 'Deluxe', floor: 2, price: 205, cap: 2, sqm: 46, status: 'occupied', feat: 0, day: '/images/room-deluxe.jpg', night: '/images/room-night.jpg',
        uz: 'Kechki romantik yoritish ssenariysi va mini-bar bilan jihozlangan zamonaviy studiya.',
        ru: 'Современная студия с романтическим сценарием освещения и мини-баром.',
        en: 'Modern studio featuring curated evening lighting scenes and private mini-bar.' },
      { num: '204', name: 'Deluxe Executive', type: 'Deluxe', floor: 2, price: 220, cap: 3, sqm: 50, status: 'available', feat: 0, day: '/images/room-deluxe.jpg', night: '/images/room-night.jpg',
        uz: 'VIP uchrashuvlar va sokin hordiq uchun yaratilgan keng biznes-deluxe xona.',
        ru: 'Просторный бизнес-делюкс для деловых встреч и спокойного отдыха.',
        en: 'Spacious executive retreat designed for seamless work and restorative rest.' },

      // Floor 3 - Family
      { num: '301', name: 'Royal Family Residence', type: 'Family', floor: 3, price: 280, cap: 4, sqm: 68, status: 'available', feat: 1, day: '/images/room-family.jpg', night: '/images/room-night.jpg',
        uz: 'Ikki keng yotoq, bolalar uchun xavfsiz hudud va umumiy oilaviy mehmonxona zali.',
        ru: 'Две просторные спальни, безопасная зона для детей и уютная семейная гостиная.',
        en: 'Two plush sleeping quarters, family lounge, and bespoke kids welcome amenities.' },
      { num: '302', name: 'Grand Family Suite', type: 'Family', floor: 3, price: 295, cap: 5, sqm: 74, status: 'available', feat: 0, day: '/images/room-family.jpg', night: '/images/room-night.jpg',
        uz: 'Katta oilalar uchun 5 kishilik sig‘im, ikki sanuzel va panoramali balkon.',
        ru: 'Вместимость до 5 гостей, два санузла и панорамный балкон.',
        en: 'Accommodates up to 5 guests with dual marble baths and private balcony.' },
      { num: '303', name: 'Family Ivory Haven', type: 'Family', floor: 3, price: 275, cap: 4, sqm: 65, status: 'occupied', feat: 0, day: '/images/room-family.jpg', night: '/images/room-night.jpg',
        uz: 'Issiq qaymoqrang interyer, oshxona burchagi va oilaviy kino tomosha qilish uchun 65" TV.',
        ru: 'Теплый интерьер в тонах слоновой кости, мини-кухня и 65" TV.',
        en: 'Warm ivory sanctuary with kitchenette and 65-inch cinema display.' },
      { num: '304', name: 'Family Terrace Suite', type: 'Family', floor: 3, price: 310, cap: 4, sqm: 72, status: 'available', feat: 0, day: '/images/room-family.jpg', night: '/images/room-night.jpg',
        uz: 'Ochiq terrasali, shahar ustida nonushta qilish imkonini beruvchi oilaviy lyuks.',
        ru: 'Семейный люкс с открытой террасой для утренних завтраков с видом на город.',
        en: 'Family suite boasting a private open-air terrace for sunrise breakfasts.' },

      // Floor 4 - VIP
      { num: '401', name: 'Obsidian VIP Suite', type: 'VIP', floor: 4, price: 380, cap: 2, sqm: 85, status: 'available', feat: 1, day: '/images/room-vip.jpg', night: '/images/room-night.jpg',
        uz: 'Qora marmar, oltin qandil, shaxsiy bar va 24/7 shaxsiy konsyerj xizmati bilan VIP apartament.',
        ru: 'Черный мрамор, золотая люстра, собственный бар и персональный консьерж 24/7.',
        en: 'Obsidian marble walls, golden chandelier, private bar, and 24/7 butler service.' },
      { num: '402', name: 'Champagne VIP Lounge', type: 'VIP', floor: 4, price: 410, cap: 3, sqm: 92, status: 'available', feat: 0, day: '/images/room-vip.jpg', night: '/images/room-night.jpg',
        uz: 'Keng mehmonxona zali, akustik tizim va shaxsiy SPA jakuzi bilan jihozlangan VIP xona.',
        ru: 'Просторная гостиная, премиум-акустика и персональная джакузи-зона.',
        en: 'Expansive salon, Bang & Olufsen acoustics, and private hydro-spa bath.' },
      { num: '403', name: 'Diplomat VIP Residence', type: 'VIP', floor: 4, price: 430, cap: 3, sqm: 96, status: 'maintenance', feat: 0, day: '/images/room-vip.jpg', night: '/images/room-night.jpg',
        uz: 'Rasmiy mehmonlar va yuqori martabali delegatsiyalar uchun maxsus xavfsiz rezidensiya.',
        ru: 'Резиденция повышенной приватности для почетных гостей и делегаций.',
        en: 'High-privacy diplomatic residence with private meeting salon.' },
      { num: '404', name: 'Nuri Gold VIP', type: 'VIP', floor: 4, price: 420, cap: 2, sqm: 90, status: 'available', feat: 0, day: '/images/room-vip.jpg', night: '/images/room-night.jpg',
        uz: 'Tungi shahar chiroqlari ostida unutilmas romantik muhit va oltin dekoratsiya.',
        ru: 'Незабываемая романтическая атмосфера под огнями ночного города.',
        en: 'Unforgettable romantic ambiance framed by dazzling night skyline views.' },

      // Floor 5 - Luxury Suite
      { num: '501', name: 'NuriMehmoncik Penthouse', type: 'Luxury', floor: 5, price: 550, cap: 4, sqm: 140, status: 'available', feat: 1, day: '/images/room-luxury.jpg', night: '/images/room-night.jpg',
        uz: 'Mehmonxonaning eng yuqori qavatidagi shohona penthaus: 360° panorama, shaxsiy sauna va Rolls-Royce transferi.',
        ru: 'Королевский пентхаус на верхнем этаже: панорама 360°, сауна и премиум-трансфер.',
        en: 'Crown-jewel penthouse with 360° skyline views, private sauna, and chauffeur transfer.' },
      { num: '502', name: 'Imperial Gold Suite', type: 'Luxury', floor: 5, price: 520, cap: 3, sqm: 125, status: 'available', feat: 0, day: '/images/room-luxury.jpg', night: '/images/room-night.jpg',
        uz: 'Oltin va yong‘oq yog‘ochidan ishlangan interyer, shaxsiy ovqatlanish zali va marmar vanna.',
        ru: 'Интерьер из ореха и золота, приватная столовая и мраморная ванна у окна.',
        en: 'Walnut and brushed gold artistry with private dining salon and skyline tub.' },
      { num: '503', name: 'Skyline Royal Suite', type: 'Luxury', floor: 5, price: 495, cap: 2, sqm: 115, status: 'occupied', feat: 0, day: '/images/room-luxury.jpg', night: '/images/room-night.jpg',
        uz: 'Bulutlar ustidagi sokinlik, shaxsiy kutubxona va tungi yulduzli osmon terrasasi.',
        ru: 'Тишина над облаками, личная библиотека и терраса под звездным небом.',
        en: 'Tranquility above the clouds with private library and stargazing terrace.' },
      { num: '504', name: 'Sovereign Ambassador Suite', type: 'Luxury', floor: 5, price: 590, cap: 4, sqm: 155, status: 'available', feat: 0, day: '/images/room-luxury.jpg', night: '/images/room-night.jpg',
        uz: 'Eng oliy darajadagi hashamat: ikki yotoqxona, shaxsiy kinoteatr va 24/7 shaxsiy oshpaz xizmati.',
        ru: 'Высший уровень роскоши: две спальни, домашний кинотеатр и шеф-повар 24/7.',
        en: 'The pinnacle of hospitality: two bedrooms, private cinema, and 24/7 private chef.' },
    ]

    const baseAmenities = ['Bepul Wi-Fi', 'Konditsioner', 'Smart TV 4K', 'Mini Bar', '24/7 Resepshn', 'Kofe mashinasi']
    for (const r of roomTemplates) {
      const amenities = [...baseAmenities]
      if (r.type === 'VIP' || r.type === 'Luxury') amenities.push('Shaxsiy Jakuzi', 'Aeroport Transferi', 'Butler Xizmati')
      if (r.type === 'Family') amenities.push('Oshxona burchagi', 'Bolalar zonasi')
      const images = [r.day, r.night, '/images/lobby.jpg']
      db.run(
        `INSERT INTO rooms (room_number, name, type, floor, price_per_night, capacity, size_sqm, status, amenities_json, images_json, day_image, night_image, description_uz, description_ru, description_en, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [r.num, r.name, r.type, r.floor, r.price, r.cap, r.sqm, r.status, JSON.stringify(amenities), JSON.stringify(images), r.day, r.night, r.uz, r.ru, r.en, r.feat]
      )
    }
  }

  // 4. Services
  const svcCount = queryOne('SELECT COUNT(*) AS c FROM services').c
  if (svcCount === 0) {
    const services = [
      ['wifi', 'Yuqori tezlikdagi Wi-Fi', 'Высокоскоростной Wi-Fi', 'High-Speed Fiber Wi-Fi', 'Barcha xonalar va hududlarda cheksiz gigabit internet.', 'Безлимитный гигабитный интернет во всех зонах.', 'Unlimited gigabit internet across all suites and lounges.', 0, 1, 'wifi'],
      ['ac', 'Aqlli Iqlim Nazorati', 'Умный климат-контроль', 'Smart Climate Control', 'Har bir xonada individual harorat va toza havo tizimi.', 'Индивидуальная система климат-контроля.', 'Individual temperature and air purification system.', 0, 1, 'wind'],
      ['tv', '4K Smart TV & Kino', '4K Smart TV и Кино', '4K Smart TV & Cinema', 'Xalqaro kanallar va Netflix/YouTube kirish imkoniyati.', 'Международные каналы и стриминг-сервисы.', 'International channels and streaming entertainment.', 0, 1, 'tv'],
      ['parking', 'Bepul Yerosti Avtoturargoh', 'Бесплатная парковка', 'Complimentary Valet Parking', '24/7 qo‘riqlanadigan va elektromobil quvvatlash stansiyali parking.', 'Охраняемая парковка с зарядкой для электромобилей.', '24/7 secured valet parking with EV charging.', 0, 1, 'car'],
      ['reception', '24/7 Konsyerj va Resepshn', 'Консьерж и ресепшн 24/7', '24/7 Concierge & Reception', 'Har qanday so‘rov bo‘yicha kun-u tun shaxsiy yordam.', 'Круглосуточная помощь по любым вопросам.', 'Round-the-clock personalized assistance.', 0, 1, 'bell'],
      ['breakfast', 'Shohona Nonushta (Buffet)', 'Королевский завтрак', 'Royal Gourmet Breakfast', 'Issiq milliy va yevropa taomlari, yangi siqilgan sharbatlar.', 'Горячие национальные и европейские блюда.', 'Artisanal local and European morning buffet.', 15, 0, 'coffee'],
      ['restaurant', 'Nuri Fine Dining Restorani', 'Ресторан Nuri Fine Dining', 'Nuri Fine Dining Restaurant', 'Bosh oshpazdan mualliflik kechki ovqatlari.', 'Авторская кухня от шеф-повара.', 'Chef-curated fine dining culinary experience.', 40, 0, 'utensils'],
      ['laundry', 'Ekspress Kir Yuvish va Dazmollash', 'Экспресс прачечная', 'Express Laundry & Pressing', '2 soat ichida kiyimlarni tozalash va tayyorlash.', 'Стирка и глажка за 2 часа.', '2-hour garment care and pressing service.', 20, 0, 'shirt'],
      ['transfer', 'VIP Aeroport Transferi', 'VIP Трансфер из аэропорта', 'VIP Airport Chauffeur', 'Sizni aeroportda kutib olish va qulay avtomobilda olib kelish.', 'Встреча в аэропорту на премиум-автомобиле.', 'Private luxury sedan airport pickup & drop-off.', 35, 0, 'plane'],
    ]
    for (const s of services) {
      db.run(
        `INSERT INTO services (slug, title_uz, title_ru, title_en, description_uz, description_ru, description_en, price, is_free, is_active, icon)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        s
      )
    }
  }

  // 5. Promo codes
  const promoCount = queryOne('SELECT COUNT(*) AS c FROM promo_codes').c
  if (promoCount === 0) {
    db.run('INSERT INTO promo_codes (code, discount_percent, is_active) VALUES (?, ?, 1)', ['NURI10', 10])
    db.run('INSERT INTO promo_codes (code, discount_percent, is_active) VALUES (?, ?, 1)', ['WELCOME15', 15])
    db.run('INSERT INTO promo_codes (code, discount_percent, is_active) VALUES (?, ?, 1)', ['VIP20', 20])
  }

  // 6. Demo Reviews
  const revCount = queryOne('SELECT COUNT(*) AS c FROM reviews').c
  if (revCount === 0) {
    const revs = [
      ['Azizbek Karimov', 'Tadbirkor, Toshkent', 5, 'NuriMehmoncik haqiqatan ham boshqa daraja! 3D VIP kalit kartasi va kechki xona yoritish rejimi meni hayratda qoldirdi.'],
      ['Elena Petrova', 'Arxitektor, Moskva', 5, 'Потрясающий дизайн в стиле Luxury Obsidian, невероятно плавный сервис и идеальная чистота. Обязательно вернусь!'],
      ['Marcus Vance', 'Executive, London', 5, 'Seamless booking, instant Telegram confirmation, and the 5th-floor Penthouse view is simply unmatched in Central Asia.'],
      ['Dilnoza Rahimova', 'Dizayner, Samarqand', 5, 'Oila bilan 3-qavatdagi Family Suite da dam oldik. Nonushta va xodimlarning muomalasi 10/10!'],
    ]
    for (const rv of revs) {
      db.run('INSERT INTO reviews (author_name, role_title, rating, comment, status, is_demo) VALUES (?, ?, ?, ?, "approved", 1)', rv)
    }
  }

  // 7. Demo Guests, Bookings & Payments (transparently tagged is_demo = 1)
  const bkCount = queryOne('SELECT COUNT(*) AS c FROM bookings').c
  if (bkCount === 0) {
    const today = new Date()
    const fmt = (d) => d.toISOString().slice(0, 10)
    const addDays = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return fmt(d) }

    const demoData = [
      { name: 'Sardorbek Alimov', phone: '+998 90 123 45 67', nat: 'O‘zbekiston', pass: 'AA 4589123', roomNum: '102', ci: addDays(-1), co: addDays(2), nights: 3, guests: 2, total: 375, paid: 375, status: 'checked_in', method: 'card' },
      { name: 'Jasur Toshmatov', phone: '+998 93 555 12 34', nat: 'O‘zbekiston', pass: 'AB 9912345', roomNum: '203', ci: addDays(0), co: addDays(3), nights: 3, guests: 2, total: 615, paid: 300, status: 'checked_in', method: 'cash' },
      { name: 'Malika Rustamova', phone: '+998 97 777 88 99', nat: 'Qozog‘iston', pass: 'KZ 1122334', roomNum: '303', ci: addDays(0), co: addDays(4), nights: 4, guests: 4, total: 1100, paid: 1100, status: 'confirmed', method: 'card' },
      { name: 'Akmaljon Yusupov', phone: '+998 91 333 22 11', nat: 'O‘zbekiston', pass: 'AC 7766554', roomNum: '503', ci: addDays(-2), co: addDays(1), nights: 3, guests: 2, total: 1485, paid: 1485, status: 'checked_in', method: 'card' },
      { name: 'Sophia Laurent', phone: '+33 6 12 34 56 78', nat: 'Fransiya', pass: 'FR 8821901', roomNum: '401', ci: addDays(2), co: addDays(5), nights: 3, guests: 2, total: 1140, paid: 0, status: 'pending', method: 'card' },
    ]

    demoData.forEach((d, idx) => {
      const room = queryOne('SELECT id FROM rooms WHERE room_number = ?', [d.roomNum])
      if (!room) return
      db.run(
        'INSERT INTO guests (full_name, phone, nationality, passport_raw, passport_masked, is_demo) VALUES (?, ?, ?, ?, ?, 1)',
        [d.name, d.phone, d.nat, d.pass, maskPassport(d.pass)]
      )
      const guestId = queryOne('SELECT last_insert_rowid() AS id').id
      const code = `#NM-2026-D00${idx + 1}`
      db.run(
        `INSERT INTO bookings (booking_code, room_id, guest_id, check_in, check_out, nights, guests_count, total_price, paid_amount, status, notes, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [code, room.id, guestId, d.ci, d.co, d.nights, d.guests, d.total, d.paid, d.status, 'DEMO namunaviy bron']
      )
      const bookingId = queryOne('SELECT last_insert_rowid() AS id').id
      if (d.paid > 0) {
        db.run(
          'INSERT INTO payments (booking_id, amount, method, note, is_demo) VALUES (?, ?, ?, ?, 1)',
          [bookingId, d.paid, d.method, 'DEMO to‘lov']
        )
      }
    })
  }
}
