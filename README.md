# Avto Salon — 4-amaliy ish (React + Express + Prisma + SQLite)

Variant: **17 — «Avtosalon» veb-tizimi**. 3-amaliy ishdagi React sayt SQLite ma'lumotlar bazasi bilan
**Node.js + Express** serveri va **Prisma ORM** orqali bog'landi. React bazaga bevosita ulanmaydi.

## Tuzilma
```
project/
├── frontend/              # React (Vite) + react-router-dom
│   ├── src/api.js         # backend bilan aloqa (fetch + JWT)
│   ├── src/context/       # AuthContext (kirish/chiqish holati)
│   ├── src/pages/         # Home, Kirish, Royxat, Profil (himoyalangan), Admin (faqat ADMIN)
│   └── src/components/    # Navbar, Mashinalar (qidiruv), Kredit, ArizaForma, Himoya ...
├── backend/               # Node.js + Express
│   ├── prisma/
│   │   ├── schema.prisma  # ma'lumotlar modeli (provider = "sqlite")
│   │   ├── migrations/    # jadvallarni yaratuvchi SQL migratsiya
│   │   └── seed.js        # boshlang'ich ma'lumotlar
│   ├── src/               # app.js, routes/, middleware/auth.js, lib/
│   ├── tests/api.test.js  # API testlari
│   ├── .env               # maxfiy sozlamalar (GitHub'ga yuklanmaydi!)
│   └── .env.example       # namuna (GitHub'ga yuklanadi)
└── README.md
```

## Ishga tushirish
Talab: Node.js 18+.

**1) Backend** (1-terminal)
```bash
cd backend
npm install
npx prisma migrate dev      # dev.db yaratadi, jadvallarni qo'yadi, Prisma Client'ni generatsiya qiladi
npx prisma db seed          # boshlang'ich ma'lumotlarni kiritadi
npm run dev                 # http://localhost:4000
```
Agar `.env` yo'q bo'lsa: `cp .env.example .env` va `JWT_SECRET` ga uzun tasodifiy satr yozing.

