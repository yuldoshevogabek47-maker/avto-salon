import { useState, useEffect } from "react";
import { api } from "../api.js";
import Banner from "./Banner.jsx";
import Mashinalar from "./Mashinalar.jsx";
import Afzalliklar from "./Afzalliklar.jsx";
import Statistika from "./Statistika.jsx";
import Kredit from "./Kredit.jsx";
import ArizaForma from "./ArizaForma.jsx";

// Main — asosiy kontent qismi. Mashinalar to'liq ro'yxati bazadan bir marta olinadi
// (kredit kalkulyatori va ariza formasi uchun).
function Main() {
  const [hammasi, setHammasi] = useState([]);
  const [tanlanganId, setTanlanganId] = useState(null);

  useEffect(() => {
    api("/mashinalar")
      .then((d) => {
        setHammasi(d.mashinalar);
        if (d.mashinalar.length) setTanlanganId(d.mashinalar[0].id);
      })
      .catch(() => {}); // xatoni Mashinalar bo'limi ko'rsatadi
  }, []);

  return (
    <main>
      <Banner />
      <Mashinalar sotibOlish={setTanlanganId} />
      <Afzalliklar />
      <Statistika />
      <Kredit mashinalar={hammasi} tanlanganId={tanlanganId} tanlovOzgardi={setTanlanganId} />
      <ArizaForma mashinalar={hammasi} tanlanganId={tanlanganId} />
    </main>
  );
}

export default Main;
