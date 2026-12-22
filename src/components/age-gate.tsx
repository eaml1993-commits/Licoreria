"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ageOn } from "@/lib/age";
import { ageStore } from "@/lib/browser-store";
import { regions } from "@/lib/data";
import { BirthDate } from "./fields";
import { LogoVertical } from "./logo";

const DAY = 864e5;
/** Se pueden leer sin decir la edad: no muestran ningún producto. */
const OPEN = /^\/legal\/(consumo-responsable|privacidad)\/?$/;

function Form() {
  const [error, setError] = useState("");
  return (
    <form noValidate className="space-y-6 [&_.text-alerta]:text-oro-claro" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      const region = regions.find((r) => r.code === f.region);
      const age = ageOn({ y: Number(f.year), m: Number(f.month), d: Number(f.day) });
      if (!region || age === null) return setError("Escribe una fecha de nacimiento válida, por ejemplo 7 / 4 / 1990.");
      // Quien no llega a la edad no puede probar otra fecha hasta el día siguiente. La fecha no se guarda.
      ageStore.set(age < region.minAge ? { status: "denied", until: Date.now() + DAY } : { status: "adult", until: Date.now() + 30 * DAY });
      scrollTo(0, 0);
    }}>
      <div>
        <h1 className="text-center text-4xl sm:text-5xl">¿Cuándo naciste?</h1>
        <p className="mt-3 text-center">Vendemos alcohol, así que comprobamos tu edad antes de entrar. No guardamos la fecha.</p>
      </div>
      <label className="block">
        ¿Desde dónde nos visitas?
        <select name="region" defaultValue="ES" className="campo mt-1">
          {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select>
      </label>
      <BirthDate error={error} />
      <button className="btn btn-oro w-full text-lg">Entrar en la tienda</button>
    </form>
  );
}

/**
 * Control de edad de la muestra. Vive en el navegador, así que alguien con conocimientos puede saltárselo:
 * una tienda real debe comprobarlo también en el servidor y en la entrega.
 */
export function AgeGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const pass = ageStore.use();
  if (pass?.status === "adult" || OPEN.test(path)) return children;
  // La página se sirve ya escrita pero oculta: solo se muestra al saber qué hay guardado en este navegador.
  if (!pass) return <><noscript><p className="p-8 text-xl">Activa JavaScript para pasar el control de edad.</p></noscript><div className="invisible">{children}</div></>;
  return (
    <main className="grid min-h-dvh place-items-center bg-verde px-4 py-10 text-crudo">
      <div className="w-full max-w-md">
        <LogoVertical className="mx-auto mb-10 h-44 w-auto" />
        {pass.status === "denied" ? (
          <div role="alert" className="text-center">
            <h1 className="text-4xl">No puedes entrar en esta tienda</h1>
            <p className="mt-4">Vendemos alcohol y la ley solo nos permite atender a mayores de edad.</p>
          </div>
        ) : <Form />}
        <p className="mt-10 text-center text-sm text-crudo/80">
          <Link className="underline" href="/legal/consumo-responsable">Consumo responsable</Link> y <Link className="underline" href="/legal/privacidad">privacidad</Link>
        </p>
      </div>
    </main>
  );
}
