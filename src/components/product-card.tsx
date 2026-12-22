import Link from "next/link";
import { offerFor } from "@/lib/catalog";
import type { Product } from "@/lib/data";
import { formatAbv, formatPrice, formatVolume } from "@/lib/format";
import { AddToCart } from "./add-to-cart";
import { Photo } from "./photo";

export function Price({ now, before, large }: { now: number; before: number | null; large?: boolean }) {
  return (
    <p className={large ? "text-3xl" : "text-xl"}>
      {before !== null && before > now && (
        <s className={`mr-2 text-gris ${large ? "text-xl" : "text-base"}`}>
          <span className="sr-only">Antes </span>
          {formatPrice(before)}
        </s>
      )}
      <span className="font-medium">
        {before !== null && before > now && <span className="sr-only">Ahora </span>}
        {formatPrice(now)}
      </span>
    </p>
  );
}

export function ProductCard({ product: p, priority }: { product: Product; priority?: boolean }) {
  const offer = offerFor(p);
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-3/4 overflow-hidden rounded-t-[7rem] rounded-b-md bg-verde">
        <Photo name={p.photo} alt="" eager={priority} sizes="(min-width: 1024px) 23vw, 48vw"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        {p.stock === 0 ? (
          <span className="absolute inset-x-0 bottom-0 bg-negro/85 py-2 text-center text-sm text-crudo">Agotado</span>
        ) : (
          offer.label && <span className="absolute inset-x-0 bottom-0 bg-oro py-1.5 text-center text-sm font-medium text-negro">{offer.label}</span>
        )}
      </div>
      <h3 className="mt-4 text-xl sm:text-2xl">
        <Link href={`/producto/${p.id}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link>
      </h3>
      <p className="mt-1 text-sm text-gris">{formatVolume(p.volumeMl)}, {formatAbv(p.abvTenths)}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <Price now={offer.unit} before={offer.before} />
        <div className="relative z-10"><AddToCart id={p.id} name={p.name} stock={p.stock} compact /></div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priority = 0 }: { products: Product[]; priority?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex *:w-full"><ProductCard product={p} priority={i < priority} /></li>
      ))}
    </ul>
  );
}
