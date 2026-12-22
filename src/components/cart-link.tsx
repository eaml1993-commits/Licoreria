"use client";
import Link from "next/link";
import { cartStore } from "@/lib/browser-store";

export function CartLink() {
  const units = (cartStore.use()?.items ?? []).reduce((n, [, q]) => n + q, 0);
  return (
    <Link href="/carrito" className="btn btn-negro ml-auto px-4 sm:px-6 md:ml-0" aria-label={`Carrito, ${units} ${units === 1 ? "unidad" : "unidades"}`}>
      Carrito <span className="min-w-6 rounded-full bg-oro px-1.5 text-center text-sm text-negro">{units}</span>
    </Link>
  );
}
