import { useState, useEffect, useRef } from "react";
import { statistika } from "../data/mashinalar.js";

// Raqam sanagich: ekranda ko'ringanda 0 dan maqsadgacha sanaydi (useEffect + IntersectionObserver)
function Hisoblagich({ maqsad, yozuv }) {
  const [qiymat, setQiymat] = useState(0);
  const elRef = useRef(null);

  useEffect(() => {
    let taymer = null;
    const kuzatuvchi = new IntersectionObserver((yozuvlar) => {
      if (yozuvlar[0].isIntersecting) {
        const qadam = Math.max(1, Math.floor(maqsad / 60));
        let hozir = 0;
        taymer = setInterval(() => {
          hozir += qadam;
          if (hozir >= maqsad) {
            hozir = maqsad;
            clearInterval(taymer);
          }
          setQiymat(hozir);
        }, 25);
        kuzatuvchi.disconnect();
      }
    });
    if (elRef.current) kuzatuvchi.observe(elRef.current);
    return () => {
      kuzatuvchi.disconnect();
      if (taymer) clearInterval(taymer);
    };
  }, [maqsad]);

  return (
    <div>
      <b ref={elRef}>{qiymat}+</b>
      <span>{yozuv}</span>
    </div>
  );
}

function Statistika() {
  return (
    <section className="statistika">
      <div className="konteyner stat-qator">
        {statistika.map((s) => (
          <Hisoblagich key={s.yozuv} maqsad={s.maqsad} yozuv={s.yozuv} />
        ))}
      </div>
    </section>
  );
}

export default Statistika;
