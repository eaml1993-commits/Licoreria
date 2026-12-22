import { formatPrice } from "./format";
import type { Order } from "./orders";

/** Enlace oficial wa.me: solo cifras, con prefijo de país. */
export const waLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export function orderMessage(o: Order) {
  return [
    `Hola, quiero confirmar mi pedido ${o.number} de La Reserva.`,
    "",
    ...o.items.map((i) => `${i.quantity} x ${i.name}: ${formatPrice(i.unitCents * i.quantity - i.discountCents)}`),
    ...(o.couponCode ? [`Cupón: ${o.couponCode}`] : []),
    `Envío: ${o.shippingCents ? formatPrice(o.shippingCents) : "gratis"}`,
    `Total: ${formatPrice(o.totalCents)}`,
    "",
    `Entrega: ${o.name}, ${o.address}, ${o.postalCode} ${o.city} (${o.region})`,
    ...(o.notes ? [`Notas: ${o.notes}`] : []),
  ].join("\n");
}
