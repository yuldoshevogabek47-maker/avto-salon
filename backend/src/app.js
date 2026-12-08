import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config.js";
import { authMiddleware } from "./middleware/auth.js";
import authRoutes from "./routes/auth.js";
import mashinaRoutes from "./routes/mashinalar.js";
import brendRoutes from "./routes/brendlar.js";
import sevimliRoutes from "./routes/sevimlilar.js";
import arizaRoutes from "./routes/arizalar.js";

// Express ilovasini yaratadi. prisma tashqaridan beriladi (test qilish oson bo'lishi uchun)
export function createApp(prisma, { limitYoqilgan = true } = {}) {
  const app = express();
  const auth = authMiddleware(prisma);

  // Parol bilan bog'liq so'rovlarga cheklov (brute-force'dan himoya)
  const limiter = limitYoqilgan
    ? rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
        message: { xato: "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring." } })
    : (req, res, next) => next();

  app.use(helmet());
  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json({ limit: "10kb" }));

  // Ulanishni tekshirish: bazaga oddiy so'rov yuboradi
  app.get("/api/health", async (req, res, next) => {
    try {
      const mashinalar = await prisma.mashina.count();
      res.json({ holat: "ok", baza: "SQLite ulangan", mashinalar });
    } catch (e) { next(e); }
  });

  app.use("/api/auth", authRoutes({ prisma, auth, limiter }));
  app.use("/api/mashinalar", mashinaRoutes({ prisma, auth }));
  app.use("/api/brendlar", brendRoutes({ prisma }));
  app.use("/api/sevimlilar", sevimliRoutes({ prisma, auth }));
  app.use("/api/arizalar", arizaRoutes({ prisma, auth }));

  app.use("/api", (req, res) => res.status(404).json({ xato: "Bunday API manzili yo'q" }));

  // Bulutga joylashda: tayyor (build qilingan) React saytini ham shu server tarqatadi.
  // Shunda frontend va backend bitta manzilda ishlaydi (CORS kerak emas).
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/dist");
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
  }

  // Umumiy xato ishlovchi
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ xato: "So'rov JSON formati noto'g'ri" });
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ xato: status === 500 ? "Server xatosi" : err.message });
  });

  return app;
}
