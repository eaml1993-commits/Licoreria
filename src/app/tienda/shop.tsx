"use client";
import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/product-card";
import { countIn, listProducts, readFilters, shopUrl, SORTS } from "@/lib/catalog";
import { categories } from "@/lib/data";

export function Shop() {
  const params = useSearchParams();
  const f = readFilters(params);
  const list = listProducts(f);
  const current = categories.find((c) => c.id === f.categoria);
  const title = f.q ? `Resultados para “${f.q}”` : (current?.name ?? (f.oferta ? "Ofertas" : "Toda la tienda"));

  const filters = (
    <Form key={params.toString()} action="/tienda" className="space-y-7">
      {f.q && <input type="hidden" name="q" value={f.q} />}
      {f.categoria && <input type="hidden" name="categoria" value={f.categoria} />}
      <label className="block">
        Ordenar por
        <select name="orden" defaultValue={f.orden ?? "destacados"} className="campo mt-1">
          {Object.entries(SORTS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </label>
      <fieldset>
        <legend>Precio en euros</legend>
        <div className="mt-1 flex items-center gap-2">
          <input aria-label="Precio mínimo" name="min" inputMode="decimal" defaultValue={f.min} placeholder="Desde" className="campo" />
          <input aria-label="Precio máximo" name="max" inputMode="decimal" defaultValue={f.max} placeholder="Hasta" className="campo" />
        </div>
      </fieldset>
      <div>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="stock" value="1" defaultChecked={!!f.stock} className="size-5 accent-verde" /> Solo disponibles</label>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="oferta" value="1" defaultChecked={!!f.oferta} className="size-5 accent-verde" /> En oferta</label>
      </div>
      <button className="btn btn-negro w-full">Aplicar filtros</button>
      <Link href={shopUrl({ categoria: f.categoria })} className="enlace inline-block py-2">Quitar filtros</Link>
    </Form>
  );

  return (
    <div className="contenedor pt-10">
      <h1 className="text-5xl sm:text-6xl">{title}</h1>
      <p className="mt-2 text-gris">{list.length} {list.length === 1 ? "producto" : "productos"}</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside>
          <nav aria-label="Categorías" className="mb-8 hidden lg:block">
            <ul className="border-t border-linea">
              {[{ id: "", name: "Toda la tienda", parentId: null }, ...categories].map((c) => (
                <li key={c.id} className="border-b border-linea">
                  <Link href={shopUrl({ ...f, categoria: c.id })} aria-current={(f.categoria ?? "") === c.id ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between hover:bg-lino aria-[current=page]:bg-verde aria-[current=page]:px-3 aria-[current=page]:text-crudo ${c.parentId ? "pl-4" : "font-medium"}`}>
                    {c.name}{c.id && <span className="text-sm">{countIn(c.id, f)}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <details className="border-y border-linea lg:hidden"><summary className="flex min-h-12 items-center font-medium">Ordenar y filtrar</summary><div className="pt-3 pb-6">{filters}</div></details>
          <div className="hidden lg:block">{filters}</div>
        </aside>
        <div>
          {list.length === 0 ? (
            <div className="rounded-md bg-lino p-8">
              <h2 className="text-3xl">No hay botellas con esos filtros</h2>
              <p className="mt-2">Prueba con otra palabra o quita algún filtro.</p>
              <Link href="/tienda" className="btn btn-negro mt-6">Ver toda la tienda</Link>
            </div>
          ) : (
            <div className="lg:[&_ul]:grid-cols-3"><ProductGrid products={list} priority={3} /></div>
          )}
        </div>
      </div>
    </div>
  );
}
