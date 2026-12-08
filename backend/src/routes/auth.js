import { Router } from "express";
import bcrypt from "bcryptjs";
import { HttpXato, asyncHandler, ochiqUser } from "../lib/utils.js";
import { tokenYaratish } from "../middleware/auth.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mavjud bo'lmagan email uchun ham bcrypt ishlaydi (vaqt farqi orqali email aniqlanmasligi uchun)
const SOXTA_XESH = bcrypt.hashSync("soxta-parol", 10);

export default function authRoutes({ prisma, auth, limiter }) {
  const r = Router();

  r.post("/register", limiter, asyncHandler(async (req, res) => {
    const ism = String(req.body.ism || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const parol = String(req.body.parol || "");

    if (ism.length < 2) throw new HttpXato(400, "Ism kamida 2 ta belgi bo'lishi kerak");
    if (!EMAIL.test(email)) throw new HttpXato(400, "Email noto'g'ri kiritilgan");
    if (parol.length < 8 || !/[A-Za-z]/.test(parol) || !/\d/.test(parol)) {
      throw new HttpXato(400, "Parol kamida 8 ta belgi, harf va raqamdan iborat bo'lishi kerak");
    }
    if (await prisma.user.findUnique({ where: { email } })) {
      throw new HttpXato(409, "Bu email bilan foydalanuvchi allaqachon mavjud");
    }

    const xesh = await bcrypt.hash(parol, 10);
    // Rol har doim USER; ADMIN faqat seed orqali yaratiladi
    const user = await prisma.user.create({ data: { ism, email, parol: xesh, rol: "USER" } });
    res.status(201).json({ token: tokenYaratish(user), user: ochiqUser(user) });
  }));

  r.post("/login", limiter, asyncHandler(async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const parol = String(req.body.parol || "");
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const togri = await bcrypt.compare(parol, user ? user.parol : SOXTA_XESH);
    if (!user || !togri) throw new HttpXato(401, "Email yoki parol noto'g'ri");
    res.json({ token: tokenYaratish(user), user: ochiqUser(user) });
  }));

  // JWT holatsiz (stateless): chiqishda token mijoz tomonida o'chiriladi
  r.post("/logout", (req, res) => res.json({ xabar: "Tizimdan chiqildi" }));

  r.get("/me", auth.authShart, (req, res) => res.json({ user: ochiqUser(req.user) }));

  return r;
}
