import { asset } from "@/lib/asset";

/** Archivos de /public/marca, sin modificar: para cambiar el logo basta con sustituirlos. */
export const Logo = ({ light = false, className = "h-14 w-auto" }: { light?: boolean; className?: string }) => (
  <img src={asset(`/marca/logo-horizontal${light ? "-claro" : ""}.svg`)} alt="La Reserva, licorería" className={className} />
);
export const LogoVertical = ({ className }: { className?: string }) => (
  <img src={asset("/marca/logo-vertical-claro.svg")} alt="La Reserva, licorería" className={className} />
);
