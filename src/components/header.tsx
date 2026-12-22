import Form from "next/form";
import Link from "next/link";
import { categories, store } from "@/lib/data";
import { examplesLeft } from "@/lib/example-store";
import { formatPrice } from "@/lib/format";
import { CartLink } from "./cart-link";
import { Logo } from "./logo";

export function Header() {
  return (
    <header>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-blanco focus:p-3">Ir al contenido</a>
      {examplesLeft(store).length > 0 && (
        <p className="bg-oro px-4 py-2 text-center text-sm font-medium text-negro">
          Tienda de muestra: los datos y los precios son ejemplos y no se vende nada.
        </p>
      )}
      <ul className="flex justify-center gap-x-10 gap-y-1 bg-verde px-4 py-2 text-center text-sm text-crudo">
        <li>{store.deliveryText}</li>
        {store.freeShippingFromCents > 0 && <li className="hidden sm:block">Envío gratis desde {formatPrice(store.freeShippingFromCents)}</li>}
        <li className="hidden md:block">Comprobamos la edad en la entrega</li>
      </ul>
      <div className="contenedor flex flex-wrap items-center gap-x-4 gap-y-4 py-4 sm:gap-x-8">
        <Link href="/" aria-label="La Reserva, inicio"><Logo className="h-11 w-auto sm:h-14" /></Link>
        <Form action="/tienda" role="search" className="order-last flex w-full gap-2 md:order-none md:ml-auto md:w-80">
          <label htmlFor="buscar" className="sr-only">Buscar productos</label>
          <input id="buscar" name="q" type="search" maxLength={80} placeholder="Busca una botella" className="campo rounded-full px-5" />
          <button className="btn btn-linea px-5">Buscar</button>
        </Form>
        <CartLink />
      </div>
      <nav aria-label="Principal" className="border-y border-linea">
        <ul className="contenedor flex gap-1 overflow-x-auto">
          <li><Link className="flex min-h-12 items-center px-3 whitespace-nowrap hover:bg-lino" href="/tienda">Toda la tienda</Link></li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link className={`flex min-h-12 items-center px-3 whitespace-nowrap hover:bg-lino ${c.parentId ? "" : "font-semibold"}`} href={`/tienda?categoria=${c.id}`}>{c.name}</Link>
            </li>
          ))}
          <li><Link className="flex min-h-12 items-center px-3 font-semibold whitespace-nowrap hover:bg-lino" href="/tienda?oferta=1">Ofertas</Link></li>
        </ul>
      </nav>
    </header>
  );
}
