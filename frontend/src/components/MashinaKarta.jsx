import { pulFormat, rasmXato } from "../utils.js";

// Bitta mashina kartochkasi. Hamma ma'lumot PROPS orqali keladi (bazadan kelgan yozuv).
function MashinaKarta({ mashina, sevimli, yurakBosildi, sotibOlish }) {
  return (
    <div className="karta">
      <button className="yurak" title="Sevimlilarga" onClick={() => yurakBosildi(mashina.id)}>
        {sevimli ? "❤️" : "🤍"}
      </button>
      <img className="karta-rasm" src={mashina.rasm} alt={mashina.nom} onError={rasmXato} />
      <h3>{mashina.nom}</h3>
      <p>Brend: {mashina.brend?.nom}<br />Yil: {mashina.yil}<br />Yoqilg'i: {mashina.yoqilgi}</p>
      <details className="texnik-blok">
        <summary>Texnik ko'rsatkichlar</summary>
        <ul className="texnik">
          {mashina.texnik.map((t) => (
            <li key={t.nom}><span>{t.nom}</span><b>{t.qiymat}</b></li>
          ))}
        </ul>
      </details>
      <p className="narx">{pulFormat(mashina.narx)}</p>
      <a href="#kredit" className="tugma" onClick={() => sotibOlish(mashina.id)}>Sotib olish</a>
    </div>
  );
}

export default MashinaKarta;
