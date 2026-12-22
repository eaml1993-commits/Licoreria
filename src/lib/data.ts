/**
 * Todo el contenido de la tienda. Los datos de contacto, precios, stock y textos son ejemplos:
 * para cambiarlos basta con editar este archivo.
 */
import { EXAMPLE_STORE } from "./example-store";
import type { CouponRule, PromotionRule } from "./pricing";

export const store = {
  ...EXAMPLE_STORE,
  shippingCents: 590,
  freeShippingFromCents: 6000,
  deliveryText: "Envío en 24-48 h",
  paymentText: "Ahora no se cobra nada. La tienda te confirmará las formas de pago disponibles antes de enviar el pedido.",
};

export type Category = { id: string; name: string; parentId: string | null };
/** El identificador es también el texto de la dirección: /tienda?categoria=whisky */
export const categories: Category[] = [
  { id: "destilados", name: "Destilados", parentId: null },
  { id: "whisky", name: "Whisky", parentId: "destilados" },
  { id: "ginebra", name: "Ginebra", parentId: "destilados" },
  { id: "ron", name: "Ron", parentId: "destilados" },
  { id: "tequila", name: "Tequila", parentId: "destilados" },
  { id: "vodka", name: "Vodka", parentId: "destilados" },
  { id: "licores", name: "Licores", parentId: null },
  { id: "licor-de-cafe", name: "Licor de café", parentId: "licores" },
  { id: "anis", name: "Anís", parentId: "licores" },
  { id: "amaro-y-hierbas", name: "Amaro y hierbas", parentId: "licores" },
  { id: "licor-de-naranja", name: "Licor de naranja", parentId: "licores" },
];

export type Product = {
  /** Sirve también de dirección: /producto/ron-anejo */
  id: string;
  name: string;
  categoryId: string;
  /** Nombre de la foto en /public/productos, sin extensión. */
  photo: string;
  description: string;
  priceCents: number;
  /** Precio más bajo de los 30 días anteriores, si está rebajado. */
  compareAtCents?: number;
  stock: number;
  /** Décimas de grado: 400 son 40 % vol. */
  abvTenths: number;
  volumeMl: number;
  sku: string;
  featured?: boolean;
};

export const products: Product[] = [
  { id: "whisky-escoces-de-malta-12-anos", sku: "EJ-001", name: "Whisky escocés de malta 12 años", categoryId: "whisky", photo: "whisky-escoces-12", abvTenths: 400, volumeMl: 700, priceCents: 3490, compareAtCents: 3890, stock: 14, featured: true, description: "Whisky escocés de malta única con doce años de crianza." },
  { id: "ginebra-london-dry", sku: "EJ-002", name: "Ginebra London Dry", categoryId: "ginebra", photo: "ginebra-london-dry", abvTenths: 400, volumeMl: 700, priceCents: 2190, stock: 22, featured: true, description: "Ginebra seca destilada con botánicos. Para gin-tonic o martini." },
  { id: "ron-anejo", sku: "EJ-003", name: "Ron añejo", categoryId: "ron", photo: "ron-anejo", abvTenths: 400, volumeMl: 700, priceCents: 2690, stock: 9, featured: true, description: "Ron envejecido, para tomar solo o con un hielo grande." },
  { id: "tequila-reposado", sku: "EJ-004", name: "Tequila reposado", categoryId: "tequila", photo: "tequila-reposado", abvTenths: 380, volumeMl: 700, priceCents: 2990, stock: 4, featured: true, description: "Tequila reposado, 100 % de agave." },
  { id: "ron-oscuro-especiado", sku: "EJ-005", name: "Ron oscuro especiado", categoryId: "ron", photo: "ron-especiado", abvTenths: 350, volumeMl: 700, priceCents: 1990, stock: 18, description: "Ron oscuro con especias. Combina bien con jengibre o cola." },
  { id: "vodka-premium", sku: "EJ-006", name: "Vodka premium", categoryId: "vodka", photo: "vodka-premium", abvTenths: 400, volumeMl: 700, priceCents: 1790, stock: 30, description: "Vodka de perfil limpio. Se sirve muy frío." },
  { id: "licor-de-cafe", sku: "EJ-007", name: "Licor de café", categoryId: "licor-de-cafe", photo: "licor-de-cafe", abvTenths: 200, volumeMl: 700, priceCents: 1290, stock: 26, description: "Licor de café para la sobremesa, solo o con hielo." },
  { id: "anis-tradicional", sku: "EJ-008", name: "Anís tradicional", categoryId: "anis", photo: "anis-tradicional", abvTenths: 350, volumeMl: 700, priceCents: 1190, stock: 0, description: "Anís en botella labrada, el de toda la vida." },
  { id: "amaro", sku: "EJ-009", name: "Amaro", categoryId: "amaro-y-hierbas", photo: "amaro", abvTenths: 300, volumeMl: 700, priceCents: 1690, stock: 11, description: "Licor de hierbas de receta tradicional, amargo y aromático." },
  { id: "triple-sec", sku: "EJ-010", name: "Triple sec", categoryId: "licor-de-naranja", photo: "triple-sec", abvTenths: 400, volumeMl: 700, priceCents: 1490, stock: 16, description: "Licor de naranja, básico para una margarita o un sidecar." },
];

/** También se admiten FIXED, BUY_X_PAY_Y (2x1, 3x2) y PACK_PRICE: ver `pricing.ts`. */
export const promotions: PromotionRule[] = [
  { id: "licores-15", name: "Licores al 15 %", type: "PERCENT", scope: "CATEGORY", value: 15, categoryId: "licores", productId: null, buyQty: null, payQty: null },
  { id: "vodka-3x2", name: "Vodka 3x2", type: "BUY_X_PAY_Y", scope: "PRODUCT", value: 0, categoryId: null, productId: "vodka-premium", buyQty: 3, payQty: 2 },
];
export const banner = { title: "Licores para la sobremesa", text: "15 % de descuento en café, amaro, naranja y anís.", href: "/tienda?categoria=licores" };

export const coupons: Record<string, CouponRule> = {
  BIENVENIDA10: { type: "PERCENT", value: 10, minSubtotalCents: 3000 },
};

export type Region = { code: string; name: string; minAge: number; salesAllowed: boolean; blockedFrom?: number; blockedTo?: number };
const region = (code: string, name: string, extra: Partial<Region> = {}): Region => ({ code, name, minAge: 18, salesAllowed: true, ...extra });
/** Edad y franja sin venta por comunidad, en hora peninsular. Hay que confirmarlas antes de vender de verdad. */
export const regions: Region[] = [
  region("ES", "Otra comunidad de España"),
  region("ES-AN", "Andalucía"), region("ES-AR", "Aragón"), region("ES-AS", "Asturias"), region("ES-IB", "Baleares"),
  region("ES-CN", "Canarias", { salesAllowed: false }), region("ES-CB", "Cantabria"), region("ES-CL", "Castilla y León"),
  region("ES-CM", "Castilla-La Mancha"), region("ES-CT", "Cataluña"), region("ES-CE", "Ceuta", { salesAllowed: false }),
  region("ES-VC", "Comunidad Valenciana", { blockedFrom: 22, blockedTo: 7 }), region("ES-EX", "Extremadura"),
  region("ES-GA", "Galicia", { blockedFrom: 22, blockedTo: 9 }), region("ES-RI", "La Rioja"),
  region("ES-MD", "Madrid", { blockedFrom: 22, blockedTo: 8 }), region("ES-ML", "Melilla", { salesAllowed: false }),
  region("ES-MC", "Murcia"), region("ES-NC", "Navarra"), region("ES-PV", "País Vasco"),
];
