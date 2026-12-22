const euro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", useGrouping: "always" });

export const formatPrice = (cents: number) => euro.format(cents / 100);
export const formatAbv = (tenths: number) => `${(tenths / 10).toLocaleString("es-ES")} % vol.`;
export const formatVolume = (ml: number) => (ml >= 1000 ? `${(ml / 1000).toLocaleString("es-ES")} l` : `${ml / 10} cl`);

/** "24,90" o "24.90" → 2490. Devuelve null si no es un importe válido. */
export function parseEuros(input: string): number | null {
  const s = input.trim().replace(/\s|€/g, "");
  if (!/^\d{1,6}([.,]\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s.replace(",", ".")) * 100);
}
/** Sin acentos y en minúsculas, para comparar textos de búsqueda. */
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

