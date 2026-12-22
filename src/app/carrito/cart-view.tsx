"use client";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { Summary } from "@/components/summary";
import { cartStore } from "@/lib/browser-store";
import { MAX_QTY, quote, setQty } from "@/lib/cart";
import { formatPrice, formatVolume } from "@/lib/format";

export function CartView() {
  const cart = cartStore.use();
  if (!cart) return null;
  const q = quote(cart);
  const change = (id: string, qty: number) => { if (Number.isInteger(qty)) cartStore.set(setQty(cart, id, qty)); };
  if (q.lines.length === 0)
    return (
      <div className="contenedor py-20">
        <h1 className="text-5xl">Tu carrito está vacío</h1>
        <p className="mt-3">Añade una botella y aparecerá aquí con su precio y sus descuentos.</p>
        <Link href="/tienda" className="btn btn-negro mt-8">Ver toda la tienda</Link>
      </div>
    );
  const blocked = q.lines.some((l) => l.short);
  return (
    <div className="contenedor pt-10">
      <h1 className="text-5xl sm:text-6xl">Tu carrito</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem]">
        <ul className="border-t border-linea">
          {q.lines.map((l) => (
            <li key={l.product.id} className="grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-3 border-b border-linea py-6 sm:grid-cols-[5.5rem_1fr_auto]">
              <Photo name={l.product.photo} alt="" sizes="88px" className="h-29 w-22 rounded-md object-cover" />
              <div>
                <h2 className="text-2xl"><Link className="hover:underline" href={`/producto/${l.product.id}`}>{l.product.name}</Link></h2>
                <p className="text-sm text-gris">{formatVolume(l.product.volumeMl)}, {formatPrice(l.product.priceCents)} la unidad</p>
                {l.promotion && <p className="mt-1 text-sm font-medium text-oro-tinta">{l.promotion.name}: −{formatPrice(l.discountCents)}</p>}
                {l.short && <p className="mt-1 text-sm text-alerta">{l.product.stock === 0 ? "Se ha agotado. Quítalo para continuar." : `Solo quedan ${l.product.stock}. Baja la cantidad para continuar.`}</p>}
              </div>
              <div className="col-start-2 flex flex-wrap items-center gap-3 sm:col-start-3 sm:flex-col sm:items-end">
                <p className="text-xl font-medium tabular-nums">{formatPrice(l.netCents)}</p>
                <div className="flex items-center gap-2">
                  <form noValidate className="flex gap-2" onSubmit={(e) => { e.preventDefault(); change(l.product.id, Number(new FormData(e.currentTarget).get("qty"))); }}>
                    <input aria-label={`Cantidad de ${l.product.name}`} name="qty" type="number" min={0} max={MAX_QTY} key={l.qty} defaultValue={l.qty} className="campo w-20" />
                    <button className="btn btn-linea px-4">Cambiar</button>
                  </form>
                  <button type="button" className="enlace min-h-11 px-2" aria-label={`Quitar ${l.product.name}`} onClick={() => change(l.product.id, 0)}>Quitar</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="self-start rounded-md bg-lino p-6">
          <form onSubmit={(e) => {
            e.preventDefault();
            const code = String(new FormData(e.currentTarget).get("coupon")).toUpperCase().replace(/\s+/g, "");
            cartStore.set({ items: cart.items, ...(code && { coupon: code }) });
          }}>
            <label htmlFor="coupon">Cupón</label>
            <div className="mt-1 flex gap-2">
              <input id="coupon" name="coupon" maxLength={30} key={cart.coupon} defaultValue={cart.coupon} autoComplete="off" className="campo uppercase" aria-invalid={!!q.couponError} aria-describedby="cupon-error" />
              <button className="btn btn-linea px-4">Aplicar</button>
            </div>
            <p id="cupon-error" className="mt-1 text-sm text-alerta">{q.couponError}</p>
          </form>
          <div className="mt-6"><Summary t={q} coupon={cart.coupon} /></div>
          {blocked ? <p className="mt-6 text-alerta">Ajusta las cantidades marcadas para continuar.</p> : <Link href="/checkout" className="btn btn-negro mt-6 w-full text-lg">Tramitar pedido</Link>}
        </aside>
      </div>
    </div>
  );
}
