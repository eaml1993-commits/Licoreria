import { categories, products, promotions, type Category, type Product } from "./data";
import { normalize, parseEuros } from "./format";
import { applies, describeOffer, priceLine, quantityOffer } from "./pricing";

export function categoryPath(id: string): Category[] {
  const c = categories.find((x) => x.id === id);
  return c ? [...(c.parentId ? categoryPath(c.parentId) : []), c] : [];
}
const within = (p: Product, categoryId: string) => categoryPath(p.categoryId).some((c) => c.id === categoryId);
export const toPriced = (p: Product) => ({ id: p.id, priceCents: p.priceCents, categoryPath: categoryPath(p.categoryId).map((c) => c.id) });

/** Precio de una unidad y oferta que se anuncia en la tarjeta y en la ficha. */
export function offerFor(p: Product) {
  const line = priceLine(toPriced(p), 1, promotions);
  const before = line.discountCents > 0 ? line.grossCents : (p.compareAtCents ?? null);
  const best = quantityOffer(toPriced(p), promotions) ?? line.promotion;
  return { unit: line.netCents, before, label: best ? describeOffer(best) : before ? "Oferta" : null };
}

export const SORTS = {
  destacados: "Destacados",
  "precio-asc": "Precio: de menor a mayor",
  "precio-desc": "Precio: de mayor a menor",
} as const;
export type Filters = { q?: string; categoria?: string; min?: string; max?: string; stock?: string; oferta?: string; orden?: string };

/** La dirección de la página es la única fuente de los filtros: se puede guardar o compartir. */
export const readFilters = (p: URLSearchParams): Filters =>
  Object.fromEntries((["q", "categoria", "min", "max", "stock", "oferta", "orden"] as const).flatMap((k) => {
    const v = p.get(k)?.trim().slice(0, 80);
    return v ? [[k, v]] : [];
  }));

export const shopUrl = (f: Filters) => {
  const p = new URLSearchParams(Object.entries(f).filter((e): e is [string, string] => !!e[1]));
  return p.size ? `/tienda?${p}` : "/tienda";
};

function matches(p: Product, f: Filters) {
  const text = normalize([p.name, p.sku, ...categoryPath(p.categoryId).map((c) => c.name)].join(" "));
  const min = f.min ? parseEuros(f.min) : null;
  const max = f.max ? parseEuros(f.max) : null;
  const { unit } = offerFor(p);
  return (
    (!f.q || normalize(f.q).split(" ").every((w) => text.includes(w))) &&
    (!f.categoria || within(p, f.categoria)) &&
    (min === null || unit >= min) && (max === null || unit <= max) &&
    (!f.stock || p.stock > 0) &&
    (!f.oferta || !!p.compareAtCents || promotions.some((r) => applies(r, toPriced(p))))
  );
}

export function listProducts(f: Filters) {
  const list = products.filter((p) => matches(p, f));
  if (f.orden === "precio-asc") list.sort((a, b) => offerFor(a).unit - offerFor(b).unit);
  if (f.orden === "precio-desc") list.sort((a, b) => offerFor(b).unit - offerFor(a).unit);
  return list;
}
export const countIn = (categoryId: string, f: Filters) => products.filter((p) => matches(p, { ...f, categoria: categoryId })).length;

/** Categorías sin subcategorías que tienen algún producto, con la foto del primero. */
export const showcase = () =>
  categories.flatMap((c) => {
    const own = products.filter((p) => p.categoryId === c.id);
    return own[0] ? [{ ...c, photo: own[0].photo, count: own.length }] : [];
  });
