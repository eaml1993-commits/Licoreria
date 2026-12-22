# La Reserva

Front end de una tienda online de licores: catálogo, ofertas, carrito, control de edad y pedido por WhatsApp.

![Portada de La Reserva](docs/portada.webp)

> Es una muestra. Los productos, los precios y los datos de contacto son ejemplos. No vende, no cobra y no envía datos a ningún servidor.

## Qué incluye

- Portada con categorías, destacados y banner de oferta.
- Tienda con búsqueda sin acentos, categorías, filtros y orden. Los filtros van en la dirección, así que se pueden compartir.
- Ficha de producto, precio por litro y productos relacionados.
- Carrito con promociones (porcentaje, importe fijo, 3x2 y packs), cupón y envío gratis desde un importe. Prueba el cupón `BIENVENIDA10`.
- Control de edad por comunidad autónoma, con las franjas sin venta de alcohol.
- Pedido con el mensaje de WhatsApp ya escrito.
- Diseño adaptado a móvil y navegación con teclado.

## Tecnología

Next.js 16 con exportación estática, React 19, TypeScript y Tailwind CSS 4. Sin más dependencias en el navegador.

## Ponerlo en marcha

Necesitas Node 22 o posterior.

```bash
npm install
npm run dev       # http://localhost:3000
```

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la web en `out/` |
| `npm run preview` | Sirve `out/` en local |
| `npm run typecheck` | Comprueba los tipos |
| `npm test` | Pruebas de precios, carrito, filtros y pedido |
| `npm run test:e2e` | Pruebas en navegador, en escritorio y móvil. Antes: `npm run build` y `npx playwright install chromium` |

## Cambiar los datos

| Qué | Dónde |
| --- | --- |
| Productos, precios, stock, promociones, cupones y envío | `src/lib/data.ts` |
| WhatsApp, contacto y datos fiscales | `store`, en `src/lib/data.ts` |
| Fotos | `public/productos/`, en dos anchos: `nombre.webp` (864 px) y `nombre-432.webp` |
| Logotipo | `public/marca/` |
| Colores y tipografía | `src/app/globals.css` |

El teléfono de ejemplo, `+34 000 000 000`, no puede pertenecer a nadie. Al cambiar todos los datos de contacto de ejemplo desaparece el aviso de muestra y aparecen los enlaces a WhatsApp.

## Publicarlo en GitHub Pages

En el repositorio, abre **Settings, Pages** y elige **GitHub Actions** como origen. Después, en **Actions, Web**, pulsa **Run workflow**. Desde entonces se publica con cada cambio en `main`.

## Límites

El control de edad, los precios y el pedido se calculan en el navegador, y una persona con conocimientos puede alterarlos. Para vender de verdad hacen falta un servidor que lo compruebe todo, la comprobación de edad en la entrega y una revisión legal.

## Créditos

Tipografías [Brygada 1918](https://fontsource.org/fonts/brygada-1918) y [Jost](https://fontsource.org/fonts/jost), con licencia SIL OFL 1.1 (textos en `licencias/`). El logotipo y las fotos son de La Reserva.
