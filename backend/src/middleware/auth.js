import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpXato, asyncHandler } from "../lib/utils.js";

export function tokenYaratish(user) {
  return jwt.sign({ sub: user.id, rol: user.rol }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

function tokenOl(req) {
  const sarlavha = req.headers.authorization || "";
  const [tur, token] = sarlavha.split(" ");
  return tur === "Bearer" && token ? token : null;
}

// Middleware fabrikasi (prisma tashqaridan beriladi)
export function authMiddleware(prisma) {
  async function foydalanuvchi(req) {
    const token = tokenOl(req);
    if (!token) return null;
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw new HttpXato(401, "Token yaroqsiz yoki muddati tugagan");
    }
    // Rol har safar bazadan olinadi: o'chirilgan yoki roli o'zgargan foydalanuvchi darhol hisobga olinadi
    const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
    if (!user) throw new HttpXato(401, "Foydalanuvchi topilmadi");
    return user;
  }

  // Tizimga kirgan bo'lishi shart
  const authShart = asyncHandler(async (req, res, next) => {
    const user = await foydalanuvchi(req);
    if (!user) throw new HttpXato(401, "Avval tizimga kiring");
    req.user = user;
    next();
  });

  // Kirgan bo'lsa aniqlaydi, kirmagan bo'lsa ham o'tkazadi (mehmon)
  const authIxtiyoriy = asyncHandler(async (req, res, next) => {
    req.user = await foydalanuvchi(req);
    next();
  });

  // Faqat belgilangan rollar uchun (authShart'dan keyin ishlatiladi)
  const rolShart = (...rollar) => (req, res, next) => {
    if (!req.user || !rollar.includes(req.user.rol)) {
      return next(new HttpXato(403, "Bu amal uchun ruxsat yo'q"));
    }
    next();
  };

  return { authShart, authIxtiyoriy, rolShart };
}
