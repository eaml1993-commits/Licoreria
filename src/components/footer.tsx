import Link from "next/link";
import { categories, store } from "@/lib/data";
import { examplesLeft } from "@/lib/example-store";
import { waLink } from "@/lib/whatsapp";
import { Logo } from "./logo";

export const LEGAL = [
  ["contacto", "Contacto"],
  ["devoluciones", "Devoluciones y reembolsos"],
  ["aviso-legal", "Aviso legal"],
  ["privacidad", "Privacidad y cookies"],
  ["consumo-responsable", "Consumo responsable"],
] as const;

export function Footer() {
  const col = "space-y-2 [&_a]:inline-block [&_a]:py-1 [&_a:hover]:underline";
  return (
    <footer className="mt-24 bg-negro text-crudo">
      <div className="border-b border-crudo/20">
        <p className="contenedor py-6 font-serif text-xl sm:text-2xl">
          Bebe con moderación. Es tu responsabilidad. No vendemos alcohol a menores de edad.
        </p>
      </div>
      <div className="contenedor grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p>{store.address}</p>
          <p>{store.hours}</p>
          {examplesLeft(store).length === 0 && <p><a className="enlace" target="_blank" rel="noopener noreferrer" href={waLink(store.whatsapp, "Hola, tengo una pregunta.")}>Escríbenos por WhatsApp</a></p>}
        </div>
        <nav aria-label="Categorías">
          <h2 className="mb-3 text-xl">Categorías</h2>
          <ul className={`${col} columns-2`}>{categories.map((c) => <li key={c.id}><Link href={`/tienda?categoria=${c.id}`}>{c.name}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Comprar">
          <h2 className="mb-3 text-xl">Comprar</h2>
          <ul className={col}>
            <li><Link href="/tienda">Toda la tienda</Link></li>
            <li><Link href="/tienda?oferta=1">Ofertas</Link></li>
            <li><Link href="/carrito">Carrito</Link></li>
          </ul>
        </nav>
        <nav aria-label="Información">
          <h2 className="mb-3 text-xl">Información</h2>
          <ul className={col}>{LEGAL.map(([s, t]) => <li key={s}><Link href={`/legal/${s}`}>{t}</Link></li>)}</ul>
        </nav>
      </div>
    </footer>
  );
}
