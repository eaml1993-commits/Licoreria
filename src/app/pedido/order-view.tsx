"use client";
import Link from "next/link";
import { Summary } from "@/components/summary";
import { orderStore } from "@/lib/browser-store";
import { store } from "@/lib/data";
import { examplesLeft } from "@/lib/example-store";
import { formatPrice } from "@/lib/format";
import { orderMessage, waLink } from "@/lib/whatsapp";

export function OrderView() {
  const saved = orderStore.use();
  if (!saved) return null;
  const order = saved.last;
  if (!order)
    return (
      <div className="contenedor py-20">
        <h1 className="text-5xl">No hay ningún pedido</h1>
        <p className="mt-3">Cuando termines una compra, aquí verás el resumen.</p>
        <Link href="/tienda" className="btn btn-negro mt-8">Ver toda la tienda</Link>
      </div>
    );
  const message = orderMessage(order);
  const example = examplesLeft(store).length > 0;
  return (
    <div className="contenedor max-w-3xl pt-10">
      <h1 className="text-5xl">Pedido {order.number} preparado</h1>
      <p className="mt-4 text-lg">Es un pedido de muestra: no se ha enviado a nadie ni se cobra nada.</p>
      {order.channel === "WHATSAPP" && (
        <section className="mt-6 rounded-md bg-verde p-6 text-crudo">
          <h2 className="text-3xl">Este es el mensaje para WhatsApp</h2>
          <p className="mt-2">{example ? "Cuando la tienda tenga un número real, aquí habrá un botón que lo abre en WhatsApp ya escrito." : "Abre WhatsApp y envíalo: ya lleva tu pedido escrito."}</p>
          <p className="mt-5 max-w-lg rounded-md bg-crudo p-4 break-words whitespace-pre-line text-negro">{message}</p>
          {!example && <a href={waLink(store.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn btn-oro mt-5 text-lg">Enviar pedido por WhatsApp</a>}
        </section>
      )}
      <div className="mt-8 rounded-md bg-lino p-6">
        <ul className="mb-4 space-y-2 border-b border-negro/20 pb-4">
          {order.items.map((i) => <li key={i.name} className="flex justify-between gap-4"><span>{i.quantity} × {i.name}</span><span className="tabular-nums">{formatPrice(i.unitCents * i.quantity - i.discountCents)}</span></li>)}
        </ul>
        <Summary t={order} coupon={order.couponCode} />
      </div>
      <Link href="/tienda" className="btn btn-linea mt-8">Volver a la tienda</Link>
    </div>
  );
}
