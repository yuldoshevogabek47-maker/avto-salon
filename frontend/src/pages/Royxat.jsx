import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Royxat() {
  const { royxatdanOtish } = useAuth();
  const navigate = useNavigate();
  const [ism, setIsm] = useState("");
  const [email, setEmail] = useState("");
  const [parol, setParol] = useState("");
  const [parol2, setParol2] = useState("");
  const [xato, setXato] = useState("");
  const [band, setBand] = useState(false);

  async function yuborish(e) {
    e.preventDefault();
    setXato("");
    if (parol !== parol2) { setXato("Parollar bir xil emas"); return; }
    setBand(true);
    try {
      await royxatdanOtish(ism, email, parol);
      navigate("/", { replace: true });
    } catch (err) {
      setXato(err.message);
    }
    setBand(false);
  }

  return (
    <section className="bolim"><div className="konteyner">
      <h2>Ro'yxatdan o'tish</h2>
      <form className="forma" onSubmit={yuborish}>
        <input type="text" placeholder="Ismingiz" value={ism} onChange={(e) => setIsm(e.target.value)} autoComplete="name" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input type="password" placeholder="Parol (kamida 8 belgi, harf va raqam)" value={parol} onChange={(e) => setParol(e.target.value)} autoComplete="new-password" />
        <input type="password" placeholder="Parolni takrorlang" value={parol2} onChange={(e) => setParol2(e.target.value)} autoComplete="new-password" />
        <button type="submit" className="tugma" disabled={band}>{band ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}</button>
        <p className="forma-xabar xato">{xato}</p>
        <p className="forma-pastki">Hisobingiz bormi? <Link to="/kirish">Kirish</Link></p>
      </form>
    </div></section>
  );
}

export default Royxat;
