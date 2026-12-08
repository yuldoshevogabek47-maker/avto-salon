// Boshlang'ich ma'lumotlar: npx prisma db seed
// Seed qayta ishga tushirilsa ham dublikat yaratmaydi.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const brendlar = [
  { nom: "Chevrolet", davlat: "AQSH" },
  { nom: "BYD", davlat: "Xitoy" },
  { nom: "Kia", davlat: "Janubiy Koreya" },
  { nom: "Hyundai", davlat: "Janubiy Koreya" },
  { nom: "Toyota", davlat: "Yaponiya" },
];

const mashinalar = [
  { brend: "Chevrolet", nom: "Chevrolet Gentra", yil: 2024, yoqilgi: "Benzin", narx: 14500, rasm: "/images/gentra.jpg",
    texnik: [["Dvigatel", "1.5 L"], ["Quvvat", "106 ot kuchi"], ["Uzatma", "Avtomat"], ["Sarf", "7.5 l / 100 km"]] },
  { brend: "Chevrolet", nom: "Chevrolet Malibu", yil: 2023, yoqilgi: "Benzin", narx: 24000, rasm: "/images/malibu.jpg",
    texnik: [["Dvigatel", "1.5 L turbo"], ["Quvvat", "163 ot kuchi"], ["Uzatma", "Avtomat"], ["Sarf", "7.8 l / 100 km"]] },
  { brend: "BYD", nom: "BYD Song Plus", yil: 2025, yoqilgi: "Elektr", narx: 32000, rasm: "/images/byd-song.jpg",
    texnik: [["Dvigatel", "Elektr"], ["Quvvat", "204 ot kuchi"], ["Batareya", "71 kVt·s"], ["Yurish masofasi", "505 km"]] },
  { brend: "Chevrolet", nom: "Chevrolet Tracker", yil: 2024, yoqilgi: "Benzin", narx: 19500, rasm: "/images/tracker.jpg",
    texnik: [["Dvigatel", "1.2 L turbo"], ["Quvvat", "133 ot kuchi"], ["Uzatma", "Avtomat"], ["Sarf", "7.0 l / 100 km"]] },
  { brend: "Kia", nom: "Kia K5", yil: 2023, yoqilgi: "Benzin", narx: 27000, rasm: "/images/k5.jpg",
    texnik: [["Dvigatel", "2.0 L"], ["Quvvat", "150 ot kuchi"], ["Uzatma", "Avtomat"], ["Sarf", "8.0 l / 100 km"]] },
  { brend: "Hyundai", nom: "Hyundai Sonata", yil: 2022, yoqilgi: "Gaz-benzin", narx: 21000, rasm: "/images/sonata.jpg",
    texnik: [["Dvigatel", "2.0 L"], ["Quvvat", "150 ot kuchi"], ["Uzatma", "Avtomat"], ["Sarf", "8.0 l / 100 km"]] },
  { brend: "BYD", nom: "BYD Han", yil: 2025, yoqilgi: "Elektr", narx: 38000, rasm: "/images/byd-han.jpg",
    texnik: [["Dvigatel", "Elektr"], ["Quvvat", "245 ot kuchi"], ["Batareya", "85 kVt·s"], ["Yurish masofasi", "600 km"]] },
  { brend: "Toyota", nom: "Toyota Camry", yil: 2023, yoqilgi: "Gibrid", narx: 35000, rasm: "/images/camry.jpg",
    texnik: [["Dvigatel", "2.5 L gibrid"], ["Quvvat", "218 ot kuchi"], ["Uzatma", "Variator"], ["Sarf", "4.7 l / 100 km"]] },
];

async function main() {
  // 1) Brendlar
  const brendId = {};
  for (const b of brendlar) {
    const yozuv = await prisma.brend.upsert({ where: { nom: b.nom }, update: {}, create: b });
    brendId[b.nom] = yozuv.id;
  }

  // 2) Mashinalar va ularning texnik ko'rsatkichlari
  for (const m of mashinalar) {
    const bor = await prisma.mashina.findFirst({ where: { nom: m.nom } });
    if (bor) continue;
    await prisma.mashina.create({
      data: {
        nom: m.nom, yil: m.yil, yoqilgi: m.yoqilgi, narx: m.narx, rasm: m.rasm,
        brendId: brendId[m.brend],
        texnik: { create: m.texnik.map(([nom, qiymat]) => ({ nom, qiymat })) },
      },
    });
  }

  // 3) Foydalanuvchilar (parollar xeshlanadi; .env dan o'qiladi)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@avtosalon.uz";
  const adminParol = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  await prisma.user.upsert({
    where: { email: adminEmail }, update: {},
    create: { ism: "Administrator", email: adminEmail, parol: await bcrypt.hash(adminParol, 10), rol: "ADMIN" },
  });
  const demo = await prisma.user.upsert({
    where: { email: "demo@avtosalon.uz" }, update: {},
    create: { ism: "Demo Foydalanuvchi", email: "demo@avtosalon.uz", parol: await bcrypt.hash("Demo12345", 10), rol: "USER" },
  });

  // 4) Namuna arizalar (faqat jadval bo'sh bo'lsa)
  if ((await prisma.ariza.count()) === 0) {
    const gentra = await prisma.mashina.findFirst({ where: { nom: "Chevrolet Gentra" } });
    const han = await prisma.mashina.findFirst({ where: { nom: "BYD Han" } });
    await prisma.ariza.createMany({
      data: [
        { ism: "Aziz Karimov", telefon: "+998 90 111 22 33", mashinaId: gentra.id },
        { ism: "Dilnoza Rahimova", telefon: "+998 91 444 55 66", mashinaId: han.id, holat: "KORILDI" },
        { ism: demo.ism, telefon: "+998 93 777 88 99", mashinaId: han.id, userId: demo.id },
      ],
    });
  }

  console.log("Seed tugadi:",
    await prisma.brend.count(), "brend,",
    await prisma.mashina.count(), "mashina,",
    await prisma.texnik.count(), "texnik,",
    await prisma.user.count(), "foydalanuvchi,",
    await prisma.ariza.count(), "ariza");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
