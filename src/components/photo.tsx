import { asset } from "@/lib/asset";

/** Fotos ya preparadas en dos anchos (432 y 864 px): la web es estática y no hay servidor que las redimensione. */
export const Photo = ({ name, alt, sizes, eager, className }: { name: string; alt: string; sizes: string; eager?: boolean; className?: string }) => (
  <img src={asset(`/productos/${name}.webp`)} srcSet={`${asset(`/productos/${name}-432.webp`)} 432w, ${asset(`/productos/${name}.webp`)} 864w`}
    sizes={sizes} width={864} height={1152} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />
);
