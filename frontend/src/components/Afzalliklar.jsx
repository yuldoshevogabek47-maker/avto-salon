import { afzalliklar } from "../data/mashinalar.js";

function Afzalliklar() {
  return (
    <section id="afzalliklar" className="bolim alohida">
      <div className="konteyner">
        <h2>Nega aynan biz?</h2>
        <div className="afzallik-qator">
          {afzalliklar.map((a) => (
            <div className="afzallik" key={a.sarlavha}>
              <div className="ikon">{a.ikon}</div>
              <h3>{a.sarlavha}</h3>
              <p>{a.matn}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Afzalliklar;
