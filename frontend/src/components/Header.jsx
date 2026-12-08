// Header — sahifaning yuqori qismi. Ma'lumot PROPS orqali keladi.
function Header({ nom, telefon, manzil }) {
  return (
    <header className="header">
      <div className="konteyner">
        <div className="logo">🚗 {nom.slice(0, 4)}<span>{nom.slice(4)}</span></div>
        <div className="header-aloqa">📍 {manzil} &nbsp;|&nbsp; 📞 {telefon}</div>
      </div>
    </header>
  );
}

export default Header;
