import { rasmXato } from "../utils.js";

function Banner() {
  return (
    <section id="bosh" className="banner">
      <div className="konteyner">
        <div>
          <h1>Orzuingizdagi mashinani biz bilan toping</h1>
          <p>Eng yaxshi narxlar, qulay kredit va rasmiy kafolat. Benzin, gibrid va elektr mashinalar bir joyda.</p>
          <a href="#mashinalar" className="tugma">Mashinalarni ko'rish</a>
        </div>
        <img src="/images/banner.jpg" alt="Avto salon" onError={rasmXato} />
      </div>
    </section>
  );
}

export default Banner;
