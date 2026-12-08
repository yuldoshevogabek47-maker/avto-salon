import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

// Ariza formasi: controlled input (useState) + onSubmit. Ariza backend orqali bazaga yoziladi.
function ArizaForma({ mashinalar, tanlanganId }) {
  const { user } = useAuth();
  const [ism, setIsm] = useState("");
  const [tel, setTel] = useState("");
  const [mashinaId, setMashinaId] = useState("");
  const [xabar, setXabar] = useState({ matn: "", turi: "" });
  const [yuborilmoqda, setYuborilmoqda] = useState(false);

  // Kirgan foydalanuvchining ismi avtomatik to'ldiriladi
  useEffect(() => { if (user && !ism) setIsm(user.ism); }, [user]);
  // "Sotib olish" bosilganda shu mashina ariza formasida ham tanlanadi
  useEffect(() => { if (tanlanganId) setMashinaId(String(tanlanganId)); }, [tanlanganId]);

  async function yuborish(hodisa) {
    hodisa.preventDefault(); // sahifa yangilanib ketmasligi uchun
    setYuborilmoqda(true);
    try {
      await api("/arizalar", { method: "POST", body: { ism, telefon: tel, mashinaId: mashinaId || undefined } });
      setXabar({ matn: "Rahmat, " + ism.trim() + "! Arizangiz qabul qilindi.", turi: "muvaffaqiyat" });
      setIsm(user ? user.ism : "");
      setTel("");
    } catch (e) {
      setXabar({ matn: e.message, turi: "xato" });
    }
    setYuborilmoqda(false);
  }

  return (
    <section id="aloqa" className="bolim alohida">
      <div className="konteyner">
        <h2>Ariza qoldiring</h2>
        <form className="forma" onSubmit={yuborish}>
          <input type="text" placeholder="Ismingiz" value={ism} onChange={(e) => setIsm(e.target.value)} />
          <input type="tel" placeholder="Telefon raqamingiz" value={tel} onChange={(e) => setTel(e.target.value)} />
          <select value={mashinaId} onChange={(e) => setMashinaId(e.target.value)}>
            <option value="">Mashina tanlanmagan</option>
            {mashinalar.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
          <button type="submit" className="tugma" disabled={yuborilmoqda}>
            {yuborilmoqda ? "Yuborilmoqda..." : "Yuborish"}
          </button>
          <p className={"forma-xabar " + xabar.turi}>{xabar.matn}</p>
        </form>
      </div>
    </section>
  );
}

export default ArizaForma;
