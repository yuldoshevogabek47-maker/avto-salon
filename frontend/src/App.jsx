import { useState, useEffect } from "react";
import { Routes, Route, Outlet, useLocation, Link } from "react-router-dom";
import Header from "./components/Header.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import TepagaQaytish from "./components/TepagaQaytish.jsx";
import Himoya from "./components/Himoya.jsx";
import Home from "./pages/Home.jsx";
import Kirish from "./pages/Kirish.jsx";
import Royxat from "./pages/Royxat.jsx";
import Profil from "./pages/Profil.jsx";
import Admin from "./pages/Admin.jsx";

const salon = {
  nom: "AvtoSalon",
  telefon: "+998 90 123 45 67",
  manzil: "Toshkent sh., Amir Temur ko'chasi 12",
};

// Barcha sahifalar uchun umumiy qobiq: Header, Navbar, Footer
function Layout() {
  // Yorug' / qorong'i rejim holati (useState), oxirgi tanlov xotiradan tiklanadi
  const [qorongi, setQorongi] = useState(() => {
    try { return localStorage.getItem("tema") === "dark"; }
    catch (xato) { return false; }
  });

  useEffect(() => {
    document.body.classList.toggle("dark", qorongi);
    try { localStorage.setItem("tema", qorongi ? "dark" : "light"); } catch (xato) {}
  }, [qorongi]);

  // Boshqa sahifadan "/#kredit" kabi havolaga o'tilganda kerakli bo'limga skroll qiladi
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <Header nom={salon.nom} telefon={salon.telefon} manzil={salon.manzil} />
      <Navbar qorongi={qorongi} temaniAlmashtirish={() => setQorongi(!qorongi)} />
      <Outlet />
      <Footer nom={salon.nom} telefon={salon.telefon} manzil={salon.manzil} />
      <TepagaQaytish />
    </>
  );
}

function Topilmadi() {
  return (
    <section className="bolim"><div className="konteyner bosh-sahifa">
      <h2>404 — Sahifa topilmadi</h2>
      <Link to="/" className="tugma">Bosh sahifaga qaytish</Link>
    </div></section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="kirish" element={<Kirish />} />
        <Route path="royxat" element={<Royxat />} />
        {/* Himoyalangan sahifalar */}
        <Route path="profil" element={<Himoya><Profil /></Himoya>} />
        <Route path="admin" element={<Himoya rol="ADMIN"><Admin /></Himoya>} />
        <Route path="*" element={<Topilmadi />} />
      </Route>
    </Routes>
  );
}

export default App;
