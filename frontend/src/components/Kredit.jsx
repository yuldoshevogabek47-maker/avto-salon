import { useState } from "react";
import { pulFormat } from "../utils.js";

// Kredit kalkulyatori. Tanlangan mashina PROPS orqali keladi.
function Kredit({ mashinalar, tanlanganId, tanlovOzgardi }) {
  const [boshlangichFoiz, setBoshlangichFoiz] = useState(20);
  const [oy, setOy] = useState(36);
  const [yillikFoiz, setYillikFoiz] = useState(18);

  const tanlangan = mashinalar.find((m) => m.id === tanlanganId) || mashinalar[0];
  if (!tanlangan) {
    return (
      <section id="kredit" className="bolim">
        <div className="konteyner"><h2>Kredit kalkulyatori</h2><p className="bosh-xabar">Mashinalar yuklanmoqda...</p></div>
      </section>
    );
  }
  const narx = tanlangan.narx;
  const boshlangich = (narx * boshlangichFoiz) / 100;
  const summa = narx - boshlangich;
  const oylikFoiz = yillikFoiz / 12 / 100;
  // Annuitet formulasi
  const oylik = oylikFoiz === 0 ? summa / oy : (summa * oylikFoiz) / (1 - Math.pow(1 + oylikFoiz, -oy));
  const jami = oylik * oy;
  const ortiqcha = jami - summa;

  return (
    <section id="kredit" className="bolim">
      <div className="konteyner">
        <h2>Kredit kalkulyatori</h2>
        <div className="kredit-quti">
          <div className="kredit-forma">
            <label>
              Mashinani tanlang
              <select value={tanlangan.id} onChange={(e) => tanlovOzgardi(Number(e.target.value))}>
                {mashinalar.map((m) => (
                  <option key={m.id} value={m.id}>{m.nom} ({pulFormat(m.narx)})</option>
                ))}
              </select>
            </label>
            <label>
              Boshlang'ich to'lov: <b>{boshlangichFoiz}%</b>
              <input type="range" min="10" max="70" step="5" value={boshlangichFoiz}
                     onChange={(e) => setBoshlangichFoiz(Number(e.target.value))} />
            </label>
            <label>
              Muddat: <b>{oy} oy</b>
              <input type="range" min="12" max="84" step="6" value={oy}
                     onChange={(e) => setOy(Number(e.target.value))} />
            </label>
            <label>
              Yillik foiz: <b>{yillikFoiz}%</b>
              <input type="range" min="0" max="30" step="1" value={yillikFoiz}
                     onChange={(e) => setYillikFoiz(Number(e.target.value))} />
            </label>
          </div>

          <div className="kredit-natija">
            <p>Oylik to'lov</p>
            <h3>{pulFormat(oylik)}</h3>
            <ul>
              <li><span>Mashina narxi</span><b>{pulFormat(narx)}</b></li>
              <li><span>Boshlang'ich to'lov</span><b>{pulFormat(boshlangich)}</b></li>
              <li><span>Kredit summasi</span><b>{pulFormat(summa)}</b></li>
              <li><span>Jami to'lov</span><b>{pulFormat(jami + boshlangich)}</b></li>
              <li><span>Ortiqcha to'lov</span><b>{pulFormat(ortiqcha)}</b></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Kredit;
