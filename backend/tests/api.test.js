// API mantig'ini tekshiruvchi testlar (node --test). Haqiqiy baza o'rniga xotiradagi soxta Prisma ishlatiladi.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = "test-uchun-yetarlicha-uzun-sir-12345";

// ---------- Soxta Prisma ----------
function yarat() {
  const db = { user: [], brend: [], mashina: [], texnik: [], sevimli: [], ariza: [] };
  const id = { user: 0, brend: 0, mashina: 0, texnik: 0, ariza: 0 };
  const yangi = (jadval, data) => { const y = { ...data, id: ++id[jadval], createdAt: new Date() }; db[jadval].push(y); return y; };

  // where shartini tekshiradi (AND / OR / contains / bog'langan brend)
  const mos = (m, w = {}) => Object.entries(w).every(([k, v]) => {
    if (k === "AND") return v.every((x) => mos(m, x));
    if (k === "OR") return v.some((x) => mos(m, x));
    if (k === "brend") return mos(db.brend.find((b) => b.id === m.brendId), v);
    if (v && typeof v === "object" && "contains" in v) return String(m[k]).toLowerCase().includes(v.contains.toLowerCase());
    return m[k] === v;
  });
  const toldir = (m, inc = {}) => m && ({
    ...m,
    ...(inc.brend && { brend: db.brend.find((b) => b.id === m.brendId) }),
    ...(inc.texnik && { texnik: db.texnik.filter((t) => t.mashinaId === m.id) }),
  });
  const arizaTold = (a) => a && ({ ...a,
    mashina: db.mashina.find((m) => m.id === a.mashinaId) || null,
    user: db.user.find((u) => u.id === a.userId) || null });

  const prisma = {
    db,
    user: {
      findUnique: async ({ where }) => db.user.find((u) => (where.id ? u.id === where.id : u.email === where.email)) || null,
      create: async ({ data }) => yangi("user", data),
    },
    brend: {
      findUnique: async ({ where }) => db.brend.find((b) => b.id === where.id) || null,
      findMany: async () => [...db.brend],
    },
    mashina: {
      count: async () => db.mashina.length,
      findMany: async ({ where, include, orderBy }) => {
        let r = db.mashina.filter((m) => mos(m, where));
        if (orderBy?.narx) r.sort((a, b) => (orderBy.narx === "asc" ? a.narx - b.narx : b.narx - a.narx));
        return r.map((m) => toldir(m, include));
      },
      findUnique: async ({ where, include }) => toldir(db.mashina.find((m) => m.id === where.id), include),
      create: async ({ data, include }) => {
        const { texnik, ...d } = data; const m = yangi("mashina", d);
        texnik.create.forEach((t) => yangi("texnik", { ...t, mashinaId: m.id }));
        return toldir(m, include);
      },
      update: async ({ where, data, include }) => {
        const { texnik, ...d } = data; const m = db.mashina.find((x) => x.id === where.id); Object.assign(m, d);
        db.texnik = db.texnik.filter((t) => t.mashinaId !== m.id);
        texnik.create.forEach((t) => yangi("texnik", { ...t, mashinaId: m.id }));
        return toldir(m, include);
      },
      delete: async ({ where }) => {
        db.mashina = db.mashina.filter((m) => m.id !== where.id);
        db.texnik = db.texnik.filter((t) => t.mashinaId !== where.id);
        db.sevimli = db.sevimli.filter((s) => s.mashinaId !== where.id);
      },
    },
    sevimli: {
      upsert: async ({ create }) => { if (!db.sevimli.some((s) => s.userId === create.userId && s.mashinaId === create.mashinaId)) db.sevimli.push({ ...create, createdAt: new Date() }); },
      findMany: async ({ where }) => db.sevimli.filter((s) => s.userId === where.userId)
        .map((s) => ({ ...s, mashina: toldir(db.mashina.find((m) => m.id === s.mashinaId), { brend: 1, texnik: 1 }) })),
      deleteMany: async ({ where }) => { db.sevimli = db.sevimli.filter((s) => !(s.userId === where.userId && s.mashinaId === where.mashinaId)); },
    },
    ariza: {
      create: async ({ data }) => arizaTold(yangi("ariza", { holat: "YANGI", ...data })),
      findMany: async ({ where } = {}) => db.ariza.filter((a) => !where || a.userId === where.userId).map(arizaTold),
      findUnique: async ({ where }) => db.ariza.find((a) => a.id === where.id) || null,
      update: async ({ where, data }) => arizaTold(Object.assign(db.ariza.find((a) => a.id === where.id), data)),
      delete: async ({ where }) => { db.ariza = db.ariza.filter((a) => a.id !== where.id); },
    },
  };
  return prisma;
}

