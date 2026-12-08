import { useState, useEffect } from "react";

// Back to Top — alohida React komponenti
function TepagaQaytish() {
  const [korinadi, setKorinadi] = useState(false);

  // useEffect: scroll hodisasini kuzatadi
  useEffect(() => {
    function kuzat() { setKorinadi(window.scrollY > 300); }
    window.addEventListener("scroll", kuzat);
    kuzat();
    return () => window.removeEventListener("scroll", kuzat);
  }, []);

  return (
    <button type="button" title="Tepaga qaytish"
            className={"tepaga-tugma" + (korinadi ? " korinadi" : "")}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      ↑
    </button>
  );
}

export default TepagaQaytish;
