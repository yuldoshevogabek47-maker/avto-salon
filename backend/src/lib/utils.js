// Async route'dagi xatolarni Express xato ishlovchisiga uzatadi
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Foydalanuvchiga parolsiz ma'lumot qaytariladi
export function ochiqUser(u) {
  return { id: u.id, ism: u.ism, email: u.email, rol: u.rol };
}

// Mashinani frontend uchun qulay ko'rinishga keltiradi
export function mashinaFormat(m) {
  return {
    id: m.id,
    nom: m.nom,
    yil: m.yil,
    yoqilgi: m.yoqilgi,
    narx: m.narx,
    rasm: m.rasm,
    brend: m.brend ? { id: m.brend.id, nom: m.brend.nom } : null,
    texnik: (m.texnik || []).map((t) => ({ nom: t.nom, qiymat: t.qiymat })),
  };
}

export class HttpXato extends Error {
  constructor(status, xabar) {
    super(xabar);
    this.status = status;
  }
}

export function idOl(qiymat) {
  const n = Number(qiymat);
  if (!Number.isInteger(n) || n <= 0) throw new HttpXato(400, "Noto'g'ri identifikator");
  return n;
}