// ---------- Test muhiti ----------
let server, baza, prisma;
const so = async (yol, { method = "GET", token, body } = {}) => {
  const r = await fetch(baza + yol, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
    body: body && JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
};

before(async () => {
  const bcrypt = (await import("bcryptjs")).default;
  const { createApp } = await import("../src/app.js");
  prisma = yarat();
  prisma.db.brend.push({ id: 1, nom: "Chevrolet", davlat: "AQSH" }); // id hisoblagich
  prisma.db.brend.push({ id: 2, nom: "BYD", davlat: "Xitoy" });
  await prisma.user.create({ data: { ism: "Admin", email: "admin@t.uz", parol: bcrypt.hashSync("Admin123!", 4), rol: "ADMIN" } });
  const M = (nom, yil, yoqilgi, narx, brendId) => prisma.mashina.create({ data: { nom, yil, yoqilgi, narx, rasm: "/images/car.svg", brendId, texnik: { create: [{ nom: "Dvigatel", qiymat: "1.5" }] } } });
  await M("Chevrolet Gentra", 2024, "Benzin", 14500, 1);
  await M("Chevrolet Malibu", 2023, "Benzin", 24000, 1);
  await M("BYD Han", 2025, "Elektr", 38000, 2);
  server = createApp(prisma, { limitYoqilgan: false }).listen(0);
  baza = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const yangiMashina = { nom: "Kia K5", yil: 2023, yoqilgi: "Benzin", narx: 27000, brendId: 1, texnik: [{ nom: "Dvigatel", qiymat: "2.0 L" }] };
let userToken, adminToken;

// ---------- Ulanish ----------
test("health: baza ulanishi tekshiriladi", async () => {
  const r = await so("/api/health");
  assert.equal(r.status, 200);
  assert.equal(r.data.mashinalar, 3);
});

// ---------- Qidiruv ----------
test("qidiruv: nom bo'yicha (katta-kichik harfga bog'liq emas)", async () => {
  const r = await so("/api/mashinalar?q=GENTRA");
  assert.equal(r.data.soni, 1);
  assert.equal(r.data.mashinalar[0].nom, "Chevrolet Gentra");
});
test("qidiruv: brend nomi bo'yicha", async () => {
  assert.equal((await so("/api/mashinalar?q=chevrolet")).data.soni, 2);
});
test("qidiruv: yil bo'yicha", async () => {
  assert.equal((await so("/api/mashinalar?q=2025")).data.mashinalar[0].nom, "BYD Han");
});
test("qidiruv: natija topilmasa bo'sh ro'yxat", async () => {
  const r = await so("/api/mashinalar?q=ferrari");
  assert.equal(r.status, 200);
  assert.equal(r.data.soni, 0);
});
test("filtr va saralash", async () => {
  const r = await so("/api/mashinalar?yoqilgi=Benzin&tartib=qimmat");
  assert.deepEqual(r.data.mashinalar.map((m) => m.narx), [24000, 14500]);
  assert.equal((await so("/api/mashinalar?yoqilgi=Suv")).status, 400);
});

// ---------- Autentifikatsiya ----------
test("ro'yxatdan o'tish: muvaffaqiyatli, token qaytadi, parol qaytmaydi", async () => {
  const r = await so("/api/auth/register", { method: "POST", body: { ism: "Ali", email: "Ali@Test.uz", parol: "Parol1234" } });
  assert.equal(r.status, 201);
  assert.ok(r.data.token);
  assert.equal(r.data.user.email, "ali@test.uz");
  assert.equal(r.data.user.rol, "USER");
  assert.equal(r.data.user.parol, undefined);
  userToken = r.data.token;
});
test("parol bazada xeshlangan holda saqlanadi", () => {
  const u = prisma.db.user.find((x) => x.email === "ali@test.uz");
  assert.notEqual(u.parol, "Parol1234");
  assert.match(u.parol, /^\$2[aby]\$/);
});
test("ro'yxatdan o'tish: rol'ni o'zi tanlay olmaydi", async () => {
  const r = await so("/api/auth/register", { method: "POST", body: { ism: "Hack", email: "h@t.uz", parol: "Parol1234", rol: "ADMIN" } });
  assert.equal(r.data.user.rol, "USER");
});
test("ro'yxatdan o'tish: validatsiya va dublikat", async () => {
  assert.equal((await so("/api/auth/register", { method: "POST", body: { ism: "A", email: "x@t.uz", parol: "Parol1234" } })).status, 400);
  assert.equal((await so("/api/auth/register", { method: "POST", body: { ism: "Ali", email: "noto'g'ri", parol: "Parol1234" } })).status, 400);
  assert.equal((await so("/api/auth/register", { method: "POST", body: { ism: "Ali", email: "x@t.uz", parol: "qisqa" } })).status, 400);
  assert.equal((await so("/api/auth/register", { method: "POST", body: { ism: "Ali", email: "ali@test.uz", parol: "Parol1234" } })).status, 409);
});
test("kirish: to'g'ri va noto'g'ri parol", async () => {
  const yaxshi = await so("/api/auth/login", { method: "POST", body: { email: "admin@t.uz", parol: "Admin123!" } });
  assert.equal(yaxshi.status, 200);
  adminToken = yaxshi.data.token;
  assert.equal((await so("/api/auth/login", { method: "POST", body: { email: "admin@t.uz", parol: "xato" } })).status, 401);
  assert.equal((await so("/api/auth/login", { method: "POST", body: { email: "yoq@t.uz", parol: "xato" } })).status, 401);
});
test("/me: tokensiz 401, tokenli 200, soxta token 401", async () => {
  assert.equal((await so("/api/auth/me")).status, 401);
  assert.equal((await so("/api/auth/me", { token: userToken })).data.user.email, "ali@test.uz");
  assert.equal((await so("/api/auth/me", { token: "soxta.token.qiymat" })).status, 401);
});

// ---------- Avtorizatsiya (rollar) ----------
test("admin amallari: mehmon 401, oddiy foydalanuvchi 403, admin 201", async () => {
  assert.equal((await so("/api/mashinalar", { method: "POST", body: yangiMashina })).status, 401);
  assert.equal((await so("/api/mashinalar", { method: "POST", token: userToken, body: yangiMashina })).status, 403);
  const r = await so("/api/mashinalar", { method: "POST", token: adminToken, body: yangiMashina });
  assert.equal(r.status, 201);
  assert.equal(r.data.brend.nom, "Chevrolet");
  assert.equal(r.data.texnik.length, 1);
});
test("admin: mashina tahrirlash va o'chirish; noto'g'ri ma'lumot 400", async () => {
  const id = (await so("/api/mashinalar?q=K5")).data.mashinalar[0].id;
  assert.equal((await so(`/api/mashinalar/${id}`, { method: "PUT", token: adminToken, body: { ...yangiMashina, narx: 26000 } })).data.narx, 26000);
  assert.equal((await so(`/api/mashinalar/${id}`, { method: "PUT", token: adminToken, body: { ...yangiMashina, narx: -5 } })).status, 400);
  assert.equal((await so("/api/mashinalar", { method: "POST", token: adminToken, body: { ...yangiMashina, brendId: 99 } })).status, 400);
  assert.equal((await so(`/api/mashinalar/${id}`, { method: "DELETE", token: userToken })).status, 403);
  assert.equal((await so(`/api/mashinalar/${id}`, { method: "DELETE", token: adminToken })).status, 200);
  assert.equal((await so(`/api/mashinalar/${id}`)).status, 404);
  assert.equal((await so("/api/mashinalar/abc")).status, 400);
});

// ---------- Sevimlilar ----------
test("sevimlilar: faqat kirgan foydalanuvchi, qo'shish va olib tashlash", async () => {
  assert.equal((await so("/api/sevimlilar")).status, 401);
  assert.equal((await so("/api/sevimlilar/1", { method: "POST", token: userToken })).status, 201);
  assert.equal((await so("/api/sevimlilar/1", { method: "POST", token: userToken })).status, 201); // dublikat yaratmaydi
  assert.equal((await so("/api/sevimlilar", { token: userToken })).data.mashinalar.length, 1);
  assert.equal((await so("/api/sevimlilar/999", { method: "POST", token: userToken })).status, 404);
  await so("/api/sevimlilar/1", { method: "DELETE", token: userToken });
  assert.equal((await so("/api/sevimlilar", { token: userToken })).data.mashinalar.length, 0);
});

// ---------- Arizalar ----------
test("arizalar: mehmon ham qoldira oladi, validatsiya ishlaydi", async () => {
  assert.equal((await so("/api/arizalar", { method: "POST", body: { ism: "", telefon: "+998901234567" } })).status, 400);
  assert.equal((await so("/api/arizalar", { method: "POST", body: { ism: "Vali", telefon: "123" } })).status, 400);
  const r = await so("/api/arizalar", { method: "POST", body: { ism: "Vali", telefon: "+998 90 123 45 67", mashinaId: 1 } });
  assert.equal(r.status, 201);
  assert.equal(r.data.user, null);
  assert.equal(r.data.mashina.nom, "Chevrolet Gentra");
});
test("arizalar: kirgan foydalanuvchiga bog'lanadi; ro'yxatni faqat admin ko'radi", async () => {
  const r = await so("/api/arizalar", { method: "POST", token: userToken, body: { ism: "Ali", telefon: "+998 91 000 00 00" } });
  assert.equal(r.data.user.email, "ali@test.uz");
  assert.equal((await so("/api/arizalar/mening", { token: userToken })).data.length, 1);
  assert.equal((await so("/api/arizalar")).status, 401);
  assert.equal((await so("/api/arizalar", { token: userToken })).status, 403);
  const hammasi = await so("/api/arizalar", { token: adminToken });
  assert.equal(hammasi.data.length, 2);
  const id = hammasi.data[0].id;
  assert.equal((await so(`/api/arizalar/${id}`, { method: "PATCH", token: adminToken, body: { holat: "KORILDI" } })).data.holat, "KORILDI");
  assert.equal((await so(`/api/arizalar/${id}`, { method: "PATCH", token: adminToken, body: { holat: "???" } })).status, 400);
});

test("noma'lum API manzili 404 JSON qaytaradi", async () => {
  assert.equal((await so("/api/yoq")).status, 404);
});
