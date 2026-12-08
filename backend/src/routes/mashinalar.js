import { Router } from "express";
import { HttpXato, asyncHandler, idOl, mashinaFormat } from "../lib/utils.js";

const YOQILGI = ["Benzin", "Gaz-benzin", "Gibrid", "Elektr"];
const INCLUDE = { brend: true, texnik: true };

// Admin yuborgan mashina ma'lumotlarini tekshiradi va tozalaydi
async function tekshir(prisma, body) {
  const nom = String(body.nom || "").trim();
  const yil = Number(body.yil);
  const narx = Number(body.narx);
  const brendId = Number(body.brendId);
  const rasm = String(body.rasm || "/images/car.svg").trim();

  if (nom.length < 2) throw new HttpXato(400, "Mashina nomi kiritilmagan");
  if (!Number.isInteger(yil) || yil < 1990 || yil > 2100) throw new HttpXato(400, "Yil noto'g'ri (1990–2100)");
  if (!YOQILGI.includes(body.yoqilgi)) throw new HttpXato(400, "Yoqilg'i turi noto'g'ri");
  if (!Number.isInteger(narx) || narx <= 0) throw new HttpXato(400, "Narx musbat butun son bo'lishi kerak");
  if (!rasm.startsWith("/images/") && !/^https?:\/\//.test(rasm)) throw new HttpXato(400, "Rasm manzili noto'g'ri");
  if (!Number.isInteger(brendId) || !(await prisma.brend.findUnique({ where: { id: brendId } }))) {
    throw new HttpXato(400, "Brend topilmadi");
  }

  const texnik = Array.isArray(body.texnik)
    ? body.texnik
        .map((t) => ({ nom: String(t.nom || "").trim(), qiymat: String(t.qiymat || "").trim() }))
        .filter((t) => t.nom && t.qiymat)
    : [];
  return { nom, yil, yoqilgi: body.yoqilgi, narx, rasm, brendId, texnik };
}

export default function mashinaRoutes({ prisma, auth }) {
  const r = Router();

  // QIDIRUV: GET /api/mashinalar?q=gentra&yoqilgi=Benzin&brendId=1&tartib=arzon
  r.get("/", asyncHandler(async (req, res) => {
    const q = String(req.query.q || "").trim().slice(0, 60);
    const { yoqilgi, tartib } = req.query;
    const AND = [];

    if (q) {
      const OR = [{ nom: { contains: q } }, { brend: { nom: { contains: q } } }];
      if (/^\d{4}$/.test(q)) OR.push({ yil: Number(q) });
      AND.push({ OR });
    }
    if (yoqilgi && yoqilgi !== "hammasi") {
      if (!YOQILGI.includes(yoqilgi)) throw new HttpXato(400, "Yoqilg'i turi noto'g'ri");
      AND.push({ yoqilgi });
    }
    if (req.query.brendId) AND.push({ brendId: idOl(req.query.brendId) });

    const orderBy = tartib === "arzon" ? { narx: "asc" } : tartib === "qimmat" ? { narx: "desc" } : { id: "asc" };
    const royxat = await prisma.mashina.findMany({ where: AND.length ? { AND } : undefined, include: INCLUDE, orderBy });
    res.json({ soni: royxat.length, mashinalar: royxat.map(mashinaFormat) });
  }));

  r.get("/:id", asyncHandler(async (req, res) => {
    const m = await prisma.mashina.findUnique({ where: { id: idOl(req.params.id) }, include: INCLUDE });
    if (!m) throw new HttpXato(404, "Mashina topilmadi");
    res.json(mashinaFormat(m));
  }));

  // ---- Faqat ADMIN ----
  r.post("/", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const { texnik, ...data } = await tekshir(prisma, req.body);
    const m = await prisma.mashina.create({ data: { ...data, texnik: { create: texnik } }, include: INCLUDE });
    res.status(201).json(mashinaFormat(m));
  }));

  r.put("/:id", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const id = idOl(req.params.id);
    if (!(await prisma.mashina.findUnique({ where: { id } }))) throw new HttpXato(404, "Mashina topilmadi");
    const { texnik, ...data } = await tekshir(prisma, req.body);
    const m = await prisma.mashina.update({
      where: { id },
      data: { ...data, texnik: { deleteMany: {}, create: texnik } },
      include: INCLUDE,
    });
    res.json(mashinaFormat(m));
  }));

  r.delete("/:id", auth.authShart, auth.rolShart("ADMIN"), asyncHandler(async (req, res) => {
    const id = idOl(req.params.id);
    if (!(await prisma.mashina.findUnique({ where: { id } }))) throw new HttpXato(404, "Mashina topilmadi");
    await prisma.mashina.delete({ where: { id } });
    res.json({ xabar: "Mashina o'chirildi" });
  }));

  return r;
}
