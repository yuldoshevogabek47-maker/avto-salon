import { Router } from "express";
import { HttpXato, asyncHandler, idOl, mashinaFormat } from "../lib/utils.js";

export default function sevimliRoutes({ prisma, auth }) {
  const r = Router();
  r.use(auth.authShart); // barcha yo'llar faqat kirgan foydalanuvchi uchun

  r.get("/", asyncHandler(async (req, res) => {
    const royxat = await prisma.sevimli.findMany({
      where: { userId: req.user.id },
      include: { mashina: { include: { brend: true, texnik: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ mashinalar: royxat.map((s) => mashinaFormat(s.mashina)) });
  }));

  r.post("/:mashinaId", asyncHandler(async (req, res) => {
    const mashinaId = idOl(req.params.mashinaId);
    if (!(await prisma.mashina.findUnique({ where: { id: mashinaId } }))) throw new HttpXato(404, "Mashina topilmadi");
    await prisma.sevimli.upsert({
      where: { userId_mashinaId: { userId: req.user.id, mashinaId } },
      update: {},
      create: { userId: req.user.id, mashinaId },
    });
    res.status(201).json({ xabar: "Sevimlilarga qo'shildi" });
  }));

  r.delete("/:mashinaId", asyncHandler(async (req, res) => {
    const mashinaId = idOl(req.params.mashinaId);
    await prisma.sevimli.deleteMany({ where: { userId: req.user.id, mashinaId } });
    res.json({ xabar: "Sevimlilardan olib tashlandi" });
  }));

  return r;
}
