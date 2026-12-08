// Pulni "$14 500" ko'rinishiga keltiradi
export function pulFormat(son) {
  return "$" + Math.round(son).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Rasm topilmasa zaxira rasm (car.svg) chiqadi
export function rasmXato(e) {
  if (!e.target.src.endsWith("/images/car.svg")) e.target.src = "/images/car.svg";
}
