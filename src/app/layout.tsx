import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AgeGate } from "@/components/age-gate";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const serif = localFont({ src: "../fonts/brygada.woff2", weight: "400 700", variable: "--fuente-serif", display: "swap" });
const sans = localFont({ src: "../fonts/jost.woff2", weight: "100 900", variable: "--fuente-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "La Reserva, licorería online", template: "%s | La Reserva" },
  description: "Muestra de una tienda online de whisky, ginebra, ron, tequila, vodka y licores. Venta solo a mayores de edad.",
  // Los productos y los precios son ejemplos: mejor que no aparezcan en los buscadores.
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#1b2d26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <AgeGate>
          <Header />
          <main id="contenido">{children}</main>
          <Footer />
        </AgeGate>
      </body>
    </html>
  );
}
