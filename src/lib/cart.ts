import { coupons, products, promotions, store } from "./data";
import { toPriced } from "./catalog";
import { formatPrice } from "./format";
import { couponDiscount, priceLine } from "./pricing";

export const MAX_QTY = 24;
export type Cart = { items: [id: string, qty: number][]; coupon?: string };
export const EMPTY_CART: Cart = { items: [] };

/** El navegador puede traer cualquier cosa guardada: solo se acepta lo que encaja con el catálogo. */
export function parseCart(raw: unknown): Cart {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as Cart).items)) return EMPTY_CART;
  const { items, coupon } = raw as { items: unknown[]; coupon?: unknown };
  const seen = new Set<string>();
  const valid = items.flatMap((e): Cart["items"] => {
    if (!Array.isArray(e)) return [];
    const [id, qty] = e as unknown[];
    if (typeof id !== "string" || seen.has(id) || !products.some((p) => p.id === id)) return [];
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return [];
    seen.add(id);
    return [[id, qty]];
  });
  return { items: valid, ...(typeof coupon === "string" && coupon ? { coupon: coupon.slice(0, 30) } : {}) };
}

export function setQty(cart: Cart, id: string, qty: number): Cart {
  if (qty <= 0) return { ...cart, items: cart.items.filter(([i]) => i !== id) };
  const next = Math.min(qty, MAX_QTY);
  return {
    ...cart,
    items: cart.items.some(([i]) => i === id) ? cart.items.map(([i, q]) => [i, i === id ? next : q]) : [...cart.items, [id, next]],
  };
}

/** Líneas, descuentos, envío y total. El carrito no guarda precios: siempre se calculan desde el catálogo. */
export function quote(cart: Cart) {
  const lines = cart.items.flatMap(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    return product ? [{ product, qty, short: product.stock < qty, ...priceLine(toPriced(product), qty, promotions) }] : [];
  });
  const subtotalCents = lines.reduce((n, l) => n + l.grossCents, 0);
  const promotionCents = lines.reduce((n, l) => n + l.discountCents, 0);
  const afterPromos = subtotalCents - promotionCents;

  let couponCents = 0;
  let couponError: string | null = null;
  if (cart.coupon) {
    const coupon = Object.hasOwn(coupons, cart.coupon) ? coupons[cart.coupon] : undefined;
    if (!coupon) couponError = "Este cupón no existe.";
    else if (afterPromos < coupon.minSubtotalCents) couponError = `Este cupón pide una compra mínima de ${formatPrice(coupon.minSubtotalCents)}.`;
    else couponCents = couponDiscount(coupon, afterPromos);
  }
  const goods = afterPromos - couponCents;
  const shippingCents = lines.length === 0 || goods >= store.freeShippingFromCents ? 0 : store.shippingCents;
  return { lines, subtotalCents, promotionCents, couponCents, couponError, shippingCents, totalCents: goods + shippingCents };
}
