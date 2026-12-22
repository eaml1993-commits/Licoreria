import { expect, test, type Page } from "@playwright/test";

async function birth(page: Page, year: number) {
  await page.getByLabel("Día").fill("7");
  await page.getByLabel("Mes").fill("4");
  await page.getByLabel("Año").fill(String(year));
}
async function enter(page: Page, path = "") {
  await page.goto(path);
  await birth(page, 1990);
  await page.getByRole("button", { name: "Entrar en la tienda" }).click();
  await expect(page.getByRole("banner")).toBeVisible();
}

test("un menor no entra, ni recargando ni por otra página", async ({ page }) => {
  await page.goto("tienda/");
  await expect(page.getByRole("heading", { name: "Toda la tienda" })).toBeHidden();
  await birth(page, new Date().getFullYear() - 10);
  await page.getByRole("button", { name: "Entrar en la tienda" }).click();
  await expect(page.getByText("No puedes entrar en esta tienda")).toBeVisible();
  await page.goto("producto/amaro/");
  await expect(page.getByText("No puedes entrar en esta tienda")).toBeVisible();
  await page.goto("legal/consumo-responsable/");
  await expect(page.getByRole("heading", { name: "Consumo responsable" })).toBeVisible();
});

test("compra completa por WhatsApp", async ({ page }) => {
  await enter(page, "producto/licor-de-cafe/");
  await page.getByLabel("Cantidad").fill("3");
  await page.getByRole("button", { name: "Añadir Licor de café al carrito" }).first().click();
  await page.getByRole("link", { name: "Ver carrito" }).click();
  await page.getByLabel("Cupón").fill("bienvenida10");
  await page.getByRole("button", { name: "Aplicar" }).click();
  await expect(page.getByText("35,49 €")).toBeVisible();
  await page.reload();
  await expect(page.getByText("35,49 €")).toBeVisible();
  await page.getByRole("link", { name: "Tramitar pedido" }).click();

  await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
  await expect(page.getByText("Revisa los campos marcados.")).toBeVisible();
  await page.getByLabel("Nombre y apellidos").fill("Cliente de Prueba");
  await page.getByLabel("Correo").fill("cliente@prueba.test");
  await page.getByLabel("Teléfono").fill("000 000 000");
  await page.getByLabel("Dirección").fill("Calle Falsa 1");
  await page.getByLabel("Código postal").fill("00000");
  await page.getByLabel("Población").fill("Ciudad");
  await birth(page, 1990);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
  await expect(page.getByRole("heading", { name: /^Pedido \d+ preparado/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByText("3 x Licor de café")).toBeVisible();
  await expect(page.getByRole("link", { name: /Carrito, 0/ })).toBeVisible();
  // Con datos de ejemplo no hay ningún enlace a WhatsApp.
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
});

test("búsqueda, filtros y vuelta atrás", async ({ page }) => {
  await enter(page);
  await page.getByLabel("Buscar productos").fill("ron");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByRole("heading", { name: "Resultados para “ron”" })).toBeVisible();
  await expect(page.getByText("2 productos")).toBeVisible();
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Ofertas" }).click();
  await expect(page.getByText("6 productos")).toBeVisible();
  await page.goBack();
  await expect(page.getByText("2 productos")).toBeVisible();
  await page.getByLabel("Buscar productos").fill("cerveza");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("No hay botellas con esos filtros")).toBeVisible();
});

test("no se puede pedir más de lo que hay ni comprar lo agotado", async ({ page }) => {
  await enter(page, "producto/tequila-reposado/");
  await page.getByLabel("Cantidad").fill("5");
  await page.getByRole("button", { name: "Añadir Tequila reposado al carrito" }).first().click();
  await expect(page.getByText("Solo quedan 4 unidades")).toBeVisible();
  await page.goto("producto/anis-tradicional/");
  await expect(page.getByText("Agotado por ahora")).toBeVisible();
});

test("sin errores, archivos perdidos, imágenes rotas ni desborde lateral", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await enter(page);
  for (const path of ["", "tienda/", "tienda/?oferta=1", "producto/ron-anejo/", "carrito/", "checkout/", "pedido/", "legal/contacto/", "legal/privacidad/"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }));
    await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  expect(problems).toEqual([]);
});
