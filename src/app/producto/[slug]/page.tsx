import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Photo } from "@/components/photo";
import { Price, ProductGrid } from "@/components/product-card";
import { categoryPath, listProducts, offerFor } from "@/lib/catalog";
import { products, store } from "@/lib/data";
import { examplesLeft } from "@/lib/example-store";
import { formatAbv, formatPrice, formatVolume } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return products.find((p) => p.id === slug);
};

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.id }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return { title: p?.name, description: p?.description };
}

export default async function ProductPage(props: Props) {
  const p = await find(props);
  if (!p) notFound();
  const path = categoryPath(p.categoryId);
  const related = listProducts({ categoria: path[0]!.id }).filter((x) => x.id !== p.id).slice(0, 4);
  const offer = offerFor(p);
  const perLitre = Math.round((offer.unit * 1000) / p.volumeMl);

  return (
    <div className="contenedor pt-6">
      <nav aria-label="Ruta" className="text-sm">
        <ol className="flex flex-wrap gap-x-2">
          <li><Link className="hover:underline" href="/tienda">Tienda</Link></li>
          {path.map((c) => <li key={c.id}><span aria-hidden className="mr-2 text-gris">/</span><Link className="hover:underline" href={`/tienda?categoria=${c.id}`}>{c.name}</Link></li>)}
        </ol>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-4">
          <div className="capsula mx-auto max-w-md bg-negro p-3">
            <Photo name={p.photo} alt={`Botella de ${p.name}`} eager sizes="(min-width: 1024px) 28rem, 92vw" className="aspect-[100/170] w-full rounded-full object-cover" />
          </div>
        </div>
        <div className="lg:pt-10">
          <h1 className="text-5xl sm:text-6xl">{p.name}</h1>
          <div className="mt-8"><Price now={offer.unit} before={offer.before} large /></div>
          <p className="text-sm text-gris">IVA incluido. {formatPrice(perLitre)} por litro.</p>
          {offer.label && (
            <p className="mt-4 inline-block rounded-full bg-oro px-4 py-1.5 font-medium">{offer.label}</p>
          )}
          <div className="mt-8 max-w-md"><AddToCart id={p.id} name={p.name} stock={p.stock} /></div>
          {examplesLeft(store).length === 0 && (
            <p className="mt-4"><a className="enlace" target="_blank" rel="noopener noreferrer" href={waLink(store.whatsapp, `Hola, tengo una pregunta sobre ${p.name}.`)}>Preguntar por WhatsApp</a></p>
          )}
          {p.stock > 0 && p.stock <= 5 && <p className="mt-3 text-alerta">Quedan {p.stock} unidades</p>}
          <p className="mt-10 max-w-prose text-lg">{p.description}</p>
          <dl className="mt-10 max-w-md border-t border-linea">
            {[["Graduación", formatAbv(p.abvTenths)], ["Contenido", formatVolume(p.volumeMl)], ["Categoría", path.at(-1)!.name], ["Referencia", p.sku],
              ["Envío", `${store.deliveryText}, ${formatPrice(store.shippingCents)}`]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-linea py-3"><dt className="text-gris">{k}</dt><dd className="text-right">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-gris">Venta solo a mayores de edad. Pedimos un documento oficial en la entrega. Bebe con moderación.</p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-24"><h2 className="mb-8 text-4xl">También en {path[0]!.name.toLowerCase()}</h2><ProductGrid products={related} /></section>
      )}
    </div>
  );
}
