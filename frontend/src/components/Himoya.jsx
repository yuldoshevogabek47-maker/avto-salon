import { Navigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Himoyalangan sahifa: kirmagan foydalanuvchi /kirish'ga yo'naltiriladi,
// roli mos kelmasa "Ruxsat yo'q" ko'rsatiladi.
function Himoya({ rol, children }) {
  const { user, yuklanmoqda } = useAuth();
  const joy = useLocation();

  if (yuklanmoqda) return <p className="bosh-xabar">Yuklanmoqda...</p>;
  if (!user) return <Navigate to="/kirish" replace state={{ dan: joy.pathname }} />;
  if (rol && user.rol !== rol) {
    return (
      <section className="bolim"><div className="konteyner bosh-sahifa">
        <h2>403 — Ruxsat yo'q</h2>
        <p className="bosh-xabar">Bu sahifa faqat administratorlar uchun.</p>
        <Link to="/" className="tugma">Bosh sahifaga qaytish</Link>
      </div></section>
    );
  }
  return children;
}

export default Himoya;
