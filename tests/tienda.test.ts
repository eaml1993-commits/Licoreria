import { describe, expect, it } from "vitest";
import { ageOn } from "@/lib/age";
import { EMPTY_CART, parseCart, quote, setQty } from "@/lib/cart";
import { countIn, listProducts, offerFor, readFilters } from "@/lib/catalog";
import { categories, products, store } from "@/lib/data";
import { examplesLeft } from "@/lib/example-store";
import { createOrder } from "@/lib/orders";
import { discountFor } from "@/lib/pricing";
import { orderMessage } from "@/lib/whatsapp";

const noon = new Date("2026-06-15T10:00:00Z");
const form = { name: "Cliente de prueba", email: "cliente@prueba.test", phone: "000 000 000", address: "Calle Falsa 1", postalCode: "00000", city: "Ciudad", region: "ES", day: "7", month: "4", year: "1990", terms: "on", channel: "WHATSAPP" };

describe("catálogo", () => {
  it("cada producto apunta a una categoría que existe y no se repiten direcciones", () => {
    expect(products.every((p) => categories.some((c) => c.id === p.categoryId))).toBe(true);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
  it("busca sin acentos e incluye las subcategorías", () => {
    expect(listProducts({ q: "anejo" }).map((p) => p.id)).toEqual(["ron-anejo"]);
    expect(countIn("licores", {})).toBe(4);
  });
  it("filtra y ordena por el precio que se paga", () => {
    const list = listProducts({ orden: "precio-asc" }).map((p) => offerFor(p).unit);
    expect(list).toEqual([...list].sort((a, b) => a - b));
    expect(listProducts({ max: "11" }).map((p) => p.id)).toEqual(["licor-de-cafe", "anis-tradicional"]);
    expect(listProducts({ stock: "1" }).some((p) => p.stock === 0)).toBe(false);
  });
  it("ignora parámetros desconocidos de la dirección", () => {
    expect(readFilters(new URLSearchParams("q=+ron+&x=1&min="))).toEqual({ q: "ron" });
  });
});

describe("carrito", () => {
  it("suma promoción, cupón y envío", () => {
    // 3 × 12,90 = 38,70; −5,82 = 32,88; −10 % (3,29) = 29,59; +5,90 = 35,49
    const q = quote({ items: [["licor-de-cafe", 3]], coupon: "BIENVENIDA10" });
    expect(q).toMatchObject({ subtotalCents: 3870, promotionCents: 582, couponCents: 329, shippingCents: 590, totalCents: 3549 });
  });
  it("aplica el 3x2 y el envío gratis", () => {
    expect(quote({ items: [["vodka-premium", 3]] }).promotionCents).toBe(1790);
    expect(quote({ items: [["whisky-escoces-de-malta-12-anos", 2]] }).shippingCents).toBe(0);
  });
  it("rechaza cupones que no existen, también los nombres internos de JavaScript", () => {
    expect(quote({ items: [["amaro", 1]], coupon: "constructor" }).couponError).toBeTruthy();
  });
  it("descarta lo que no encaja en lo guardado por el navegador", () => {
    expect(parseCart(null)).toEqual(EMPTY_CART);
    expect(parseCart({ items: [["amaro", 2], ["amaro", 3], ["no-existe", 1], ["ron-anejo", -1], "x"] })).toEqual({ items: [["amaro", 2]] });
  });
  it("quita una línea al ponerla a cero", () => {
    expect(setQty({ items: [["amaro", 2]] }, "amaro", 0).items).toEqual([]);
  });
  it("un descuento nunca deja un precio negativo", () => {
    expect(discountFor({ id: "x", name: "", type: "FIXED", scope: "ALL", value: 9999, buyQty: null, payQty: null, categoryId: null, productId: null }, 500, 2)).toBe(1000);
  });
});

describe("pedido", () => {
  const cart = { items: [["amaro", 2]] as [string, number][] };
  it("prepara el mensaje de WhatsApp con el mismo total", () => {
    const r = createOrder(cart, form, noon);
    if (!("order" in r)) throw new Error(r.error);
    expect(r.order.totalCents).toBe(quote(cart).totalCents);
    expect(orderMessage(r.order)).toContain("2 x Amaro");
  });
  it("comprueba campos, edad, zona y horario", () => {
    expect(createOrder(cart, { ...form, email: "x", terms: "" }, noon)).toMatchObject({ fields: { email: expect.any(String), terms: expect.any(String) } });
    expect(createOrder(cart, { ...form, year: "2015" }, noon)).toMatchObject({ error: expect.stringContaining("18 años") });
    expect(createOrder(cart, { ...form, region: "ES-CN" }, noon)).toMatchObject({ error: expect.stringContaining("Canarias") });
    expect(createOrder(cart, { ...form, region: "ES-MD" }, new Date("2026-06-15T21:00:00Z"))).toMatchObject({ error: expect.stringContaining("22:00") });
  });
  it("cumple años el día exacto", () => {
    expect(ageOn({ y: 2008, m: 6, d: 15 }, noon)).toBe(18);
    expect(ageOn({ y: 2008, m: 6, d: 16 }, noon)).toBe(17);
    expect(ageOn({ y: 2008, m: 2, d: 30 }, noon)).toBeNull();
  });
  it("los datos de contacto siguen siendo de ejemplo", () => {
    expect(examplesLeft(store)).toHaveLength(7);
  });
});
