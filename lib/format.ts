export function egp(n: number): string {
  const v = Number.isInteger(n) ? n.toString() : n.toFixed(2);
  return `EGP ${v.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

/** "+201001234567" -> "201001234567" for wa.me links. */
export function waNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}
