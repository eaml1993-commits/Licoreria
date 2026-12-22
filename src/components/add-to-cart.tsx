"use client";
import Link from "next/link";
import { useState } from "react";
import { cartStore } from "@/lib/browser-store";
import { MAX_QTY, setQty } from "@/lib/cart";

type Props = { id: string; name: string; stock: number; compact?: boolean };

export function AddToCart({ id, name, stock, compact }: Props) {
  const [state, setState] = useState<{ n: number; ok?: boolean; error?: string }>({ n: 0 });
  if (stock === 0) return compact ? null : <p className="text-lg text-alerta">Agotado por ahora</p>;

  const add = (qty: number) => {
    const cart = cartStore.get();
    const wanted = (cart.items.find(([i]) => i === id)?.[1] ?? 0) + qty;
    const error = !Number.isInteger(qty) || qty < 1 ? `Elige una cantidad entre 1 y ${MAX_QTY}.`
      : wanted > stock ? `Solo quedan ${stock} unidades, contando las de tu carrito.`
      : wanted > MAX_QTY ? `El máximo por producto es ${MAX_QTY}.` : undefined;
    if (!error) cartStore.set(setQty(cart, id, wanted));
    setState((s) => ({ n: s.n + 1, ok: !error, error }));
  };

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); add(Number(new FormData(e.currentTarget).get("qty") ?? 1)); }}>
      <div className="flex items-end gap-3">
        {!compact && (
          <label className="text-sm">
            Cantidad
            <input className="campo mt-1 w-24" name="qty" type="number" min={1} max={Math.min(stock, MAX_QTY)} defaultValue={1} />
          </label>
        )}
        <button className={`btn btn-negro ${compact ? "min-h-11 px-4" : "grow"}`} aria-label={`Añadir ${name} al carrito`}>
          {compact ? "Añadir" : "Añadir al carrito"}
        </button>
      </div>
      <div aria-live="polite">
        {state.error && <p className="mt-2 max-w-64 text-sm text-alerta">{state.error}</p>}
        {state.ok && (
          <div key={state.n} className="aviso fixed inset-x-4 bottom-4 z-50 flex items-center justify-between gap-4 rounded-md bg-verde px-5 py-4 text-crudo shadow-xl sm:left-auto sm:right-6 sm:w-96">
            <span>{name} está en tu carrito</span>
            <Link href="/carrito" className="btn btn-oro min-h-11 shrink-0 px-4">Ver carrito</Link>
          </div>
        )}
      </div>
    </form>
  );
}
