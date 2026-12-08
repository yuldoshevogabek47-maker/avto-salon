import "dotenv/config";

// Muhit o'zgaruvchilari (.env faylidan o'qiladi)
export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
};

export function tekshirish() {
  if (!config.jwtSecret || config.jwtSecret.length < 16) {
    throw new Error("JWT_SECRET .env faylida kamida 16 belgidan iborat bo'lishi kerak");
  }
}