**2) Frontend** (2-terminal)
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173  (/api so'rovlari avtomatik 4000-portga yo'naltiriladi)
```

**Tayyor hisoblar (seed):**

| Rol | Email | Parol |
|---|---|---|
| ADMIN | admin@avtosalon.uz | Admin123! |
| USER | demo@avtosalon.uz | Demo12345 |

Ulanishni tekshirish: <http://localhost:4000/api/health>

## Ma'lumotlar bazasi tuzilmasi

```mermaid
erDiagram
    Brend   ||--o{ Mashina : "1 brendda ko'p mashina"
    Mashina ||--o{ Texnik  : "texnik ko'rsatkichlar"
    User    ||--o{ Sevimli : ""
    Mashina ||--o{ Sevimli : ""
    User    |o--o{ Ariza   : "ixtiyoriy"
    Mashina |o--o{ Ariza   : "ixtiyoriy"
```

| Jadval | Maydonlar | Tavsif |
|---|---|---|
| **User** | `id` PK, `ism`, `email` (unikal), `parol` (bcrypt xesh), `rol` (USER/ADMIN), `createdAt` | Foydalanuvchilar |
| **Brend** | `id` PK, `nom` (unikal), `davlat` | Avtomobil brendlari |
| **Mashina** | `id` PK, `nom`, `yil`, `yoqilgi`, `narx`, `rasm`, `brendId` **FK→Brend** | Sotuvdagi mashinalar |
| **Texnik** | `id` PK, `nom`, `qiymat`, `mashinaId` **FK→Mashina** (CASCADE) | Dvigatel, quvvat va h.k. |
| **Sevimli** | `userId` **FK→User**, `mashinaId` **FK→Mashina**, `createdAt`; **PK (userId, mashinaId)** | User ↔ Mashina, ko'p-ko'pga bog'lanish |
| **Ariza** | `id` PK, `ism`, `telefon`, `holat` (YANGI/KORILDI), `createdAt`, `userId` FK→User (ixtiyoriy), `mashinaId` FK→Mashina (ixtiyoriy) | Mijoz arizalari |

Bog'lanishlar: **Brend 1—N Mashina**, **Mashina 1—N Texnik**, **User N—N Mashina** (Sevimli orqali),
**User 1—N Ariza**, **Mashina 1—N Ariza**. O'chirish qoidalari: Texnik va Sevimli mashina/foydalanuvchi bilan birga o'chadi (CASCADE);
Ariza saqlanib qoladi, bog'lanish `NULL` bo'ladi (SET NULL); arizasi bor brendni o'chirib bo'lmaydi (RESTRICT).

Boshlang'ich ma'lumotlar (`prisma/seed.js`): 5 brend, 8 mashina (32 texnik ko'rsatkich), 2 foydalanuvchi, 3 ariza.
Seed qayta ishga tushirilsa dublikat yaratmaydi.

## Backend API

| Metod va manzil | Kirish huquqi | Tavsif |
|---|---|---|
| `GET /api/health` | hamma | Bazaga ulanishni tekshirish |
| `POST /api/auth/register` | hamma | Ro'yxatdan o'tish (rol doim USER) |
| `POST /api/auth/login` | hamma | Kirish, JWT qaytaradi |
| `POST /api/auth/logout` | hamma | Chiqish (token mijozda o'chiriladi) |
| `GET /api/auth/me` | kirgan | Joriy foydalanuvchi |
| `GET /api/mashinalar?q=&brendId=&yoqilgi=&tartib=` | hamma | **Qidiruv**, filtr, saralash |
| `GET /api/mashinalar/:id` | hamma | Bitta mashina |
| `POST` / `PUT /:id` / `DELETE /:id` `/api/mashinalar` | **ADMIN** | Mashina qo'shish, tahrirlash, o'chirish |
| `GET /api/brendlar` | hamma | Brendlar ro'yxati |
| `GET` / `POST /:id` / `DELETE /:id` `/api/sevimlilar` | kirgan | Sevimlilar |
| `POST /api/arizalar` | hamma | Ariza qoldirish |
| `GET /api/arizalar/mening` | kirgan | O'z arizalari |
| `GET /api/arizalar`, `PATCH /:id`, `DELETE /:id` | **ADMIN** | Arizalarni boshqarish |

**Qidiruv:** `q` bo'yicha mashina nomi, brend nomi va (4 xonali bo'lsa) yil qidiriladi. So'rov backend orqali SQLite'ga boradi
(Prisma `contains`). React'da yozish to'xtagach 300 ms o'tib so'rov yuboriladi. Natija bo'lmasa «hech narsa topilmadi» xabari chiqadi.

## Xavfsizlik
- Parollar `bcryptjs` bilan xeshlanadi (cost 10), ochiq holda saqlanmaydi va hech qachon qaytarilmaydi.
- JWT (`Authorization: Bearer ...`), muddati 7 kun; **rol har so'rovda bazadan tekshiriladi**.
- Backend'da rol nazorati: `/api/mashinalar` (yozish), `/api/arizalar` (ro'yxat) faqat ADMIN uchun → 401 / 403.
- Frontend'da himoyalangan sahifalar: `/profil` (kirgan foydalanuvchi), `/admin` (faqat ADMIN). Kirmagan foydalanuvchi `/kirish`ga yo'naltiriladi.
- `helmet`, CORS cheklovi, kirish/ro'yxatdan o'tishga so'rovlar chegarasi (15 daqiqada 30 ta), so'rov hajmi cheklovi.
- Login xatosida email yoki parol qaysi biri noto'g'riligi aytilmaydi.
- `.env` `.gitignore` da; GitHub'ga faqat `.env.example` yuklanadi.

## Testlash
```bash
cd backend && npm test      # 18 ta test: qidiruv, ro'yxatdan o'tish, kirish, rollar (401/403), sevimlilar, arizalar
```
Testlar tezkor bo'lishi uchun xotiradagi soxta Prisma ishlatadi (API mantig'ini tekshiradi).
Haqiqiy SQLite bilan tekshirish uchun yuqoridagi qo'lda sinov ssenariysidan foydalaning:
1. `/api/health` → `{"holat":"ok",...}` 2. Sahifada mashinalar chiqadi 3. Qidiruvga `gentra`, so'ng `xyz` yozing
4. Ro'yxatdan o'ting → chiqing → kiring 5. USER bilan `/admin` → 403; admin bilan → ochiladi
6. Kirmasdan `/profil` → `/kirish`ga yo'naltiriladi.
