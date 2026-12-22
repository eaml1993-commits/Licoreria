/**
 * Motor de precios. Funciones puras: las usan la tienda, el carrito y el pedido,
 * de modo que el importe es siempre el mismo.
 *
 * Reglas:
 *  1. En cada línea se aplica una sola promoción: la que más ahorra.
 *  2. El cupón se calcula después, sobre el subtotal ya rebajado.
 *  3. Ningún descuento deja un importe por debajo de cero.
 */
export type PromotionRule = {
  id: string;
  name: string;
  type: "PERCENT" | "FIXED" | "BUY_X_PAY_Y" | "PACK_PRICE";
  scope: "ALL" | "CATEGORY" | "PRODUCT";
  value: number;
  buyQty: number | null;
  payQty: number | null;
  categoryId: string | null;
  productId: string | null;
};

export type PricedProduct = {
  id: string;
  priceCents: number;
  /** Categoría del producto y todas sus superiores. */
  categoryPath: string[];
};

export type CouponRule = {
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotalCents: number;
};

export function applies(rule: PromotionRule, product: PricedProduct) {
  if (rule.scope === "ALL") return true;
  if (rule.scope === "CATEGORY") return rule.categoryId !== null && product.categoryPath.includes(rule.categoryId);
  return rule.productId === product.id;
}

export function discountFor(rule: PromotionRule, unitCents: number, qty: number): number {
  const gross = unitCents * qty;
  let discount = 0;
  switch (rule.type) {
    case "PERCENT":
      discount = Math.round((unitCents * rule.value) / 100) * qty;
      break;
    case "FIXED":
      discount = Math.min(rule.value, unitCents) * qty;
      break;
    case "BUY_X_PAY_Y":
      if (rule.buyQty && rule.payQty != null && rule.buyQty > rule.payQty)
        discount = Math.floor(qty / rule.buyQty) * (rule.buyQty - rule.payQty) * unitCents;
      break;
    case "PACK_PRICE":
      if (rule.buyQty) discount = Math.floor(qty / rule.buyQty) * (rule.buyQty * unitCents - rule.value);
      break;
  }
  return Math.min(Math.max(discount, 0), gross);
}

export function priceLine(product: PricedProduct, qty: number, rules: PromotionRule[]) {
  let best: { rule: PromotionRule; discountCents: number } | null = null;
  for (const rule of rules) {
    if (!applies(rule, product)) continue;
    const discountCents = discountFor(rule, product.priceCents, qty);
    if (discountCents > (best?.discountCents ?? 0)) best = { rule, discountCents };
  }
  const grossCents = product.priceCents * qty;
  const discountCents = best?.discountCents ?? 0;
  return { grossCents, discountCents, netCents: grossCents - discountCents, promotion: best?.rule ?? null };
}

/** Promociones por cantidad (2x1, packs) que conviene anunciar aunque aún no se cumplan. */
export function quantityOffer(product: PricedProduct, rules: PromotionRule[]): PromotionRule | null {
  return (
    rules.find(
      (r) => (r.type === "BUY_X_PAY_Y" || r.type === "PACK_PRICE") && applies(r, product),
    ) ?? null
  );
}

export function couponDiscount(coupon: CouponRule, subtotalCents: number): number {
  if (subtotalCents < coupon.minSubtotalCents) return 0;
  const raw = coupon.type === "PERCENT" ? Math.round((subtotalCents * coupon.value) / 100) : coupon.value;
  return Math.min(raw, subtotalCents);
}

export function describeOffer(r: PromotionRule): string {
  const euros = (c: number) => (c / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  switch (r.type) {
    case "PERCENT":
      return `${r.value} % de descuento`;
    case "FIXED":
      return `${euros(r.value)} menos por unidad`;
    case "BUY_X_PAY_Y":
      return `Lleva ${r.buyQty}, paga ${r.payQty}`;
    case "PACK_PRICE":
      return `${r.buyQty} por ${euros(r.value)}`;
  }
}
