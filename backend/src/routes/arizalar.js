import { Router } from "express";
import { HttpXato, asyncHandler, idOl } from "../lib/utils.js";

const FORMAT = (a) => ({
  id: a.id,
  ism: a.ism,
  telefon: a.telefon,
  holat: a.holat,
  createdAt: a.createdAt,
  mashina: a.mashina ? { id: a.mashina.id, nom: a.mashina.nom } : null,
  user: a.user ? { id: a.user.id, ism: a.user.ism, email: a.user.email } : null,
});
const INCLUDE = { mashina: true, user: true };

export default function arizaRoutes({ prisma, auth }) {
  const r = Router();

  // Hamma (mehmon ham) ariza qoldira oladi. Kirgan bo'lsa, ariza foydalanuvchiga bog'lanadi
  r.post("/", auth.authIxtiyoriy, asyncHandler(async (req, res) => {
    const ism = String(req.body.ism || "").trim();
    const telefon = String(req.body.telefon || "").trim();
    if (ism.length < 2) throw new HttpXato(400, "Iltimos, ismingizni kiriting.");
    if (telefon.replace(/\D/g, "").length < 9) throw new HttpXato(400, "Telefon raqami to'liq emas.");

    let mashinaId = null;
    if (req.body.mashinaId) {
      mashinaId = idOl(req.body.mashinaId);
      if (!(await prisma.mashina.findUnique({ where: { id: mashinaId } }))) throw new HttpXato(404, "Mashina topilmadi");
    }
    const a = await prisma.ariza.create({
      data: { ism, telefon, mashinaId, userId: req.user ? req.user.id : null },
      include: INCLUDE,
    });
    res.status(201).json(FORMAT(a));
  }));

  // Foydalanuvchining o'z arizalari
  r.get("/mening", auth.authShart, asyncHandler(async (req, res) => {
    const royxat = await prisma.ariza.findMany({
      where: { userId: req.user.id }, include: INCLUDE, orderBy: { createdAt: "desc" },
    });
    res.json(royxat.map(FORMAT));
  }));

  // ---- Faqat ADMIN ----
  r.get("/", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const royxat = await prisma.ariza.findMany({ include: INCLUDE, orderBy: { createdAt: "desc" } });
    res.json(royxat.map(FORMAT));
  }));

  r.patch("/:id", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const id = idOl(req.params.id);
    if (!["YANGI", "KORILDI"].includes(req.body.holat)) throw new HttpXato(400, "Holat noto'g'ri");
    if (!(await prisma.ariza.findUnique({ where: { id } }))) throw new HttpXato(404, "Ariza topilmadi");
    const a = await prisma.ariza.update({ where: { id }, data: { holat: req.body.holat }, include: INCLUDE });
    res.json(FORMAT(a));
  }));

  r.delete("/:id", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const id = idOl(req.params.id);
    if (!(await prisma.ariza.findUnique({ where: { id } }))) throw new HttpXato(404, "Ariza topilmadi");
    await prisma.ariza.delete({ where: { id } });
    res.json({ xabar: "Ariza o'chirildi" });
  }));

  return r;
}
