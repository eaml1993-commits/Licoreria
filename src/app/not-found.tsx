import Link from "next/link";

export default function NotFound() {
  return (
    <div className="contenedor py-20">
      <h1 className="text-5xl">Aquí no hay nada</h1>
      <p className="mt-3">Puede que el producto se haya retirado o que la dirección esté mal escrita.</p>
      <Link href="/tienda" className="btn btn-negro mt-8">Ver toda la tienda</Link>
    </div>
  );
}
