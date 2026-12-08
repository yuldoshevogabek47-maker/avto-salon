import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import MashinaKarta from "./MashinaKarta.jsx";

// Mashinalar ro'yxati. Qidiruv, filtr va saralash BACKEND API orqali SQLite bazasida bajariladi.
function Mashinalar({ sotibOlish }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [qidiruv, setQidiruv] = useState("");
  const [yoqilgi, setYoqilgi] = useState("hammasi");
  const [brendId, setBrendId] = useState("");
  const [tartib, setTartib] = useState("oddiy");

  const [brendlar, setBrendlar] = useState([]);
  const [royxat, setRoyxat] = useState([]);
  const [yuklanmoqda, setYuklanmoqda] = useState(true);
  const [xato, setXato] = useState("");
  const [sevimliIds, setSevimliIds] = useState([]);

  useEffect(() => {
    api("/brendlar").then(setBrendlar).catch(() => {});
  }, []);

  // Qidiruv: foydalanuvchi yozishni to'xtatgach (300 ms) so'rov yuboriladi, eski so'rov bekor qilinadi
  useEffect(() => {
    const nazorat = new AbortController();
    const kechikish = setTimeout(async () => {
      setYuklanmoqda(true);
      const p = new URLSearchParams({ yoqilgi, tartib });
      if (qidiruv.trim()) p.set("q", qidiruv.trim());
      if (brendId) p.set("brendId", brendId);
      try {
        const d = await api("/mashinalar?" + p, { signal: nazorat.signal });
        setRoyxat(d.mashinalar);
        setXato("");
        setYuklanmoqda(false);
      } catch (e) {
        if (e.name === "AbortError") return;
        setXato(e.message);
        setRoyxat([]);
        setYuklanmoqda(false);
      }
    }, 300);
    return () => { clearTimeout(kechikish); nazorat.abort(); };
  }, [qidiruv, yoqilgi, brendId, tartib]);

  // Kirgan foydalanuvchining sevimlilari serverdan olinadi
  useEffect(() => {
    if (!user) { setSevimliIds([]); return; }
    api("/sevimlilar").then((d) => setSevimliIds(d.mashinalar.map((m) => m.id))).catch(() => {});
  }, [user]);

  async function yurakBosildi(id) {
    if (!user) { navigate("/kirish", { state: { xabar: "Sevimlilarga qo'shish uchun avval tizimga kiring." } }); return; }
    const bor = sevimliIds.includes(id);
    try {
      await api("/sevimlilar/" + id, { method: bor ? "DELETE" : "POST" });
      setSevimliIds((e) => (bor ? e.filter((x) => x !== id) : [...e, id]));
    } catch (e) { setXato(e.message); }
  }

  return (
    <section id="mashinalar" className="bolim">
      <div className="konteyner">
        <h2>Bizning mashinalar</h2>

        <div className="boshqaruv">
          <input type="text" placeholder="Mashina, brend yoki yil bo'yicha qidiring..." value={qidiruv}
                 onChange={(e) => setQidiruv(e.target.value)} />
          <select value={brendId} onChange={(e) => setBrendId(e.target.value)}>
            <option value="">Barcha brendlar</option>
            {brendlar.map((b) => <option key={b.id} value={b.id}>{b.nom}</option>)}
          </select>
          <select value={yoqilgi} onChange={(e) => setYoqilgi(e.target.value)}>
            <option value="hammasi">Barcha yoqilg'i turlari</option>
            <option value="Benzin">Benzin</option>
            <option value="Gaz-benzin">Gaz-benzin</option>
            <option value="Gibrid">Gibrid</option>
            <option value="Elektr">Elektr</option>
          </select>
          <select value={tartib} onChange={(e) => setTartib(e.target.value)}>
            <option value="oddiy">Saralash</option>
            <option value="arzon">Arzonidan qimmatiga</option>
            <option value="qimmat">Qimmatidan arzoniga</option>
          </select>
          <p className="soni">
            {yuklanmoqda ? "Qidirilmoqda..." : royxat.length > 0
              ? royxat.length + " ta mashina topildi" + (user ? " · Sevimlilar: " + sevimliIds.length : "")
              : "Hech narsa topilmadi."}
          </p>
        </div>

        {xato && <p className="forma-xabar xato">{xato}</p>}

        {royxat.length > 0 ? (
          <div className="karta-qator">
            {royxat.map((m) => (
              <MashinaKarta key={m.id} mashina={m} sevimli={sevimliIds.includes(m.id)}
                            yurakBosildi={yurakBosildi} sotibOlish={sotibOlish} />
            ))}
          </div>
        ) : (
          !yuklanmoqda && !xato && (
            <p className="bosh-xabar">😕 «{qidiruv || "tanlangan filtr"}» bo'yicha hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.</p>
          )
        )}
      </div>
    </section>
  );
}

export default Mashinalar;
