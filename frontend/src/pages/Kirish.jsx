import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Kirish() {
  const { kirish } = useAuth();
  const navigate = useNavigate();
  const joy = useLocation();
  const [email, setEmail] = useState("");
  const [parol, setParol] = useState("");
  const [xato, setXato] = useState("");
  const [band, setBand] = useState(false);

  async function yuborish(e) {
    e.preventDefault();
    setBand(true);
    setXato("");
    try {
      await kirish(email, parol);
      navigate(joy.state?.dan || "/", { replace: true }); // himoyalangan sahifadan kelgan bo'lsa, o'shanga qaytadi
    } catch (err) {
      setXato(err.message);
    }
    setBand(false);
  }

  return (
    <section className="bolim"><div className="konteyner">
      <h2>Tizimga kirish</h2>
      <form className="forma" onSubmit={yuborish}>
        {joy.state?.xabar && <p className="forma-xabar">{joy.state.xabar}</p>}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input type="password" placeholder="Parol" value={parol} onChange={(e) => setParol(e.target.value)} autoComplete="current-password" />
        <button type="submit" className="tugma" disabled={band}>{band ? "Kirilmoqda..." : "Kirish"}</button>
        <p className="forma-xabar xato">{xato}</p>
        <p className="forma-pastki">Hisobingiz yo'qmi? <Link to="/royxat">Ro'yxatdan o'ting</Link></p>
      </form>
    </div></section>
  );
}

export default Kirish;
