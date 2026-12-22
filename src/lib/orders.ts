import { ageOn, isSaleBlocked } from "./age";
import type { Cart } from "./cart";
import { quote } from "./cart";
import { regions } from "./data";

export type Channel = "WEB" | "WHATSAPP";
export type Order = {
  number: number; channel: Channel;
  name: string; address: string; postalCode: string; city: string; region: string; notes: string;
  subtotalCents: number; promotionCents: number; couponCents: number; shippingCents: number; totalCents: number; couponCode: string | null;
  items: { name: string; quantity: number; unitCents: number; discountCents: number }[];
};
export type OrderResult = { order: Order } | { error: string; fields?: Record<string, string> };

const RULES: Record<string, [RegExp, string]> = {
  name: [/^.{2,120}$/, "Escribe tu nombre y apellidos."],
  email: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Escribe un correo válido."],
  phone: [/^\+?[\d\s]{9,18}$/, "Escribe un teléfono válido."],
  address: [/^.{2,200}$/, "Escribe la dirección."],
  postalCode: [/^\d{5}$/, "El código postal tiene 5 cifras."],
  city: [/^.{2,120}$/, "Escribe la población."],
  terms: [/^on$/, "Acepta las condiciones para continuar."],
};

/** Prepara un pedido de muestra. No se envía a ningún sitio: en una tienda real este paso va en un servidor. */
export function createOrder(cart: Cart, form: Record<string, string>, now = new Date()): OrderResult {
  const v = (k: string) => (form[k] ?? "").trim();
  const fields: Record<string, string> = {};
  for (const [k, [rule, message]] of Object.entries(RULES)) if (!rule.test(v(k))) fields[k] = message;
  const age = ageOn({ y: Number(v("year")), m: Number(v("month")), d: Number(v("day")) }, now);
  if (age === null) fields.day = "Escribe una fecha de nacimiento válida.";
  const region = regions.find((r) => r.code === v("region"));
  if (!region) fields.region = "Elige una comunidad.";
  if (Object.keys(fields).length > 0 || !region || age === null) return { error: "Revisa los campos marcados.", fields };

  if (age < region.minAge) return { error: `Para comprar en ${region.name} hay que tener ${region.minAge} años cumplidos.` };
  if (!region.salesAllowed) return { error: `Por ahora no enviamos a ${region.name}.` };
  if (isSaleBlocked(region, now))
    return { error: `En ${region.name} no se puede vender alcohol a distancia entre las ${region.blockedFrom}:00 y las ${region.blockedTo}:00. Tu carrito se conserva.` };

  const { lines, couponError, ...totals } = quote(cart);
  if (lines.length === 0 || lines.some((l) => l.short)) return { error: "Revisa las cantidades del carrito." };
  return {
    order: {
      ...totals, number: 1000 + (Math.floor(now.getTime() / 1000) % 9000), channel: form.channel === "WHATSAPP" ? "WHATSAPP" : "WEB",
      couponCode: totals.couponCents > 0 && !couponError ? (cart.coupon ?? null) : null,
      name: v("name"), address: v("address"), postalCode: v("postalCode"), city: v("city"), region: region.name, notes: v("notes").slice(0, 500),
      items: lines.map((l) => ({ name: l.product.name, quantity: l.qty, unitCents: l.product.priceCents, discountCents: l.discountCents })),
    },
  };
}
