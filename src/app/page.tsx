import Link from "next/link";
import { Photo } from "@/components/photo";
import { ProductGrid } from "@/components/product-card";
import { showcase } from "@/lib/catalog";
import { banner, products, store } from "@/lib/data";
import { formatPrice } from "@/lib/format";

const featured = products.filter((p) => p.featured);
const more = products.filter((p) => !p.featured && p.stock > 0).slice(0, 4);

export default function Home() {
  const faqs: (readonly [string, string])[] = [
    ["¿Cuánto tarda y cuánto cuesta el envío?", `${store.deliveryText}. El envío cuesta ${formatPrice(store.shippingCents)} y es gratis desde ${formatPrice(store.freeShippingFromCents)}.`],
    ["¿Puedo pedir por WhatsApp?", "Sí. Llena el carrito, escribe tus datos y elige Pedir por WhatsApp. Te damos el mensaje ya escrito con tu pedido."],
    ["¿Cómo se paga?", store.paymentText],
    ["¿Por qué me pedís la fecha de nacimiento?", "La venta de alcohol a menores está prohibida. Comprobamos la edad al entrar, al hacer el pedido y otra vez en la entrega, donde se pide un documento oficial."],
    ["¿Se pueden sumar varias promociones?", "En cada producto se aplica una sola promoción, la que más te ahorra. Si además tienes un cupón, se descuenta después sobre el total ya rebajado."],
  ];

  return (
    <>
      <section className="bg-verde text-crudo">
        <div className="contenedor pt-12 pb-14 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <h1 className="max-w-3xl text-[clamp(2.6rem,6.4vw,5.2rem)]">Destilados y licores para beber despacio</h1>
            <Link href="/tienda" className="btn btn-oro mb-2 text-lg">Ver toda la tienda</Link>
          </div>
          <ul className="-mx-4 mt-10 flex snap-x scroll-pl-4 gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:gap-6 lg:px-0">
            {showcase().slice(0, 6).map((c, i) => (
              <li key={c.id} className="w-40 shrink-0 snap-start sm:w-48 lg:w-auto lg:flex-1">
                <Link href={`/tienda?categoria=${c.id}`} className="group block text-center">
                  <span className="capsula relative block aspect-[100/190] overflow-hidden bg-negro p-2">
                    <span className="relative block h-full overflow-hidden rounded-full">
                      <Photo name={c.photo} alt="" eager={i < 5} sizes="(min-width: 1024px) 16vw, 12rem"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </span>
                  </span>
                  <span className="mt-4 block font-serif text-2xl">{c.name}</span>
                  <span className="text-crudo/80">{c.count} {c.count === 1 ? "botella" : "botellas"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="contenedor mt-20" aria-labelledby="destacados">
        <h2 id="destacados" className="mb-8 text-4xl sm:text-5xl">Destacados de la semana</h2>
        <ProductGrid products={featured} />
      </section>

      <section className="mt-24 bg-oro">
        <div className="contenedor flex flex-wrap items-center justify-between gap-8 py-14">
          <div>
            <h2 className="text-4xl sm:text-6xl">{banner.title}</h2>
            <p className="mt-3 max-w-2xl text-lg">{banner.text}</p>
          </div>
          <Link href={banner.href} className="btn btn-negro text-lg">Ver la oferta</Link>
        </div>
      </section>

      <section className="contenedor mt-24" aria-labelledby="mas">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="mas" className="text-4xl sm:text-5xl">Más botellas de la casa</h2>
          <Link href="/tienda" className="enlace">Ver toda la tienda</Link>
        </div>
        <ProductGrid products={more} />
      </section>

      <section className="contenedor mt-24 grid gap-8 lg:grid-cols-3" aria-labelledby="dudas">
        <h2 id="dudas" className="text-4xl sm:text-5xl">Antes de comprar</h2>
        <div className="border-t border-linea lg:col-span-2">
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-b border-linea">
              <summary className="flex min-h-16 items-center justify-between gap-4 py-3 font-serif text-xl marker:content-none">
                {q}<span aria-hidden className="text-2xl text-oro-tinta transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-prose pb-6">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
