import { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { menyuElementlari } from "../data/mashinalar.js";
import { useAuth } from "../context/AuthContext.jsx";

// Navbar — navigatsiya menyusi + foydalanuvchi holati (kirish / chiqish)
function Navbar({ qorongi, temaniAlmashtirish }) {
  const [faol, setFaol] = useState("bosh");
  const [ochiq, setOchiq] = useState(false);
  const { user, chiqish } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const bosh = pathname === "/";

  // useEffect: faqat bosh sahifada scroll bo'yicha qaysi bo'lim ko'rinib turganini aniqlaydi
  useEffect(() => {
    if (!bosh) return;
    function kuzat() {
      let joriy = menyuElementlari[0].id;
      menyuElementlari.forEach((el) => {
        const bolim = document.getElementById(el.id);
        if (bolim && bolim.getBoundingClientRect().top <= 120) joriy = el.id;
      });
      setFaol(joriy);
    }
    window.addEventListener("scroll", kuzat);
    kuzat();
    return () => window.removeEventListener("scroll", kuzat); // tozalash
  }, [bosh]);

  function bosildi(e, id) {
    setFaol(id);
    setOchiq(false);
    // Bosh sahifada bo'lsak, to'g'ridan-to'g'ri skroll qilamiz
    if (bosh) {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function chiqishBosildi() {
    await chiqish();
    setOchiq(false);
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="konteyner">
        <button className="menyu-tugma" onClick={() => setOchiq(!ochiq)} aria-label="Menyu">
          {ochiq ? "✕" : "☰"}
        </button>
        <ul className={"nav-royxat" + (ochiq ? " ochiq" : "")}>
          {menyuElementlari.map((el) => (
            <li key={el.id}>
              <Link to={{ pathname: "/", hash: "#" + el.id }}
                    className={bosh && faol === el.id ? "faol" : ""}
                    onClick={(e) => bosildi(e, el.id)}>
                {el.nom}
              </Link>
            </li>
          ))}
          {user && <li><NavLink to="/profil" onClick={() => setOchiq(false)} className={({ isActive }) => (isActive ? "faol" : "")}>Profil</NavLink></li>}
          {user?.rol === "ADMIN" && <li><NavLink to="/admin" onClick={() => setOchiq(false)} className={({ isActive }) => (isActive ? "faol" : "")}>Admin</NavLink></li>}
        </ul>
        <div className="nav-ong">
          {user ? (
            <>
              <span className="salom">👤 {user.ism}</span>
              <button className="tema-tugma" onClick={chiqishBosildi}>Chiqish</button>
            </>
          ) : (
            <>
              <Link to="/kirish" className="tema-tugma">Kirish</Link>
              <Link to="/royxat" className="tema-tugma royxat-tugma">Ro'yxatdan o'tish</Link>
            </>
          )}
          <button className="tema-tugma" onClick={temaniAlmashtirish}>
            {qorongi ? "☀️ Yorug'" : "🌙 Qorong'i"}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
