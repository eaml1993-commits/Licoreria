import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL } from "@/components/footer";
import { regions, store as s } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LEGAL.map(([slug]) => ({ slug }));
const title = (slug: string) => LEGAL.find(([s]) => s === slug)?.[1];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: title(slug) };
}

function sections(slug: string, ages: string): [string, React.ReactNode][] {
  switch (slug) {
    case "contacto":
      return [
        ["Teléfono", s.phone], ["Correo", s.email],
        ["Dirección", s.address], ["Horario", s.hours],
      ];
    case "aviso-legal":
      return [
        ["Titular de la web", <>{s.legalName}, NIF {s.taxId}, con domicilio en {s.address}.</>],
        ["Condiciones de uso", "Esta tienda vende bebidas alcohólicas solo a mayores de edad. Los precios incluyen el IVA. Esta web es una muestra: los pedidos no se envían ni se cobran."],
        ["Propiedad intelectual", "La marca La Reserva, los textos y las imágenes de esta web no pueden usarse sin permiso del titular."],
      ];
    case "devoluciones":
      return [
        ["Derecho de desistimiento", "Puedes devolver tu compra en los 14 días naturales siguientes a recibirla sin explicar el motivo. La botella debe llegar cerrada y con su precinto intacto."],
        ["Botellas rotas o equivocadas", "Avísanos en cuanto recibas el paquete y envíanos una foto. Te mandamos otra botella o te devolvemos el importe, sin coste para ti."],
        ["Reembolso", "Devolvemos el dinero por el mismo medio de pago en un máximo de 14 días desde que nos comunicas la devolución."],
        ["Cómo pedirla", <>Escribe a {s.email} con tu número de pedido.</>],
      ];
    case "privacidad":
      return [
        ["Responsable", <>{s.legalName}. Contacto: {s.email}.</>],
        ["Qué datos usamos", "Esta web es una muestra y no envía tus datos a nadie. Lo que escribes al hacer un pedido se queda en tu navegador y se borra al cerrar la pestaña."],
        ["Fecha de nacimiento", "Se comprueba en el momento, en tu navegador, y no se guarda."],
        ["Cookies", "No usamos cookies, analítica ni publicidad. Tu navegador guarda el carrito y si has pasado el control de edad (30 días, o 24 horas si no se superó)."],
        ["Tus derechos", "Puedes pedir el acceso, la rectificación o la supresión de tus datos escribiendo al correo de contacto, y reclamar ante la Agencia Española de Protección de Datos."],
      ];
    default:
      return [
        ["Bebe con moderación", "El alcohol perjudica la salud y crea dependencia. Lo más seguro es no beber."],
        ["Cuándo no beber nunca", "Si eres menor de edad, si estás embarazada o dando el pecho, si vas a conducir o manejar maquinaria, o si tomas medicación que lo desaconseje."],
        ["Edad mínima", `${ages} Lo comprobamos al entrar, al comprar y en la entrega.`],
        ["Si te preocupa cómo bebes", "Habla con tu centro de salud. En caso de intoxicación o urgencia, llama al 112."],
      ];
  }
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const t = title(slug);
  if (!t) notFound();
  const min = Math.min(...regions.map((r) => r.minAge));
  const max = Math.max(...regions.map((r) => r.minAge));
  const ages = min === max ? `La edad mínima para comprar es de ${min} años.` : `La edad mínima para comprar es de ${min} a ${max} años, según la comunidad.`;
  return (
    <article className="contenedor max-w-3xl pt-12">
      <h1 className="text-5xl sm:text-6xl">{t}</h1>
      <dl className="mt-10 space-y-8">
        {sections(slug, ages).map(([h, body]) => <div key={h}><dt className="font-serif text-2xl font-semibold">{h}</dt><dd className="mt-2 text-lg">{body}</dd></div>)}
      </dl>
    </article>
  );
}
