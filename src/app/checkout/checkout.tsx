"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BirthDate, Field } from "@/components/fields";
import { Summary } from "@/components/summary";
import { cartStore, orderStore } from "@/lib/browser-store";
import { EMPTY_CART, quote } from "@/lib/cart";
import { regions, store } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { createOrder } from "@/lib/orders";

export function Checkout() {
  const router = useRouter();
  const cart = cartStore.use();
  const [errors, setErrors] = useState<{ error?: string; fields?: Record<string, string> }>({});
  const [sent, setSent] = useState(false);
  if (!cart || sent) return null;
  const q = quote(cart);
  if (q.lines.length === 0 || q.lines.some((l) => l.short))
    return (
      <div className="contenedor py-20">
        <h1 className="text-5xl">Revisa tu carrito</h1>
        <p className="mt-3">Está vacío o tiene más unidades de las que quedan.</p>
        <Link href="/carrito" className="btn btn-negro mt-8">Ir al carrito</Link>
      </div>
    );
  const e = errors.fields ?? {};

  const submit = (ev: React.SubmitEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = Object.fromEntries(new FormData(ev.currentTarget, ev.nativeEvent.submitter)) as Record<string, string>;
    const result = createOrder(cart, form);
    if ("error" in result) return setErrors(result);
    setSent(true);
    orderStore.set({ last: result.order });
    router.push("/pedido");
    cartStore.set(EMPTY_CART);
  };

  return (
    <div className="contenedor pt-10">
      <h1 className="text-5xl sm:text-6xl">Tramitar pedido</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem]">
        <form onSubmit={submit} className="space-y-10" noValidate>
          <section className="grid gap-5 sm:grid-cols-2">
            <h2 className="text-3xl sm:col-span-2">Tus datos</h2>
            <Field className="sm:col-span-2" label="Nombre y apellidos" name="name" autoComplete="name" error={e.name} />
            <Field label="Correo" name="email" type="email" autoComplete="email" error={e.email} />
            <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" error={e.phone} hint="Para avisarte de la entrega" />
          </section>
          <section className="grid gap-5 sm:grid-cols-3">
            <h2 className="text-3xl sm:col-span-3">Entrega</h2>
            <Field className="sm:col-span-3" label="Dirección" name="address" autoComplete="street-address" error={e.address} />
            <Field label="Código postal" name="postalCode" inputMode="numeric" autoComplete="postal-code" error={e.postalCode} />
            <Field className="sm:col-span-2" label="Población" name="city" autoComplete="address-level2" error={e.city} />
            <div className="sm:col-span-3">
              <label htmlFor="region">Comunidad autónoma de entrega</label>
              <select id="region" name="region" defaultValue={"ES"} className="campo mt-1" aria-invalid={!!e.region}>
                {regions.filter((r) => r.salesAllowed).map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
              </select>
            </div>
            <Field className="sm:col-span-3" label="Notas para la entrega (opcional)" name="notes" error={e.notes} maxLength={500} />
          </section>
          <section className="space-y-5">
            <h2 className="text-3xl">Edad y pago</h2>
            <BirthDate error={e.day ?? e.month ?? e.year} />
            <p>Quien reciba el pedido tendrá que enseñar un documento oficial que acredite su edad.</p>
            <p>{store.paymentText}</p>
            <label className="flex min-h-11 items-start gap-3">
              <input type="checkbox" name="terms" className="mt-1 size-5 shrink-0 accent-verde" />
              <span>He leído las <Link className="enlace" href="/legal/devoluciones">condiciones de compra y devolución</Link> y la <Link className="enlace" href="/legal/privacidad">política de privacidad</Link>.</span>
            </label>
            {e.terms && <p className="text-sm text-alerta">{e.terms}</p>}
          </section>
          <div>
            <p role="alert" className="mb-4 text-lg text-alerta">{errors.error}</p>
            <div className="flex flex-wrap gap-3">
              <button name="channel" value="WHATSAPP" className="btn btn-negro w-full text-lg sm:w-auto">Pedir por WhatsApp</button>
              <button name="channel" value="WEB" className="btn btn-linea w-full text-lg sm:w-auto">Pedir sin WhatsApp</button>
            </div>
            <p className="mt-3 max-w-prose text-gris">Con WhatsApp te damos el mensaje ya escrito para que lo envíes a la tienda.</p>
            <p className="mt-2 text-gris">Es una muestra: tus datos no salen de este navegador y no se cobra nada.</p>
          </div>
        </form>
        <aside className="self-start rounded-md bg-lino p-6">
          <h2 className="mb-4 text-2xl">Resumen</h2>
          <ul className="mb-4 space-y-2 border-b border-negro/20 pb-4">
            {q.lines.map((l) => <li key={l.product.id} className="flex justify-between gap-4"><span>{l.qty} × {l.product.name}</span><span className="tabular-nums">{formatPrice(l.netCents)}</span></li>)}
          </ul>
          <Summary t={q} coupon={cart.coupon} />
        </aside>
      </div>
    </div>
  );
}
