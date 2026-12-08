// Footer — sahifaning pastki qismi (PROPS orqali ma'lumot oladi)
function Footer({ nom, telefon, manzil }) {
  return (
    <footer className="footer">
      <div className="konteyner">
        <div>
          <h4>🚗 {nom}</h4>
          <p>Ishonchli avtomobil savdosi</p>
        </div>
        <div>
          <h4>Aloqa</h4>
          <p>📍 {manzil}</p>
          <p>📞 {telefon}</p>
          <p>Muallif:Yuldoshev Og'abek</p>
        </div>
        <div>
          <h4>Ish vaqti</h4>
          <p>Dushanba – Shanba: 8:00 – 20:00</p>
          <p>Yakshanba: dam olish kuni</p>
        </div>
        ogabek
      </div>
      <div className="footer-past">© {new Date().getFullYear()} {nom}. Barcha huquqlar himoyalangan.</div>
    </footer>
  );
}

export default Footer;
