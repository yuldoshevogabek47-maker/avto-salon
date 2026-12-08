import { useState, useEffect } from "react";
import { api } from "../api.js";
import { pulFormat } from "../utils.js";

const BOSH_FORMA = { nom: "", yil: 2025, yoqilgi: "Benzin", narx: "", rasm: "/images/car.svg", brendId: "", texnikMatn: "" };

// Texnik ko'rsatkichlar textarea'da "Nom: qiymat" qatorlari ko'rinishida yoziladi
const texnikdanMatn = (t) => t.map((x) => x.nom + ": " + x.qiymat).join("\n");
const matndanTexnik = (matn) =>
  matn.split("\n").map((q) => q.split(":")).filter((p) => p.length >= 2)
    .map((p) => ({ nom: p[0].trim(), qiymat: p.slice(1).join(":").trim() }));

// Faqat ADMIN roli uchun sahifa (ruxsat Himoya komponenti va backend'da ikki marta tekshiriladi)
function Admin() {
  const [bolim, setBolim] = useState("arizalar");
  const [arizalar, setArizalar] = useState([]);
  const [mashinalar, setMashinalar] = useState([]);
  const [brendlar, setBrendlar] = useState([]);
  const [forma, setForma] = useState(BOSH_FORMA);
  const [tahrirId, setTahrirId] = useState(null);
  const [xabar, setXabar] = useState({ matn: "", turi: "" });

  function yukla() {
    Promise.all([api("/arizalar"), api("/mashinalar"), api("/brendlar")])
      .then(([a, m, b]) => { setArizalar(a); setMashinalar(m.mashinalar); setBrendlar(b); })
      .catch((e) => setXabar({ matn: e.message, turi: "xato" }));
  }
  useEffect(yukla, []);

  const ok = (matn) => setXabar({ matn, turi: "muvaffaqiyat" });
  const xato = (e) => setXabar({ matn: e.message, turi: "xato" });
  const o = (kalit) => (e) => setForma({ ...forma, [kalit]: e.target.value });

  async function holatAlmashtir(a) {
    try {
      const yangi = await api("/arizalar/" + a.id, { method: "PATCH", body: { holat: a.holat === "YANGI" ? "KORILDI" : "YANGI" } });
      setArizalar((r) => r.map((x) => (x.id === a.id ? yangi : x)));
    } catch (e) { xato(e); }
  }
  async function arizaOchir(id) {
    if (!confirm("Arizani o'chirasizmi?")) return;
    try { await api("/arizalar/" + id, { method: "DELETE" }); setArizalar((r) => r.filter((x) => x.id !== id)); ok("Ariza o'chirildi"); }
    catch (e) { xato(e); }
  }

  function tahrirlash(m) {
    setTahrirId(m.id);
    setForma({ nom: m.nom, yil: m.yil, yoqilgi: m.yoqilgi, narx: m.narx, rasm: m.rasm, brendId: m.brend?.id || "", texnikMatn: texnikdanMatn(m.texnik) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function bekor() { setTahrirId(null); setForma(BOSH_FORMA); }

  async function saqlash(e) {
    e.preventDefault();
    const body = { ...forma, yil: Number(forma.yil), narx: Number(forma.narx), brendId: Number(forma.brendId), texnik: matndanTexnik(forma.texnikMatn) };
    try {
      if (tahrirId) await api("/mashinalar/" + tahrirId, { method: "PUT", body });
      else await api("/mashinalar", { method: "POST", body });
      ok(tahrirId ? "Mashina yangilandi" : "Mashina qo'shildi");
      bekor();
      yukla();
    } catch (err) { xato(err); }
  }
  async function mashinaOchir(m) {
    if (!confirm(m.nom + " o'chirilsinmi?")) return;
    try { await api("/mashinalar/" + m.id, { method: "DELETE" }); setMashinalar((r) => r.filter((x) => x.id !== m.id)); ok("Mashina o'chirildi"); }
    catch (e) { xato(e); }
  }

  return (
    <section className="bolim"><div className="konteyner">
      <h2>Admin panel</h2>
      <div className="tablar">
        <button className={"tema-tugma" + (bolim === "arizalar" ? " faol-tab" : "")} onClick={() => setBolim("arizalar")}>📋 Arizalar ({arizalar.length})</button>
        <button className={"tema-tugma" + (bolim === "mashinalar" ? " faol-tab" : "")} onClick={() => setBolim("mashinalar")}>🚗 Mashinalar ({mashinalar.length})</button>
      </div>
      <p className={"forma-xabar " + xabar.turi}>{xabar.matn}</p>

      {bolim === "arizalar" && (
        arizalar.length === 0 ? <p className="bosh-xabar">Arizalar yo'q.</p> : (
          <div className="jadval-orash"><table className="jadval">
            <thead><tr><th>Sana</th><th>Ism</th><th>Telefon</th><th>Mashina</th><th>Foydalanuvchi</th><th>Holat</th><th></th></tr></thead>
            <tbody>
              {arizalar.map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.createdAt).toLocaleDateString("uz-UZ")}</td>
                  <td>{a.ism}</td><td>{a.telefon}</td>
                  <td>{a.mashina ? a.mashina.nom : "—"}</td>
                  <td>{a.user ? a.user.email : "mehmon"}</td>
                  <td><button className="kichik-tugma" onClick={() => holatAlmashtir(a)}>{a.holat === "YANGI" ? "🆕 Yangi" : "✅ Ko'rildi"}</button></td>
                  <td><button className="kichik-tugma xavfli" onClick={() => arizaOchir(a.id)}>O'chirish</button></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )
      )}

      {bolim === "mashinalar" && (
        <>
          <form className="forma admin-forma" onSubmit={saqlash}>
            <h3>{tahrirId ? "Mashinani tahrirlash" : "Yangi mashina qo'shish"}</h3>
            <input placeholder="Nomi (masalan, Kia K5)" value={forma.nom} onChange={o("nom")} />
            <select value={forma.brendId} onChange={o("brendId")}>
              <option value="">Brendni tanlang</option>
              {brendlar.map((b) => <option key={b.id} value={b.id}>{b.nom}</option>)}
            </select>
            <input type="number" placeholder="Yil" value={forma.yil} onChange={o("yil")} />
            <select value={forma.yoqilgi} onChange={o("yoqilgi")}>
              {["Benzin", "Gaz-benzin", "Gibrid", "Elektr"].map((y) => <option key={y}>{y}</option>)}
            </select>
            <input type="number" placeholder="Narxi ($)" value={forma.narx} onChange={o("narx")} />
            <input placeholder="Rasm manzili (/images/...)" value={forma.rasm} onChange={o("rasm")} />
            <textarea rows="4" placeholder={"Texnik ko'rsatkichlar (har qatorda Nom: qiymat)\nDvigatel: 1.5 L\nQuvvat: 106 ot kuchi"} value={forma.texnikMatn} onChange={o("texnikMatn")} />
            <button type="submit" className="tugma">{tahrirId ? "Saqlash" : "Qo'shish"}</button>
            {tahrirId && <button type="button" className="tema-tugma" onClick={bekor}>Bekor qilish</button>}
          </form>

          <div className="jadval-orash"><table className="jadval">
            <thead><tr><th>ID</th><th>Nomi</th><th>Brend</th><th>Yil</th><th>Yoqilg'i</th><th>Narx</th><th></th></tr></thead>
            <tbody>
              {mashinalar.map((m) => (
                <tr key={m.id}>
                  <td>{m.id}</td><td>{m.nom}</td><td>{m.brend?.nom}</td><td>{m.yil}</td><td>{m.yoqilgi}</td><td>{pulFormat(m.narx)}</td>
                  <td className="amallar">
                    <button className="kichik-tugma" onClick={() => tahrirlash(m)}>Tahrirlash</button>
                    <button className="kichik-tugma xavfli" onClick={() => mashinaOchir(m)}>O'chirish</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </>
      )}
    </div></section>
  );
}

export default Admin;
