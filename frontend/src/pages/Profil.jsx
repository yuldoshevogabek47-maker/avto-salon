import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { pulFormat, rasmXato } from "../utils.js";

// Himoyalangan sahifa: faqat tizimga kirgan foydalanuvchi uchun
function Profil() {
  const { user } = useAuth();
  const [sevimlilar, setSevimlilar] = useState([]);
  const [arizalar, setArizalar] = useState([]);
  const [xato, setXato] = useState("");

  useEffect(() => {
    Promise.all([api("/sevimlilar"), api("/arizalar/mening")])
      .then(([s, a]) => { setSevimlilar(s.mashinalar); setArizalar(a); })
      .catch((e) => setXato(e.message));
  }, []);

  async function olibTashlash(id) {
    await api("/sevimlilar/" + id, { method: "DELETE" });
    setSevimlilar((e) => e.filter((m) => m.id !== id));
  }

  return (
    <section className="bolim"><div className="konteyner">
      <h2>Mening profilim</h2>
      <div className="profil-quti">
        <p><b>Ism:</b> {user.ism}</p>
        <p><b>Email:</b> {user.email}</p>
        <p><b>Rol:</b> {user.rol === "ADMIN" ? "Administrator" : "Foydalanuvchi"}</p>
      </div>
      {xato && <p className="forma-xabar xato">{xato}</p>}

      <h3 className="kichik-sarlavha">❤️ Sevimli mashinalar ({sevimlilar.length})</h3>
      {sevimlilar.length === 0 ? (
        <p className="bosh-xabar">Hozircha sevimli mashinalar yo'q.</p>
      ) : (
        <div className="karta-qator">
          {sevimlilar.map((m) => (
            <div className="karta" key={m.id}>
              <img className="karta-rasm" src={m.rasm} alt={m.nom} onError={rasmXato} />
              <h3>{m.nom}</h3>
              <p className="narx">{pulFormat(m.narx)}</p>
              <button className="tugma" onClick={() => olibTashlash(m.id)}>Olib tashlash</button>
            </div>
          ))}
        </div>
      )}

      <h3 className="kichik-sarlavha">📋 Mening arizalarim ({arizalar.length})</h3>
      {arizalar.length === 0 ? (
        <p className="bosh-xabar">Hozircha arizalar yo'q.</p>
      ) : (
        <div className="jadval-orash"><table className="jadval">
          <thead><tr><th>Sana</th><th>Mashina</th><th>Telefon</th><th>Holat</th></tr></thead>
          <tbody>
            {arizalar.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.createdAt).toLocaleDateString("uz-UZ")}</td>
                <td>{a.mashina ? a.mashina.nom : "—"}</td>
                <td>{a.telefon}</td>
                <td>{a.holat === "YANGI" ? "Yangi" : "Ko'rib chiqildi"}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div></section>
  );
}

export default Profil;
