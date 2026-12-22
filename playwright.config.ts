import { defineConfig, devices } from "@playwright/test";

/** Prueba la carpeta `out` ya compilada: antes hay que ejecutar `npm run build` con el mismo NEXT_PUBLIC_BASE_PATH. */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export default defineConfig({
  testDir: "e2e",
  reporter: "list",
  fullyParallel: true,
  use: {
    baseURL: `http://localhost:3200${base}/`,
    locale: "es-ES",
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  projects: [
    { name: "escritorio", use: devices["Desktop Chrome"] },
    { name: "movil", use: devices["Pixel 7"] },
  ],
  webServer: { command: "node scripts/preview.mjs", url: `http://localhost:3200${base}/`, env: { PORT: "3200", NEXT_PUBLIC_BASE_PATH: base } },
});
